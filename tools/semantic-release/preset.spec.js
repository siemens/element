import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { commitAnalyzerConfig, releaseNotesGeneratorConfig } from './config.js';

const requireFromSemanticRelease = createRequire(import.meta.resolve('semantic-release'));
const { analyzeCommits } = await import(
  requireFromSemanticRelease.resolve('@semantic-release/commit-analyzer')
);
const { generateNotes } = await import(
  requireFromSemanticRelease.resolve('@semantic-release/release-notes-generator')
);

const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const silentLogger = { log: () => {}, error: () => {} };

const analyze = commits =>
  analyzeCommits(commitAnalyzerConfig, { commits, cwd, logger: silentLogger });

const generate = (commits, { version = '51.9.0', previousTag = 'v51.8.0' } = {}) =>
  generateNotes(releaseNotesGeneratorConfig, {
    commits,
    cwd,
    logger: silentLogger,
    lastRelease: { gitTag: previousTag },
    nextRelease: { version, gitTag: `v${version}` },
    options: { repositoryUrl: 'https://github.com/siemens/element.git' }
  });

describe('semantic-release preset', () => {
  describe('commit analysis', () => {
    it('determines minor, patch, and major bumps from commit types and breaking markers', async () => {
      expect(await analyze([{ hash: '1111111', message: 'feat(card): add link support' }])).toBe(
        'minor'
      );
      expect(await analyze([{ hash: '2222222', message: 'fix(card): fix alignment' }])).toBe(
        'patch'
      );
      expect(await analyze([{ hash: '3333333', message: 'perf(table): cache rows' }])).toBe(
        'patch'
      );
      expect(
        await analyze([
          {
            hash: '4444444',
            message: 'Revert "feat(card): add link support"\n\nThis reverts commit 1111111.'
          }
        ])
      ).toBe('patch');
      expect(await analyze([{ hash: '5555555', message: 'feat(card)!: drop legacy input' }])).toBe(
        'major'
      );
      expect(
        await analyze([
          {
            hash: '6666666',
            message: 'chore(card): remove old API\n\nBREAKING CHANGE: removed legacy input'
          }
        ])
      ).toBe('major');
    });

    it('does not trigger a release for hidden commit types alone', async () => {
      expect(
        await analyze([
          { hash: '1111111', message: 'docs(card): update examples' },
          { hash: '2222222', message: 'chore(deps): update vitest' },
          { hash: '3333333', message: 'refactor(card): simplify template' }
        ])
      ).toBeNull();
    });

    it('does not treat NOTE or DEPRECATED trailers as breaking changes', async () => {
      expect(
        await analyze([
          {
            hash: '1111111',
            message: 'feat(slider): delegate to native range\n\nNOTE: edge-case behavior changed'
          },
          {
            hash: '2222222',
            message: 'fix(search-bar): keep focus\n\nDEPRECATED: old input is deprecated'
          }
        ])
      ).toBe('minor');
    });
  });

  describe('release notes generation', () => {
    it('uses h1 for minor/major and h2 for patch releases with compare links', async () => {
      const commits = [{ hash: '1111111abcdef', message: 'fix(tabs): handle space key' }];

      const minorNotes = await generate(commits, { version: '51.9.0', previousTag: 'v51.8.0' });
      expect(minorNotes).toMatch(
        /^# \[51\.9\.0\]\(https:\/\/github\.com\/siemens\/element\/compare\/v51\.8\.0\.\.\.v51\.9\.0\) \(\d{4}-\d{2}-\d{2}\)/
      );

      const patchNotes = await generate(commits, { version: '51.8.1', previousTag: 'v51.8.0' });
      expect(patchNotes).toMatch(
        /^## \[51\.8\.1\]\(https:\/\/github\.com\/siemens\/element\/compare\/v51\.8\.0\.\.\.v51\.8\.1\) \(\d{4}-\d{2}-\d{2}\)/
      );
    });

    it('orders sections, sorts commits, and filters hidden or unrecognized types', async () => {
      const notes = await generate([
        {
          hash: '6666666abcdef',
          message: 'Revert "feat(tabs): old change"\n\nThis reverts commit 9999999.'
        },
        { hash: '1111111abcdef', message: 'perf(tree): cache nodes' },
        { hash: '2222222abcdef', message: 'fix(tabs): fix z-index' },
        { hash: '3333333abcdef', message: 'feat(beta): second feature' },
        { hash: '4444444abcdef', message: 'feat(alpha): first feature' },
        { hash: '5555555abcdef', message: 'docs(alpha): hidden commit' },
        { hash: '7777777abcdef', message: 'wip: experimental commit' }
      ]);

      const featuresIdx = notes.indexOf('### Features');
      const fixesIdx = notes.indexOf('### Bug Fixes');
      const perfIdx = notes.indexOf('### Performance Improvements');
      const revertsIdx = notes.indexOf('### Reverts');

      expect(featuresIdx).toBeGreaterThan(-1);
      expect(fixesIdx).toBeGreaterThan(featuresIdx);
      expect(perfIdx).toBeGreaterThan(fixesIdx);
      expect(revertsIdx).toBeGreaterThan(perfIdx);
      expect(notes.indexOf('**alpha:**')).toBeLessThan(notes.indexOf('**beta:**'));
      expect(notes).toContain(
        '### Reverts\n\n* Revert "feat(tabs): old change" ([6666666](https://github.com/siemens/element/commit/6666666abcdef))'
      );
      expect(notes).not.toContain('hidden commit');
      expect(notes).not.toContain('experimental commit');
    });

    it('links GitHub issues, cross-repo references, and CVE references to NVD', async () => {
      const notes = await generate([
        {
          hash: '1234567890abcdef',
          message:
            'fix(security): patch vulnerability\n\nCloses #123, other-repo#456, other-org/ext-repo#789, CVE-2026-12345'
        }
      ]);

      expect(notes).toContain(
        '* **security:** patch vulnerability ([1234567](https://github.com/siemens/element/commit/1234567890abcdef)), closes [#123](https://github.com/siemens/element/issues/123) [#456](https://github.com/siemens/other-repo/issues/456) [#789](https://github.com/other-org/ext-repo/issues/789) [CVE-2026-12345](https://nvd.nist.gov/vuln/detail/CVE-2026-12345)'
      );
    });

    it('renders footer notes for hidden commit types without adding a commit bullet or empty heading', async () => {
      const notes = await generate([
        { hash: '1111111abcdef', message: 'feat(card): add header slot' },
        {
          hash: '2222222abcdef',
          message: 'refactor(slider): use native input\n\nNOTE: native step snapping is now used.'
        }
      ]);

      expect(notes).not.toContain('use native input');
      expect(notes).not.toContain('### \n');
      expect(notes).toContain('### NOTES\n\n* **slider:** native step snapping is now used.');
    });

    it('formats multi-line notes for PyMarkdown and orders note groups', async () => {
      const notes = await generate([
        {
          hash: '1111111abcdef',
          message:
            'feat(search-bar): project input\n\nDEPRECATED: old inputs are deprecated.\n\nUse projected input:\n\n- value\n- placeholder'
        },
        {
          hash: '2222222abcdef',
          message: 'feat(chat)!: change actions\n\nBREAKING CHANGE: MessageAction was removed.'
        },
        {
          hash: '3333333abcdef',
          message: 'refactor(slider): simplify\n\nNOTE: first note.'
        },
        {
          hash: '4444444abcdef',
          message: 'refactor(tabs): simplify\n\nNOTE: second note.'
        }
      ]);

      const notesIdx = notes.indexOf('### NOTES');
      const breakingIdx = notes.indexOf('### BREAKING CHANGES');
      const deprecationsIdx = notes.indexOf('### DEPRECATIONS');

      expect(notesIdx).toBeGreaterThan(-1);
      expect(breakingIdx).toBeGreaterThan(notesIdx);
      expect(deprecationsIdx).toBeGreaterThan(breakingIdx);

      // Blank line between note list items
      expect(notes).toContain('* **slider:** first note.\n\n* **tabs:** second note.');

      // 4-space continuation indentation with empty lines kept empty
      expect(notes).toContain(
        [
          '* **search-bar:** old inputs are deprecated.',
          '',
          '    Use projected input:',
          '',
          '    - value',
          '    - placeholder'
        ].join('\n')
      );
    });

    it('ignores lowercase or prose mentions of note keywords in commit bodies', async () => {
      const notes = await generate([
        {
          hash: '1111111abcdef',
          message:
            'fix(api): clean up exports\n\nDeprecated exports are still kept for now.\nPlease note that nothing changed.'
        }
      ]);

      expect(notes).not.toContain('### NOTES');
      expect(notes).not.toContain('### DEPRECATIONS');
    });
  });
});
