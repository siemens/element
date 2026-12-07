/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import fs from 'node:fs';
import path from 'node:path';

const escapeHtml = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const [, , planPath = 'e2e-plan.json', outDir = 'playwright-report'] = process.argv;

let reason = 'No Playwright E2E tests were affected by this pull request.';
let ignoredFiles = [];

if (fs.existsSync(planPath)) {
  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  if (plan.reason) {
    reason = plan.reason;
  }
  if (Array.isArray(plan.ignoredFiles)) {
    ignoredFiles = plan.ignoredFiles;
  }
}

fs.mkdirSync(outDir, { recursive: true });

const ignoredSection =
  ignoredFiles.length > 0
    ? `<h2>Ignored files (${ignoredFiles.length})</h2><ul>${ignoredFiles
        .slice(0, 100)
        .map(file => `<li><code>${escapeHtml(file)}</code></li>`)
        .join('')}</ul>`
    : '';

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Playwright Report — Skipped</title>
    <style>
      body {
        font-family: system-ui, -apple-system, sans-serif;
        max-width: 720px;
        margin: 3rem auto;
        padding: 0 1.5rem;
        line-height: 1.5;
        color: #1f2328;
      }
      code {
        background: #f6f8fa;
        padding: 0.15rem 0.35rem;
        border-radius: 4px;
      }
    </style>
  </head>
  <body>
    <h1>Playwright E2E tests skipped</h1>
    <p>${escapeHtml(reason)}</p>
    ${ignoredSection}
  </body>
</html>
`;

fs.writeFileSync(path.join(outDir, 'index.html'), html);
