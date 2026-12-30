# Project Rules: medora-demo

This file is the single source of truth for all AI agents, subagents, and models working in this repository.

## Project Scope (Frontend-Only Demo)

- Repository: `medora-demo`
- Type: Smooth, interactive dummy demo website (not for production server deployment).
- No backend and no database: Do not add backend servers, API services, ORMs, SQL files, or databases. Use local mock data, in-memory state, or browser `localStorage` only.
- Tailwind CSS + PostCSS only: Style the entire project exclusively with Tailwind CSS utility classes compiled via PostCSS (`postcss.config.js` + `tailwind.config.js` + single entry `src/styles/index.css`). Do NOT create normal/custom `.css`, `.scss`, `.sass`, or `.less` stylesheets for components or layouts.
- Fully working UI: Every button, link, form, filter, modal, tab, and feature must work smoothly with realistic mock behavior. No dead buttons (`onClick={() => {}}`), broken `#` links, or empty placeholders.

## Permissions and Approval Rules

- Normal file operations inside `medora-demo` (create, read, update) are allowed for project development.
- Ask the user in Hinglish and wait for explicit approval BEFORE:
  - Executing any terminal/shell command (installs, scripts, builds, tests, servers).
  - Deleting any file or folder.
  - Performing any critical operation (changing architecture, adding dependencies, or editing guardrail/hook/rule files).
- If anything is unclear or extra access/tools are needed, ask in Hinglish first and proceed only after approval.

## Strict Prohibitions (Hard Blocks)

- Zero Git and GitHub access: AI agents and subagents are strictly forbidden from running ANY `git` or `gh` commands (`add`, `commit`, `push`, `pull`, `status`, `diff`, `reset`, `checkout`, etc.) or modifying `.git/`. Only the user runs Git and GitHub operations.
- Strict workspace boundary: Never read, write, edit, delete, or target any file or path outside the `medora-demo` folder.
- No secrets: Never read, print, commit, or hardcode `.env` files, API keys, private keys, or credentials.
- No custom CSS files or banned styles: Never create `.css`, `.scss`, `.sass`, `.less`, or `.styl` files outside `src/styles/index.css`. Never use `backdrop-blur` (glassmorphism) or purple/violet/indigo gradients.
- No guardrail tampering: Never disable, bypass, or silently modify `scripts/guardrails/`, `.agents/hooks.json`, `.claude/settings.json`, `.codex/hooks.json`, `.clinerules/hooks/`, `.githooks/`, or root rule files without explicit user approval.

## Language and Communication Style

- Keep all repository files, code, comments, documentation, and configs strictly in English.
- Keep chat replies in simple Hinglish, crisp by default, well-spaced, using short bullets or tables.
- Avoid em-dashes; use commas or periods instead.

## Cross-Agent Sharing and Subagents

- Single source of truth: Keep core rules in `AGENTS.md`, detailed modular rules in `.agents/rules/`, and shared skills in `.agents/skills/`.
- Thin pointers: `CLAUDE.md`, `GEMINI.md`, and `.github/copilot-instructions.md` point to `AGENTS.md`. Do not duplicate rules across them.
- Subagent inheritance: Every subagent or delegated helper must strictly follow all rules in `AGENTS.md` and cannot bypass workspace, Git/GitHub, delete, or execution guardrails.
- Shared hook engine: All enforcement logic lives in `scripts/guardrails/guardrail.mjs` and `scripts/guardrails/policy.json`, called by thin adapters for Antigravity (`.agents/hooks.json`), Claude Code (`.claude/settings.json`), Codex (`.codex/hooks.json`), Cline (`.clinerules/hooks/`), and universal Git hooks (`.githooks/`).
- Portability: Never use OS symlinks so Windows and OneDrive remain reliable.
