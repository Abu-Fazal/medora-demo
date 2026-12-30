#!/usr/bin/env node
import { REPO_ROOT, loadPolicy } from './guardrail.mjs';
import { scanWorkspaceQuality } from './quality-check.mjs';

const stage = process.argv[2] || 'pre-commit';
const policy = loadPolicy();
const { errors, warnings } = scanWorkspaceQuality(REPO_ROOT, policy);

if (warnings.length) {
  console.warn(`[guardrails:${stage}] Demo quality warnings:`);
  for (const w of warnings) {
    console.warn(`  - ${w}`);
  }
}

if (errors.length) {
  console.error(`[guardrails:${stage}] Blocked due to guardrail violations:`);
  for (const e of errors) {
    console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log(`[guardrails:${stage}] Passed.`);
