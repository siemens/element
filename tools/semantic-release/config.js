const presetPath = './tools/semantic-release/preset.js';

const releaseRules = [
  { breaking: true, release: 'major' },
  { revert: true, release: 'patch' },
  { type: 'feat', release: 'minor' },
  { type: 'fix', release: 'patch' },
  { type: 'perf', release: 'patch' }
];

export const commitAnalyzerConfig = {
  config: presetPath,
  releaseRules
};

export const releaseNotesGeneratorConfig = {
  config: presetPath,
  parserOpts: {
    // Kept out of the preset default because commit-analyzer treats any parsed note as a breaking change.
    noteKeywords: ['BREAKING CHANGE', 'NOTE', 'DEPRECATED']
  }
};
