/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import path from 'node:path';

import { verifierScripts } from '../config';
import { type Check, runCommand } from '../utils';

const failureExcerpt = (output: string, directory: string): string => {
  const excerpt = output
    .replaceAll(`${directory}${path.sep}`, '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line !== '' && !line.startsWith('npm '))
    .slice(-6)
    .join(' ');
  return excerpt.length > 700 ? `${excerpt.slice(0, 697)}...` : excerpt;
};

/** Reports each completed script and returns whether a browser build is available. */
export const verifyProject = async (
  directory: string,
  logs: string,
  record: (check: Check) => void
): Promise<boolean> => {
  let built = false;
  for (const script of verifierScripts) {
    const log = path.join(logs, `${script.replaceAll(':', '-')}.log`);
    const { check, output } = await runCommand('npm', ['run', script], directory, log);
    record({
      ...check,
      reason:
        check.status === 'passed'
          ? check.reason
          : `${check.reason}. ${failureExcerpt(output, directory)}`,
      artifact: path.basename(log)
    });
    built ||= script === 'build' && check.status === 'passed';
  }
  return built;
};
