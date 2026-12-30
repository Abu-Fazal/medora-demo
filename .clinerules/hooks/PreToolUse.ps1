$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$scriptPath = Join-Path $repoRoot 'scripts\guardrails\guardrail.mjs'
$rawInput = [Console]::In.ReadToEnd()
$rawInput | & node $scriptPath --agent cline --event PreToolUse
