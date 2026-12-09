/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
'use strict';

const fs = require('fs');
const path = require('path');
const ts = require(require.resolve('typescript', { paths: [__dirname, process.cwd()] }));

const toPosix = p => p.replaceAll('\\', '/');

const parseSourceFile = filePath =>
  ts.createSourceFile(filePath, fs.readFileSync(filePath, 'utf8'), ts.ScriptTarget.Latest, false);

const getLocalImportSpecifiers = sourceFile => {
  const specifiers = [];
  for (const stmt of sourceFile.statements) {
    if (
      (ts.isImportDeclaration(stmt) || ts.isExportDeclaration(stmt)) &&
      stmt.moduleSpecifier &&
      ts.isStringLiteral(stmt.moduleSpecifier) &&
      stmt.moduleSpecifier.text.startsWith('./')
    ) {
      specifiers.push(stmt.moduleSpecifier.text);
    }
  }
  return specifiers;
};

const getTemplateUrls = sourceFile => {
  const urls = [];
  for (const stmt of sourceFile.statements) {
    if (!ts.isClassDeclaration(stmt) || !ts.canHaveDecorators(stmt)) {
      continue;
    }
    for (const decorator of ts.getDecorators(stmt) ?? []) {
      const expr = decorator.expression;
      if (
        !ts.isCallExpression(expr) ||
        !ts.isIdentifier(expr.expression) ||
        expr.expression.text !== 'Component'
      ) {
        continue;
      }
      const metadata = expr.arguments[0];
      if (!metadata || !ts.isObjectLiteralExpression(metadata)) {
        continue;
      }
      for (const prop of metadata.properties) {
        if (
          ts.isPropertyAssignment(prop) &&
          (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) &&
          prop.name.text === 'templateUrl' &&
          ts.isStringLiteralLike(prop.initializer)
        ) {
          urls.push(prop.initializer.text);
        }
      }
    }
  }
  return urls;
};

const collectSupportingFiles = ({ root, entryFiles }) => {
  const rootAbs = toPosix(path.resolve(root)).replace(/\/$/, '');
  const supportingFiles = {};

  for (const file of entryFiles.map(f => toPosix(path.resolve(f))).sort()) {
    if (!file.endsWith('.ts') || !file.startsWith(`${rootAbs}/`)) {
      continue;
    }

    const dir = path.posix.dirname(file);
    const found = new Set();

    for (const spec of getLocalImportSpecifiers(parseSourceFile(file))) {
      const dep = toPosix(path.resolve(dir, spec.endsWith('.ts') ? spec : `${spec}.ts`));
      if (dep === file || !dep.startsWith(`${dir}/`) || !fs.existsSync(dep)) {
        continue;
      }

      found.add(path.posix.relative(rootAbs, dep));

      for (const tpl of getTemplateUrls(parseSourceFile(dep))) {
        const html = toPosix(path.resolve(path.posix.dirname(dep), tpl));
        if (html.endsWith('.html') && html.startsWith(`${dir}/`) && fs.existsSync(html)) {
          found.add(path.posix.relative(rootAbs, html));
        }
      }
    }

    if (found.size) {
      supportingFiles[path.posix.relative(rootAbs, file).slice(0, -3)] = [...found];
    }
  }

  return supportingFiles;
};

exports.collectSupportingFiles = collectSupportingFiles;
