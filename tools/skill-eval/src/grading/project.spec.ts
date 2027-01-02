/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import { describe, expect, it, vi } from 'vitest';

import { type Check, runCommand } from '../utils';
import { verifyProject } from './project';

vi.mock('../utils', () => ({ runCommand: vi.fn() }));

describe('project verification', () => {
  it('adds the end of the log to failed scripts and tracks whether the build passed', async () => {
    vi.mocked(runCommand).mockImplementation(async (_command, args) => {
      const pass = !['lint', 'build'].includes(args[1]);
      return {
        check: {
          name: `npm ${args.join(' ')}`,
          status: pass ? 'passed' : 'failed',
          reason: pass ? 'Passed' : 'Failed'
        },
        output: '/app/src/contact.ts\n  13:3  error  Keys must be ordered\nnpm error command failed'
      };
    });

    const checks: Check[] = [];
    const built = await verifyProject('/app', '/logs', check => checks.push(check));

    expect(built).toBe(false);
    expect(checks[0]).toEqual({
      name: 'npm run lint',
      status: 'failed',
      reason: 'Failed. src/contact.ts 13:3  error  Keys must be ordered',
      artifact: 'lint.log'
    });
  });

  it('keeps completed checks if a later command is interrupted', async () => {
    vi.mocked(runCommand)
      .mockResolvedValueOnce({
        check: { name: 'npm run lint', status: 'passed', reason: 'Passed' },
        output: ''
      })
      .mockRejectedValueOnce(new Error('Interrupted'));
    const checks: Check[] = [];

    await expect(verifyProject('/app', '/logs', check => checks.push(check))).rejects.toThrow(
      'Interrupted'
    );
    expect(checks).toMatchObject([{ name: 'npm run lint', status: 'passed' }]);
  });
});
