/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import {
  type AffectedE2ePlan,
  computeShardConfig,
  type EsbuildMetafile,
  resolveAffectedE2e
} from './resolver';

const parseArgs = (argv: string[]): { command: string; flags: Map<string, string[]> } => {
  const [command = 'plan', ...rest] = argv;
  const flags = new Map<string, string[]>();

  for (let i = 0; i < rest.length; i++) {
    const token = rest[i];
    if (!token.startsWith('--')) {
      continue;
    }
    const eqIndex = token.indexOf('=');
    let key: string;
    let value: string;
    if (eqIndex !== -1) {
      key = token.slice(2, eqIndex);
      value = token.slice(eqIndex + 1);
    } else {
      key = token.slice(2);
      const next = rest[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        value = next;
        i++;
      } else {
        value = 'true';
      }
    }
    const list = flags.get(key) ?? [];
    list.push(value);
    flags.set(key, list);
  }

  return { command, flags };
};

const getFlag = (flags: Map<string, string[]>, key: string): string | undefined =>
  flags.get(key)?.[0];

const getChangedFilesFromGit = (rootDir: string, baseRef: string): string[] => {
  const output = execFileSync('git', ['diff', '--no-renames', '--name-only', `${baseRef}...HEAD`], {
    cwd: rootDir,
    encoding: 'utf8'
  });
  return output
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
};

const buildFullPlan = (reason: string): AffectedE2ePlan => {
  const { shards, shardTotal } = computeShardConfig('full', [], []);
  return {
    mode: 'full',
    reason,
    projects: [],
    targets: [],
    shards,
    shardTotal,
    changedFiles: [],
    ignoredFiles: [],
    fullSuiteTriggers: [],
    affectedExamples: []
  };
};

const formatSummaryMarkdown = (plan: AffectedE2ePlan): string => {
  const lines: string[] = [
    '## Affected Playwright E2E Plan',
    '',
    `- **Mode:** \`${plan.mode}\``,
    `- **Shards:** ${plan.mode === 'skip' ? '0 (skipped)' : plan.shardTotal}`,
    `- **Reason:** ${plan.reason}`
  ];

  if (plan.projects.length > 0) {
    lines.push(`- **Projects:** ${plan.projects.map(p => `\`${p}\``).join(', ')}`);
  }
  if (plan.fullSuiteTriggers.length > 0) {
    lines.push('', '### Full-suite triggers', '');
    for (const trigger of plan.fullSuiteTriggers.slice(0, 25)) {
      lines.push(`- \`${trigger}\``);
    }
    if (plan.fullSuiteTriggers.length > 25) {
      lines.push(`- ... and ${plan.fullSuiteTriggers.length - 25} more`);
    }
  }
  if (plan.targets.length > 0) {
    lines.push('', `### Selected targets (${plan.targets.length})`, '');
    for (const target of plan.targets.slice(0, 50)) {
      lines.push(`- \`${target}\``);
    }
    if (plan.targets.length > 50) {
      lines.push(`- ... and ${plan.targets.length - 50} more`);
    }
  }
  lines.push('');
  return lines.join('\n');
};

const writeGithubOutputs = (outputPath: string, plan: AffectedE2ePlan): void => {
  const lines = [
    `mode=${plan.mode}`,
    `shards=${JSON.stringify(plan.shards)}`,
    `shard_total=${plan.shardTotal}`
  ];
  fs.appendFileSync(outputPath, lines.join('\n') + '\n');
};

const runPlanCommand = (flags: Map<string, string[]>): void => {
  const rootDir = path.resolve(getFlag(flags, 'root') ?? process.cwd());
  const statsPath = path.resolve(
    rootDir,
    getFlag(flags, 'stats') ?? 'dist/element-examples/stats.json'
  );
  const outPath = getFlag(flags, 'out');
  const githubOutput = getFlag(flags, 'github-output');
  const githubSummary = getFlag(flags, 'github-summary');
  const eventName =
    getFlag(flags, 'event') ?? process.env.EVENT_NAME ?? process.env.GITHUB_EVENT_NAME;
  const explicitFiles = flags.get('file');

  let plan: AffectedE2ePlan | undefined;

  if (!explicitFiles && eventName && eventName !== 'pull_request') {
    plan = buildFullPlan(`Always running full E2E suite for event '${eventName}'.`);
  } else {
    let changedFiles: string[] | undefined;
    if (explicitFiles) {
      changedFiles = explicitFiles;
    } else {
      const baseRef =
        getFlag(flags, 'base') ??
        process.env.PR_BASE_SHA ??
        (process.env.PR_BASE_REF ? `origin/${process.env.PR_BASE_REF}` : 'origin/main');
      try {
        changedFiles = getChangedFilesFromGit(rootDir, baseRef);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.warn(`Failed to compute git diff against '${baseRef}': ${message}`);
        plan = buildFullPlan(
          `Falling back to full E2E suite because git diff against '${baseRef}' failed.`
        );
      }
    }

    if (changedFiles !== undefined) {
      if (!fs.existsSync(statsPath)) {
        console.warn(`Metafile not found at ${statsPath}; falling back to full E2E suite.`);
        plan = buildFullPlan(`Metafile not found at ${path.relative(rootDir, statsPath)}.`);
      } else {
        try {
          const metafile = JSON.parse(fs.readFileSync(statsPath, 'utf8')) as EsbuildMetafile;
          plan = resolveAffectedE2e({ rootDir, changedFiles, metafile });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          console.warn(`Failed to parse metafile ${statsPath}: ${message}`);
          plan = buildFullPlan(`Failed to parse metafile ${path.relative(rootDir, statsPath)}.`);
        }
      }
    }
  }

  plan ??= buildFullPlan('Unable to determine affected E2E plan.');

  if (outPath) {
    fs.writeFileSync(path.resolve(rootDir, outPath), JSON.stringify(plan, null, 2) + '\n');
  }
  if (githubOutput) {
    writeGithubOutputs(githubOutput, plan);
  }
  if (githubSummary) {
    fs.appendFileSync(githubSummary, formatSummaryMarkdown(plan));
  }

  console.warn(
    `[affected-e2e] mode=${plan.mode} shards=${plan.shardTotal} reason="${plan.reason}"`
  );
  if (!outPath) {
    process.stdout.write(JSON.stringify(plan, null, 2) + '\n');
  }
};

const runPlaywrightCommand = (flags: Map<string, string[]>): void => {
  const planPath = getFlag(flags, 'plan');
  const shard = getFlag(flags, 'shard');
  if (!planPath) {
    console.error('Missing required --plan <path> argument.');
    process.exit(1);
  }

  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8')) as AffectedE2ePlan;
  if (plan.mode === 'skip') {
    console.warn('[affected-e2e] Plan mode is skip; nothing to run.');
    return;
  }

  const args = ['exec', 'playwright', 'test'];
  if (shard) {
    args.push(`--shard=${shard}`);
  }
  if (plan.mode === 'affected') {
    args.push('--pass-with-no-tests');
    for (const project of plan.projects) {
      args.push(`--project=${project}`);
    }
    args.push(...plan.targets);
  }

  console.warn(`[affected-e2e] Running: pnpm ${args.join(' ')}`);
  const result = spawnSync('pnpm', args, { stdio: 'inherit' });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  process.exit(result.status ?? 1);
};

const { command, flags } = parseArgs(process.argv.slice(2));
if (command === 'plan') {
  runPlanCommand(flags);
} else if (command === 'run') {
  runPlaywrightCommand(flags);
} else {
  console.error(`Unknown command: ${command}. Expected 'plan' or 'run'.`);
  process.exit(1);
}
