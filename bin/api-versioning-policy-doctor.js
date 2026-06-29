#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditVersioningDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`api-versioning-policy-doctor

Usage:
  api-versioning-policy-doctor <README.md|docs.md> [--min-score 80] [--json] [--expect-fail]

Checks API versioning docs for safe long-term integrations:
  - strategy, version location, breaking-change rules, support windows
  - deprecation/sunset, migration, changelog, SDK compatibility
  - version errors, examples, rollout testing, defaults, communication

Examples:
  api-versioning-policy-doctor docs/versioning.md
  api-versioning-policy-doctor README.md --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: api-versioning-policy-doctor <README.md|docs.md>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditVersioningDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
