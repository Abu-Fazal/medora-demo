---
trigger: model_decision
description: Detailed permission boundaries, Hinglish approval workflow, Git/GitHub block, workspace jail, delete confirmation, and guardrail tamper protection for medora-demo.
---

# Permissions and Guardrail Rules

## Allowed Without Extra Confirmation

- Reading, creating, and updating normal project files inside `medora-demo` (excluding protected guardrail files, `.git/`, and secret files).

## Mandatory User Approval in Hinglish First

Before performing any of the following, explain clearly in simple Hinglish what you want to do and why, then wait for explicit user approval:

1. Running any shell or terminal command.
2. Deleting any file or directory.
3. Installing or removing packages.
4. Modifying guardrail configs, hook scripts, or project rules (`AGENTS.md`, `.agents/`, `.claude/`, `.codex/`, `.clinerules/`, `.githooks/`, `scripts/guardrails/`).
5. Making major structural or architectural changes.

## Hard Blocks (Never Attempt)

1. Never execute any `git` or `gh` command, directly or through shell wrappers (`cmd`, `powershell`, `bash`, `node`, scripts).
2. Never access or modify anything inside `.git/`.
3. Never read, write, edit, delete, or reference paths outside `medora-demo` (no `..` escapes, no `~`, no external drive paths).
4. Never access `.env`, `*.pem`, `*.key`, or hardcode credentials/tokens.
5. Never run destructive system commands (`rm -rf`, `Remove-Item -Recurse -Force`, `del /s`, `format`, piped remote scripts).
