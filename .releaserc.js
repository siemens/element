import {
  commitAnalyzerConfig,
  releaseNotesGeneratorConfig
} from './tools/semantic-release/config.js';

const skipCommits = process.env.SKIP_COMMIT === 'true';

const pnpmPackageRoots = [
  undefined,
  'projects/element-ng',
  'dist/@siemens/element-ng',
  'projects/element-translate-ng',
  'dist/@siemens//element-translate-ng',
  'projects/live-preview',
  'dist/@siemens/live-preview',
  'projects/charts-ng',
  'dist/@siemens/charts-ng',
  'projects/native-charts-ng',
  'dist/@siemens/native-charts-ng',
  'projects/dashboards-ng',
  'dist/@siemens/dashboards-ng',
  'projects/maps-ng',
  'dist/@siemens/maps-ng',
  'projects/map-styles',
  'dist/@siemens/map-styles',
  'projects/element-theme',
  'projects/element-docs-extractor',
  'projects/element-translate-cli',
  'projects/dashboards-demo',
  'projects/icon-viewer'
];

const pnpmPublishWorkspacePackages = [
  'dist/@siemens/*',
  'projects/element-theme',
  'projects/element-translate-cli'
]
  .map(pkg => `--workspace-packages '${pkg}'`)
  .join(' ');

export default {
  branches: [
    {
      name: 'release/+([0-9])?(.{+([0-9]),x}).x',
      range: "${name.replace(/^release\\//g, '')}",
      channel: "${name.replace(/^release\\//g, '')}"
    },
    'main',
    {
      name: 'next',
      channel: 'next',
      prerelease: 'rc'
    }
  ],
  plugins: [
    ['@semantic-release/commit-analyzer', commitAnalyzerConfig],
    ['@semantic-release/release-notes-generator', releaseNotesGeneratorConfig],
    ...(skipCommits ? [] : ['@semantic-release/changelog']),
    // All package.json where the version needs to be updated
    ...pnpmPackageRoots.map(pkgRoot => [
      '@semantic-release/npm',
      {
        pkgRoot: pkgRoot,
        npmPublish: false
      }
    ]),
    [
      '@semantic-release/exec',
      {
        verifyConditionsCmd: `pnpm publish --recursive --no-git-checks --dry-run --force ${pnpmPublishWorkspacePackages}`,
        prepareCmd:
          'uv version --package siemens-element-docs-zensical ${nextRelease.version.replace("-rc.", "rc")} --no-sync',
        publishCmd: `pnpm publish --recursive --no-git-checks ${pnpmPublishWorkspacePackages} \${nextRelease.channel ? "--tag " + nextRelease.channel : ""}`
      }
    ],
    ...(skipCommits
      ? []
      : [
          [
            '@semantic-release/git',
            {
              assets: [
                'CHANGELOG.md',
                'package.json',
                'projects/*/package.json',
                'projects/element-docs-zensical/pyproject.toml',
                'uv.lock'
              ],
              message: 'chore(release): ${nextRelease.version}'
            }
          ]
        ]),
    [
      '@semantic-release/github',
      {
        successComment: false
      }
    ]
  ]
};
