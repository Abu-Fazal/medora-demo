# Cross-Agent Workspace Configuration

This repository uses a single-source-of-truth layout so every AI agent, subagent, and model shares the same rules, skills, and guardrails without duplication.

## Shared Sources of Truth

| Path | Role | Status |
| --- | --- | --- |
| `../AGENTS.md` | Always-active root rules for all agents and subagents | Active |
| `rules/` | Modular scoped rules (`*.md`) | Active |
| `skills/` | Reusable project workflows (`<name>/SKILL.md`) | Ready |
| `../scripts/guardrails/policy.json` | Single guardrail policy config | Active |
| `../scripts/guardrails/guardrail.mjs` | Shared cross-agent hook engine | Active |
| `../scripts/guardrails/quality-check.mjs` | Shared secret, demo-scope, and UI quality scanner | Active |
| `../scripts/guardrails/test.mjs` | Guardrail self-test suite | Ready |
| `../.githooks/` | Agent-agnostic Git hook backstop for user commits/pushes | Ready (user activates) |

## Agent Entrypoints and Hook Adapters

| Agent / Tool | Rules Entrypoint | Active Hook Adapter |
| --- | --- | --- |
| Antigravity | `AGENTS.md` (native) | `.agents/hooks.json` |
| Claude Code | `CLAUDE.md` (`@./AGENTS.md`) | `.claude/settings.json` |
| OpenAI Codex | `AGENTS.md` (native) | `.codex/hooks.json` |
| Cline | `AGENTS.md` (native) | `.clinerules/hooks/PreToolUse.ps1` (Win) and `PreToolUse` (Unix) |
| Gemini CLI / Google AI Studio | `GEMINI.md` (`@./AGENTS.md`) | `.githooks/` fallback |
| GitHub Copilot / Others | `.github/copilot-instructions.md` or `AGENTS.md` | `.githooks/` fallback |

## Optional User-Only Git Hook Activation

Because AI agents are forbidden from running `git` commands, the user can optionally activate the universal Git backstop themselves:

```sh
git config core.hooksPath .githooks
```

## Notes

- Keep every repository file in English.
- Edit shared policy in `scripts/guardrails/policy.json` and shared rules in `AGENTS.md`.
- Avoid OS symlinks so Windows and OneDrive remain reliable.
