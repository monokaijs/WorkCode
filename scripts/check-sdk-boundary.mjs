import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const roots = process.argv.slice(2);
const publicEntrypoints = new Set(['workos-sdk', 'workos-sdk/workspace', 'workos-sdk/projects',
  'workos-sdk/notebooks', 'workos-sdk/lifecycle']);
const violations = [
  [/\b(?:messageHandlers|workosApp|workspaceBeforeClose|workspaceFlush|workspaceResume|workspaceOpenDocument|workspaceOpenProject)\b/, 'WorkOS bridge access'],
  [/workos-activate|workspace:resume|workos-pdf-(?:open|gesture)|data-workos-pdf|data-workspace-appearance|\bworkosPdf\b|\bprotocolVersion\s*:/, 'WorkOS wire protocol'],
  [/(?:\.\.?\/)+packages\/(?:sdk|core)(?:[/'"`]|$)/, 'WorkOS source import'],
];
let failed = false;
function inspect(path) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const file = join(path, entry.name);
    if (entry.isDirectory()) {
      if (!['dist', 'node_modules', 'vendor', 'public'].includes(entry.name)) inspect(file);
      continue;
    }
    if (!/\.(?:[mc]?[jt]sx?|html)$/.test(file)) continue;
    const source = readFileSync(file, 'utf8');
    for (const [pattern, label] of violations) {
      if (pattern.test(source)) {
        console.error(`${file}: ${label} must use workos-sdk.`);
        failed = true;
      }
    }
    for (const [, specifier] of source.matchAll(/['"`](workos-sdk\/[^'"`]+)['"`]/g)) {
      if (!publicEntrypoints.has(specifier)) {
        console.error(`${file}: ${specifier} is not a public workos-sdk entry point.`);
        failed = true;
      }
    }
  }
}
for (const root of roots) if (existsSync(root)) inspect(root);
if (roots.length === 0) throw new Error('Pass the app source directories to check.');
if (failed) process.exitCode = 1;
