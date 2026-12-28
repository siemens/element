/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { OpenCode } from '@opencode/client';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { type ProviderResponse } from 'promptfoo';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { runSession, startOpenCode } from './agent/opencode';
import { skillSourceDirectory, verifierScripts, viewportWidths } from './config';
import { verifyBrowser } from './grading/browser';
import { verifyProject } from './grading/project';
import ElementSkillProvider from './provider';
import { transcriptFixture } from './testing/transcript';
import { type Check, createTemporaryDirectory } from './utils';

vi.mock('./agent/opencode', () => ({ startOpenCode: vi.fn(), runSession: vi.fn() }));
vi.mock('./grading/project', () => ({ verifyProject: vi.fn() }));
vi.mock('./grading/browser', () => ({ verifyBrowser: vi.fn() }));

let temporary: string;
let output: string;

const projectCheckNames = verifierScripts.map(script => `npm run ${script}`);
const browserCheckNames = [
  'Behavior',
  ...viewportWidths.flatMap(width => [`Accessibility ${width}px`, `Layout ${width}px`])
];
const passingScores = { lint: 1, build: 1, test: 1, behavior: 1, accessibility: 1, layout: 1 };

const checkResults = (names: string[], failed?: string): Check[] =>
  names.map(name => ({
    name,
    status: name === failed ? 'failed' : 'passed',
    reason: name === failed ? 'Failed' : 'Passed'
  }));

const call = (): Promise<ProviderResponse> =>
  new ElementSkillProvider().callApi('Task', {
    prompt: { raw: 'Task', label: 'Task' },
    vars: { caseId: 'page-header' }
  });

const savedResult = async (): Promise<unknown> =>
  JSON.parse(await readFile(path.join(output, 'page-header-1/result.json'), 'utf8'));

beforeEach(async () => {
  vi.resetAllMocks();
  temporary = await createTemporaryDirectory();
  output = path.join(temporary, 'reports');
  const fixture = path.join(temporary, 'fixture');
  await mkdir(path.join(fixture, 'src'), { recursive: true });
  await mkdir(path.join(fixture, 'node_modules'));
  await writeFile(path.join(fixture, 'src/app.ts'), 'original');
  vi.stubEnv('SKILL_EVAL_FIXTURE', fixture);
  vi.stubEnv('SKILL_EVAL_OUTPUT', output);
  vi.stubEnv('SKILL_EVAL_PROVIDER', 'test');
  vi.stubEnv('SKILL_EVAL_MODEL', 'model');
  vi.stubEnv('SKILL_EVAL_API_KEY', 'test-key');
  vi.mocked(startOpenCode).mockResolvedValue({
    client: OpenCode.make({ baseUrl: 'http://example.test' }),
    close: vi.fn().mockResolvedValue(undefined)
  });
  vi.mocked(runSession).mockResolvedValue({ transcript: transcriptFixture() });
  vi.mocked(verifyProject).mockImplementation(async (_directory, _logs, record) => {
    checkResults(projectCheckNames).forEach(record);
    return true;
  });
  vi.mocked(verifyBrowser).mockImplementation(async (_directory, _test, _logs, record) => {
    checkResults(browserCheckNames).forEach(record);
  });
});

afterEach(async () => {
  await rm(temporary, { recursive: true, force: true });
  vi.unstubAllEnvs();
});

describe('Promptfoo OpenCode provider', () => {
  it('grades a verified trial, keeps its evidence, and removes the workspace', async () => {
    const response = await call();
    const options = vi.mocked(startOpenCode).mock.calls[0][0];

    expect(options.skillDirectory).toBe(skillSourceDirectory);
    expect(response).toMatchObject({
      output: 'Implemented',
      cost: 0.12,
      tokenUsage: { total: 165, completion: 25 },
      metadata: {
        id: 'page-header-1',
        coverage: { scored: 6, total: 6 },
        grades: {
          routing: { pass: true },
          task: { pass: true, score: 1, namedScores: passingScores }
        }
      }
    });
    expect(await savedResult()).toMatchObject({
      output: 'Implemented',
      metadata: { grades: { task: { namedScores: passingScores } } }
    });
    await expect(stat(options.directory)).rejects.toThrow('ENOENT');
  });

  it('scores a failed build and records why the browser checks were skipped', async () => {
    vi.mocked(verifyProject).mockImplementation(async (_directory, _logs, record) => {
      checkResults(projectCheckNames, 'npm run build').forEach(record);
      return false;
    });

    const response = await call();

    expect(verifyBrowser).not.toHaveBeenCalled();
    expect(response.error).toBeUndefined();
    expect(response.metadata).toHaveProperty('grades.task.namedScores', {
      lint: 1,
      build: 0,
      test: 1
    });
    expect(await savedResult()).toMatchObject({
      metadata: {
        coverage: { scored: 3, total: 6 },
        grades: { task: { pass: false, reason: 'npm run build: Failed' } },
        checks: expect.arrayContaining(
          browserCheckNames.map(name => ({ name, status: 'skipped', reason: 'Build failed' }))
        )
      }
    });
  });

  it('counts a failed accessibility check at one viewport as an evaluated failure', async () => {
    vi.mocked(verifyBrowser).mockImplementation(async (_directory, _test, _logs, record) => {
      checkResults(browserCheckNames, 'Accessibility 375px').forEach(record);
    });

    const response = await call();

    expect(response.metadata).toMatchObject({
      coverage: { scored: 6, total: 6 },
      grades: { task: { pass: false, namedScores: { ...passingScores, accessibility: 0 } } }
    });
  });

  it('fails the task without running project scripts when protected files change', async () => {
    vi.mocked(runSession).mockImplementation(async (_client, _prompt, options) => {
      await writeFile(path.join(options.directory, 'package.json'), '{}');
      return { transcript: transcriptFixture() };
    });

    const response = await call();

    expect(response.metadata).toHaveProperty('grades.task.namedScores', {});
    expect(response.metadata).toMatchObject({
      grades: { task: { pass: false, score: 0 } },
      coverage: { scored: 0, total: 6 },
      checks: expect.arrayContaining([
        expect.objectContaining({ name: 'Change scope', status: 'failed' }),
        expect.objectContaining({ name: 'npm run build', status: 'skipped' })
      ])
    });
    expect(verifyProject).not.toHaveBeenCalled();
  });

  it('returns infrastructure failures as provider errors', async () => {
    vi.mocked(startOpenCode).mockRejectedValue(new Error('OpenCode startup timed out'));

    const response = await call();

    expect(response.error).toContain('startup timed out');
    expect(await savedResult()).toMatchObject({ error: expect.stringContaining('timed out') });
    expect(response.metadata).toHaveProperty('grades.task.namedScores', {});
    expect(response.metadata).toMatchObject({
      coverage: { scored: 0, total: 6 },
      checks: expect.arrayContaining([
        expect.objectContaining({ name: 'Agent', status: 'error' }),
        expect.objectContaining({ name: 'Change scope', status: 'skipped' })
      ])
    });
  });

  it('keeps completed metrics and omits partial viewport metrics after a verifier error', async () => {
    vi.mocked(verifyBrowser).mockImplementation(async (_directory, _test, _logs, record) => {
      checkResults(['Behavior', 'Accessibility 1280px', 'Layout 1280px']).forEach(record);
      throw new Error('Browser unavailable');
    });

    const response = await call();

    expect(response.error).toContain('Browser unavailable');
    expect(response.metadata).toHaveProperty('grades.task.namedScores', {
      lint: 1,
      build: 1,
      test: 1,
      behavior: 1
    });
    expect(response.metadata).toMatchObject({
      coverage: { scored: 4, total: 6 },
      checks: expect.arrayContaining([
        expect.objectContaining({ name: 'Browser verification', status: 'error' }),
        expect.objectContaining({ name: 'Accessibility 1280px', status: 'passed' }),
        expect.objectContaining({ name: 'Accessibility 375px', status: 'skipped' })
      ])
    });
  });
});
