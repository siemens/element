/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  type ApiProvider,
  type CallApiContextParams,
  type GradingResult,
  type ProviderResponse
} from 'promptfoo';

import { cases } from '../cases';
import { type EvaluationCase } from '../cases/types';
import { runSession, startOpenCode } from './agent/opencode';
import { type NormalizedResponse, normalizeTranscript } from './agent/transcript';
import {
  environmentValue,
  outputDirectory,
  requireTarget,
  skillId,
  skillSourceDirectory,
  timeouts,
  viewportWidths
} from './config';
import { createWorkspace, sourceChanges, sourceFiles } from './fixture/sources';
import { verifyBrowser } from './grading/browser';
import { verifyProject } from './grading/project';
import { type Check, createTemporaryDirectory, redact, writeJson } from './utils';

interface Trial {
  test: EvaluationCase;
  repeat: number;
  prompt: string;
}

const grade = (pass: boolean, reason: string): GradingResult => ({
  pass,
  score: pass ? 1 : 0,
  reason
});

const metricChecks = {
  lint: ['npm run lint', 'npm run lint:sass'],
  build: ['npm run build'],
  test: ['npm run test'],
  behavior: ['Behavior'],
  accessibility: viewportWidths.map(width => `Accessibility ${width}px`),
  layout: viewportWidths.map(width => `Layout ${width}px`)
};

const scoreChecks = (checks: Check[]): Record<string, number> => {
  const statuses = new Map(checks.map(check => [check.name, check.status]));
  const scores: Record<string, number> = {};
  for (const [metric, names] of Object.entries(metricChecks)) {
    const group = names.map(name => statuses.get(name));
    // Promptfoo counts each reported score in the metric's denominator.
    if (group.every(status => status === 'passed' || status === 'failed')) {
      scores[metric] = group.includes('failed') ? 0 : 1;
    }
  }
  return scores;
};

const isApplicationSource = (file: string): boolean =>
  file.startsWith(`src${path.sep}`) && !file.endsWith('.spec.ts');

const runTrial = async ({ test, repeat, prompt }: Trial): Promise<ProviderResponse> => {
  const fixture = environmentValue('SKILL_EVAL_FIXTURE');
  if (!fixture) {
    throw new Error('SKILL_EVAL_FIXTURE is not set; run the evaluation with pnpm skills:eval');
  }
  const target = requireTarget();
  const output = outputDirectory();
  const id = `${test.id}-${repeat}`;
  const logs = path.join(output, id);
  const root = await createTemporaryDirectory();
  const directory = path.join(root, 'app');
  const checks: Check[] = [];
  const record = (check: Check): void => {
    checks.push(check);
  };
  const grades: Record<string, GradingResult> = {};
  let response: NormalizedResponse | undefined;
  let error: string | undefined;
  let stage = 'Agent';
  let skipReason: string | undefined;
  let latencyMs = 0;
  await mkdir(logs, { recursive: true });
  try {
    const before = await createWorkspace(fixture, directory);
    const server = await startOpenCode({
      ...target,
      directory,
      home: path.join(root, 'home'),
      log: path.join(logs, 'opencode.log'),
      dependencies: path.join(fixture, 'node_modules'),
      skillDirectory: skillSourceDirectory
    });
    try {
      const started = Date.now();
      const session = await runSession(server.client, prompt, {
        directory,
        provider: target.provider,
        model: target.model,
        timeout: timeouts.agent
      });
      latencyMs = Date.now() - started;
      error = session.error;
      await writeFile(
        path.join(logs, 'transcript.json'),
        redact(JSON.stringify(session.transcript, undefined, 2))
      );
      const normalized = normalizeTranscript(session.transcript);
      response = normalized;
      const loaded = normalized.metadata.skillCalls.some(
        call => call.name === skillId && !call.is_error
      );
      grades.routing = grade(
        loaded,
        loaded ? 'Element skill was loaded' : 'Element skill was not loaded'
      );
    } finally {
      await server.close();
    }
    const changes = sourceChanges(before, await sourceFiles(directory));
    await writeJson(path.join(logs, 'changes.json'), changes);
    const inScope = changes.every(change => isApplicationSource(change.file));
    record({
      name: 'Change scope',
      status: inScope ? 'passed' : 'failed',
      reason: `${changes.length} changed files; only application source may change`,
      artifact: 'changes.json'
    });
    if (!inScope) {
      skipReason = 'Changes outside application source';
    } else if (!error) {
      stage = 'Project verification';
      const built = await verifyProject(directory, logs, record);
      if (built) {
        stage = 'Browser verification';
        await verifyBrowser(directory, test, logs, record);
      } else {
        skipReason = 'Build failed';
      }
    }
  } catch (failure) {
    error = redact(String(failure));
  } finally {
    await rm(root, { recursive: true, force: true });
  }

  if (error) {
    record({ name: stage, status: 'error', reason: error });
    skipReason = `${stage} error`;
  }
  if (skipReason) {
    for (const name of ['Change scope', ...Object.values(metricChecks).flat()]) {
      if (!checks.some(check => check.name === name)) {
        record({ name, status: 'skipped', reason: skipReason });
      }
    }
  }
  const failures = checks
    .filter(check => check.status === 'failed')
    .map(check => `${check.name}: ${check.reason}`);
  const passed = !error && failures.length === 0;
  const namedScores = scoreChecks(checks);
  const coverage = {
    scored: Object.keys(namedScores).length,
    total: Object.keys(metricChecks).length
  };
  grades.task = {
    ...grade(
      passed,
      error ?? (passed ? 'All independent project checks passed' : failures.join('; '))
    ),
    namedScores
  };
  const result: ProviderResponse = {
    output: response?.output ?? '',
    tokenUsage: response?.tokenUsage,
    cost: response?.cost,
    latencyMs,
    error,
    metadata: { ...response?.metadata, id, checks, coverage, grades }
  };
  await writeJson(path.join(logs, 'result.json'), result);
  return result;
};

export default class ElementSkillProvider implements ApiProvider {
  id = (): string => skillId;

  callApi = async (prompt: string, context?: CallApiContextParams): Promise<ProviderResponse> => {
    const test = cases.find(entry => entry.id === context?.vars.caseId);
    if (!test) {
      throw new Error(`Unknown evaluation case: ${String(context?.vars.caseId)}`);
    }
    return runTrial({
      test,
      repeat: (context?.repeatIndex ?? 0) + 1,
      prompt
    });
  };
}
