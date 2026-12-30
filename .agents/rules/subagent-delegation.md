---
trigger: model_decision
description: Mandatory rule inheritance when delegating work to any subagent or helper agent in medora-demo.
---

# Subagent Delegation Rules

Whenever a primary agent delegates work to any subagent or peer agent:

1. Include the core boundaries in the subagent brief:
   - Stay strictly inside `medora-demo`.
   - Never run `git` or `gh` commands or touch `.git/`.
   - Never delete files, execute commands, or modify guardrails/hooks without user approval.
   - Keep the project frontend-only (no backend, no database).
   - Keep all repository files in English.
2. Subagents remain subject to the exact same workspace hooks in `.agents/hooks.json` and `scripts/guardrails/`.
3. Never delegate a task to a subagent in order to bypass a rule or user approval gate.
