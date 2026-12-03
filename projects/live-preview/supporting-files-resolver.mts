/**
 * Copyright (c) Siemens 2016 - 2026
 * SPDX-License-Identifier: MIT
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type ts from 'typescript';

const require = createRequire(import.meta.url);
const typescript = require(
  require.resolve('typescript', { paths: [import.meta.dirname, process.cwd()] })
) as typeof ts;

export interface CollectSupportingFilesOptions {
  root: string;
  entryFiles: string[];
}

const toPosix = (p: string): string => p.replaceAll('\\', '/');

const parseSourceFile = (filePath: string): ts.SourceFile =>
  typescript.createSourceFile(
    filePath,
    fs.readFileSync(filePath, 'utf8'),
    typescript.ScriptTarget.Latest,
    false
  );

const getLocalImportSpecifiers = (sourceFile: ts.SourceFile): string[] => {
  const specifiers: string[] = [];
  for (const stmt of sourceFile.statements) {
    if (
      (typescript.isImportDeclaration(stmt) || typescript.isExportDeclaration(stmt)) &&
      stmt.moduleSpecifier &&
      typescript.isStringLiteral(stmt.moduleSpecifier) &&
      stmt.moduleSpecifier.text.startsWith('./')
    ) {
      specifiers.push(stmt.moduleSpecifier.text);
    }
  }
  return specifiers;
};

const getTemplateUrls = (sourceFile: ts.SourceFile): string[] => {
  const urls: string[] = [];
  for (const stmt of sourceFile.statements) {
    if (!typescript.isClassDeclaration(stmt) || !typescript.canHaveDecorators(stmt)) {
      continue;
    }
    for (const decorator of typescript.getDecorators(stmt) ?? []) {
      const expr = decorator.expression;
      if (
        !typescript.isCallExpression(expr) ||
        !typescript.isIdentifier(expr.expression) ||
        expr.expression.text !== 'Component'
      ) {
        continue;
      }
      const metadata = expr.arguments[0];
      if (!metadata || !typescript.isObjectLiteralExpression(metadata)) {
        continue;
      }
      for (const prop of metadata.properties) {
        if (
          typescript.isPropertyAssignment(prop) &&
          (typescript.isIdentifier(prop.name) || typescript.isStringLiteral(prop.name)) &&
          prop.name.text === 'templateUrl' &&
          typescript.isStringLiteralLike(prop.initializer)
        ) {
          urls.push(prop.initializer.text);
        }
      }
    }
  }
  return urls;
};

export const collectSupportingFiles = ({
  root,
  entryFiles
}: CollectSupportingFilesOptions): Record<string, string[]> => {
  const rootAbs = toPosix(path.resolve(root)).replace(/\/$/, '');
  const supportingFiles: Record<string, string[]> = {};

  for (const file of entryFiles.map(f => toPosix(path.resolve(f))).sort()) {
    if (!file.endsWith('.ts') || !file.startsWith(`${rootAbs}/`)) {
      continue;
    }

    const dir = path.posix.dirname(file);
    const found = new Set<string>();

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
