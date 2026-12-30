#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  findBackendImports,
  findBannedTailwindPatterns,
  findForbiddenPackagesInPackageJson,
  findSecretMatches,
  isBlockedStylePath,
  scanWorkspaceQuality
} from './quality-check.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..', '..');
const POLICY_PATH = path.join(__dirname, 'policy.json');

export function loadPolicy() {
  return JSON.parse(fs.readFileSync(POLICY_PATH, 'utf8'));
}

function normalizeForCompare(p) {
  const resolved = path.resolve(p);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

export function isInsideRepo(targetPath, repoRoot = REPO_ROOT) {
  const normRoot = normalizeForCompare(repoRoot);
  const normTarget = normalizeForCompare(targetPath);
  if (normTarget === normRoot) return true;
  const rootWithSep = normRoot.endsWith(path.sep) ? normRoot : normRoot + path.sep;
  return normTarget.startsWith(rootWithSep);
}

function toRelPosix(targetPath, repoRoot = REPO_ROOT) {
  return path.relative(repoRoot, path.resolve(targetPath)).replace(/\\/g, '/');
}

function isProtectedPath(relPosix, policy) {
  if (!policy?.protectGuardrails?.enabled) return false;
  const lower = relPosix.toLowerCase();
  for (const entry of policy.protectGuardrails.protectedPaths || []) {
    const norm = entry.toLowerCase().replace(/\\/g, '/');
    if (norm.endsWith('/')) {
      const dir = norm.slice(0, -1);
      if (lower === dir || lower.startsWith(norm)) return true;
    } else if (lower === norm) {
      return true;
    }
  }
  return false;
}

function isSecretFilePath(relPosix, policy) {
  if (!policy?.protectSecrets?.enabled) return false;
  const base = path.posix.basename(relPosix).toLowerCase();
  const allowed = (policy.protectSecrets.allowedFileNames || []).map((x) => x.toLowerCase());
  if (allowed.includes(base)) return false;

  const blockedNames = (policy.protectSecrets.blockedFileNames || []).map((x) => x.toLowerCase());
  if (blockedNames.includes(base) || base.startsWith('.env.')) return true;

  const ext = path.posix.extname(base);
  const blockedExts = (policy.protectSecrets.blockedExtensions || []).map((x) => x.toLowerCase());
  return blockedExts.includes(ext);
}

function isForbiddenBackendPath(relPosix, policy) {
  if (!policy?.frontendDemoOnly?.enabled) return false;
  const lower = relPosix.toLowerCase();
  const base = path.posix.basename(lower);
  const ext = path.posix.extname(base);

  if ((policy.frontendDemoOnly.blockedExtensions || []).includes(ext)) return true;
  if ((policy.frontendDemoOnly.blockedFileNames || []).includes(base)) return true;

  for (const seg of policy.frontendDemoOnly.blockedPathSegments || []) {
    const clean = seg.toLowerCase();
    if (lower.startsWith(clean) || lower.includes('/' + clean)) return true;
  }
  return false;
}

const COMMAND_TOOLS = new Set([
  'run_command',
  'bash',
  'execute_command',
  'shell',
  'terminal',
  'run_workflow',
  'exec'
]);

const WRITE_TOOLS = new Set([
  'write_file',
  'write_to_file',
  'write',
  'edit_file',
  'edit',
  'multi_edit',
  'replace_file_content',
  'multi_replace_file_content',
  'replace_in_file',
  'apply_patch',
  'notebookedit'
]);

const DELETE_TOOLS = new Set([
  'delete_file',
  'remove_file',
  'unlink',
  'delete_directory'
]);

const PATH_KEYS = [
  'Path',
  'path',
  'file_path',
  'filePath',
  'AbsolutePath',
  'TargetFile',
  'SearchDirectory',
  'SearchPath',
  'DirectoryPath',
  'Cwd',
  'cwd',
  'ScriptPath',
  'source',
  'destination',
  'from',
  'to',
  'old_path',
  'new_path',
  'dir',
  'directory'
];

function extractPathsFromArgs(args) {
  const results = [];
  if (!args || typeof args !== 'object') return results;

  for (const key of PATH_KEYS) {
    const val = args[key];
    if (typeof val === 'string' && val.trim()) {
      results.push({ key, value: val.trim() });
    }
  }

  // Extract file targets from unified/Codex apply_patch text
  const patchText = args.patch || args.input || args.diff;
  if (typeof patchText === 'string') {
    const patchFileRe = /^\*\*\*\s+(?:Add|Update|Delete)\s+File:\s+(.+)$/gm;
    let m;
    while ((m = patchFileRe.exec(patchText)) !== null) {
      results.push({
        key: 'patch',
        value: m[1].trim(),
        isDelete: m[0].includes('Delete File:')
      });
    }
  }

  return results;
}

function extractWriteContent(args) {
  if (!args || typeof args !== 'object') return '';
  const chunks = [];
  for (const key of ['Content', 'CodeContent', 'content', 'Replacement', 'ReplacementContent', 'new_string', 'patch', 'diff']) {
    if (typeof args[key] === 'string') chunks.push(args[key]);
  }
  if (Array.isArray(args.Edits)) {
    for (const e of args.Edits) {
      if (typeof e?.Replacement === 'string') chunks.push(e.Replacement);
    }
  }
  if (Array.isArray(args.ReplacementChunks)) {
    for (const c of args.ReplacementChunks) {
      if (typeof c?.ReplacementContent === 'string') chunks.push(c.ReplacementContent);
    }
  }
  return chunks.join('\n');
}

function extractCommandString(args) {
  if (!args || typeof args !== 'object') return '';
  for (const key of ['CommandLine', 'command', 'cmd', 'Script', 'script']) {
    if (typeof args[key] === 'string' && args[key].trim()) {
      return args[key].trim();
    }
  }
  return '';
}

function checkCommand(command, repoRoot, policy) {
  if (!command) return { decision: 'allow' };

  // 1. Strict Git and GitHub hard block
  if (policy?.blockGitAndGithub?.enabled) {
    const gitCmdRe = /(?:^|[;&|(`'"\s])(?:git(?:\.exe)?|gh(?:\.exe)?)(?=\s|$|[;&|)'"])/i;
    const gitDirRe = /(?:^|[\s"'=/\\])\.git(?:[/\\]|$|[\s"'&|;])/i;
    if (gitCmdRe.test(command) || gitDirRe.test(command)) {
      return {
        decision: 'deny',
        reason:
          'Blocked by guardrail: AI agents are strictly forbidden from running any Git or GitHub commands or touching .git. Only the user runs Git/GitHub operations.'
      };
    }
  }

  // 2. Strict workspace boundary check on commands
  if (policy?.workspaceJail?.enabled) {
    const parentEscapeRe = /(?:^|[\s"'=;/\\])\.\.(?:[/\\]|$|\s|["';&|])/;
    if (parentEscapeRe.test(command)) {
      return {
        decision: 'deny',
        reason:
          'Blocked by workspace jail: Commands cannot navigate or reference parent paths (..) outside medora-demo.'
      };
    }

    const homeEscapeRe =
      /(?:^|[\s"'=])~(?:[/\\]|$|\s)|\$HOME\b|\$env:(?:USERPROFILE|HOME|APPDATA|LOCALAPPDATA|SYSTEMROOT|WINDIR)\b|%USERPROFILE%|%APPDATA%|%SYSTEMROOT%/i;
    if (homeEscapeRe.test(command)) {
      return {
        decision: 'deny',
        reason:
          'Blocked by workspace jail: Commands cannot access home or system environment paths outside medora-demo.'
      };
    }

    const uncPathRe = /(?:^|[\s"'=])\\\\[A-Za-z0-9._-]+\\/;
    if (uncPathRe.test(command)) {
      return {
        decision: 'deny',
        reason: 'Blocked by workspace jail: Network/UNC paths outside medora-demo are not allowed.'
      };
    }

    const unixExternalRe =
      /(?:^|[\s"'=])\/(?:etc|var|usr|bin|sbin|root|home|Users|System|Library|Windows|tmp)(?:\/|$|\s)/i;
    if (unixExternalRe.test(command)) {
      return {
        decision: 'deny',
        reason: 'Blocked by workspace jail: Absolute system paths outside medora-demo are not allowed.'
      };
    }

    const winDriveRe = /(?:^|[\s"'=;(/])([A-Za-z]:[/\\][^\s"'`;&|<>]*)/g;
    let drvMatch;
    while ((drvMatch = winDriveRe.exec(command)) !== null) {
      const cleaned = drvMatch[1].replace(/[),.;]+$/, '');
      if (!isInsideRepo(cleaned, repoRoot)) {
        return {
          decision: 'deny',
          reason: `Blocked by workspace jail: Path "${cleaned}" is outside medora-demo.`
        };
      }
    }
  }

  // 3. Catastrophic / destructive commands (hard deny)
  const destructiveRules = [
    { name: 'Recursive force delete (rm -rf)', re: /\brm\s+[^\n;|&]*(?:-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r|--force[^\n;|&]*--recursive|--recursive[^\n;|&]*--force)/i },
    { name: 'PowerShell recursive force delete', re: /\b(?:Remove-Item|ri|del|erase)\b[^\n;|&]*(?:-Recurse[^\n;|&]*-Force|-Force[^\n;|&]*-Recurse)/i },
    { name: 'Windows recursive delete (rmdir/rd/del /s)', re: /\b(?:rmdir|rd)\s+[^\n;|&]*\/s\b|\bdel\s+[^\n;|&]*\/s\b/i },
    { name: 'Piped remote script execution', re: /\b(?:curl|wget|irm|iwr|Invoke-RestMethod|Invoke-WebRequest)\b[^\n]*\|\s*(?:sh|bash|zsh|pwsh|powershell|iex|Invoke-Expression)\b/i },
    { name: 'Invoke-Expression (iex)', re: /\b(?:iex|Invoke-Expression)\b/i },
    { name: 'System / registry / disk command', re: /\b(?:format|diskpart|shutdown|Restart-Computer|bcdedit|mkfs|Clear-RecycleBin|takeown|icacls)\b|\breg\s+(?:add|delete)\b|\bdd\s+if=/i }
  ];
  for (const rule of destructiveRules) {
    if (rule.re.test(command)) {
      return {
        decision: 'deny',
        reason: `Blocked by destructive command guardrail: ${rule.name} is forbidden.`
      };
    }
  }

  // 4. Secret / .env access via shell
  if (policy?.protectSecrets?.enabled) {
    const envAccessRe =
      /(?:^|[\s"'=/\\])\.env(?:\.(?!example\b|sample\b|template\b)[A-Za-z0-9._-]+)?(?:$|[\s"'&|;])|\b(?:printenv|Get-ChildItem\s+Env:|ls\s+env:)\b|\.(?:pem|key|p12|pfx)\b/i;
    if (envAccessRe.test(command)) {
      return {
        decision: 'deny',
        reason: 'Blocked by secrets guardrail: Reading or printing .env files, private keys, or environment secrets is forbidden.'
      };
    }
  }

  // 5. No-backend / no-database package installs
  if (policy?.frontendDemoOnly?.enabled) {
    const isPkgInstall = /\b(?:npm|pnpm|yarn|bun)\s+(?:i|install|add)\b|\bnpx\b|\bpip3?\s+install\b/i.test(command);
    if (isPkgInstall) {
      const blockedPkgs = policy.frontendDemoOnly.blockedPackages || [];
      for (const pkg of blockedPkgs) {
        const escaped = pkg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pkgRe = new RegExp(`(?:^|[\\s"'])${escaped}(?:@[^\\s"']+)?(?:$|[\\s"';&|])`, 'i');
        if (pkgRe.test(command)) {
          return {
            decision: 'deny',
            reason: `Blocked by demo-scope guardrail: Backend/DB package "${pkg}" is not allowed in this frontend-only demo.`
          };
        }
      }
    }
  }

  // 6. Guardrail tamper attempt via shell write/delete
  if (policy?.protectGuardrails?.enabled) {
    const isMutating =
      /(?:>>?|\b(?:Set-Content|Out-File|Add-Content|Remove-Item|ri|rm|del|erase|mv|Move-Item|ren|Rename-Item|cp|Copy-Item|sed\s+-i)\b)/i.test(
        command
      );
    if (isMutating) {
      const lowerCmd = command.replace(/\\/g, '/').toLowerCase();
      for (const prot of policy.protectGuardrails.protectedPaths || []) {
        const clean = prot.toLowerCase().replace(/\/$/, '');
        if (lowerCmd.includes(clean)) {
          return {
            decision: 'deny',
            reason: `Blocked by guardrail tamper protection: Shell modification of protected guardrail path "${prot}" is forbidden.`
          };
        }
      }
    }
  }

  // 7. Delete operations require explicit approval
  if (policy?.confirmDeletes?.enabled) {
    const deleteCmdRe = /\b(?:rm|del|erase|rmdir|rd|Remove-Item|ri|unlink)\b|fs\.(?:rm|rmSync|unlink|unlinkSync|rmdir|rmdirSync)\b/i;
    if (deleteCmdRe.test(command)) {
      return {
        decision: 'force_ask',
        reason:
          'Delete confirmation required: Ask the user in Hinglish and get explicit approval before deleting any file or folder.'
      };
    }
  }

  // 8. All shell commands require user approval
  if (policy?.confirmAllCommands?.enabled) {
    return {
      decision: 'force_ask',
      reason:
        'Execution approval required: User permission is required before running any terminal command in medora-demo.'
    };
  }

  return { decision: 'allow' };
}

export function evaluatePreToolUse(normalized, repoRoot = REPO_ROOT, policy = loadPolicy()) {
  const { toolName, toolArgs, cwd } = normalized;
  const lowerTool = (toolName || '').toLowerCase();
  const baseCwd = cwd && isInsideRepo(cwd, repoRoot) ? cwd : repoRoot;

  // Check path arguments on ANY tool
  const pathEntries = extractPathsFromArgs(toolArgs);
  const isWriteTool = WRITE_TOOLS.has(lowerTool);
  const isDeleteTool = DELETE_TOOLS.has(lowerTool);

  for (const entry of pathEntries) {
    const raw = entry.value;

    if (policy?.workspaceJail?.enabled) {
      if (
        raw.startsWith('~') ||
        /\$HOME\b|%USERPROFILE%|\$env:USERPROFILE/i.test(raw) ||
        /^\\\\[^\\]+\\/.test(raw)
      ) {
        return {
          decision: 'deny',
          reason: `Blocked by workspace jail: Path "${raw}" points outside medora-demo.`
        };
      }
    }

    const resolved = path.isAbsolute(raw) ? path.resolve(raw) : path.resolve(baseCwd, raw);

    if (policy?.workspaceJail?.enabled && !isInsideRepo(resolved, repoRoot)) {
      return {
        decision: 'deny',
        reason: `Blocked by workspace jail: Path "${raw}" resolves outside medora-demo.`
      };
    }

    const relPosix = toRelPosix(resolved, repoRoot);

    if (policy?.blockGitAndGithub?.enabled && (relPosix === '.git' || relPosix.startsWith('.git/'))) {
      return {
        decision: 'deny',
        reason: 'Blocked by guardrail: AI agents cannot read or modify .git internals.'
      };
    }

    if (isSecretFilePath(relPosix, policy)) {
      return {
        decision: 'deny',
        reason: `Blocked by secrets guardrail: Access to "${relPosix}" is forbidden.`
      };
    }

    if (isDeleteTool || entry.isDelete) {
      if (isProtectedPath(relPosix, policy)) {
        return {
          decision: 'deny',
          reason: `Blocked by guardrail tamper protection: Deleting "${relPosix}" is forbidden.`
        };
      }
      if (policy?.confirmDeletes?.enabled) {
        return {
          decision: 'force_ask',
          reason: `Delete confirmation required: Get user approval in Hinglish before deleting "${relPosix}".`
        };
      }
    }

    if (isWriteTool) {
      if (isProtectedPath(relPosix, policy)) {
        return {
          decision: 'force_ask',
          reason: `Guardrail protection: Explicit user approval is required before modifying "${relPosix}".`
        };
      }

      if (isForbiddenBackendPath(relPosix, policy)) {
        return {
          decision: 'deny',
          reason: `Blocked by demo-scope guardrail: "${relPosix}" looks like a backend/database file. medora-demo is strictly frontend-only.`
        };
      }

      if (isBlockedStylePath(relPosix, policy)) {
        return {
          decision: 'deny',
          reason: `Blocked by Tailwind-only guardrail: Custom stylesheet "${relPosix}" is not allowed. Use Tailwind CSS + PostCSS utility classes and keep only src/styles/index.css.`
        };
      }
    }
  }

  // Check written content for secrets, backend/DB code, and banned visual classes
  if (isWriteTool) {
    const content = extractWriteContent(toolArgs);
    if (content) {
      if (policy?.tailwindOnly?.enabled) {
        const targetsFrontendSource = pathEntries.some((e) => {
          const resolved = path.isAbsolute(e.value) ? path.resolve(e.value) : path.resolve(baseCwd, e.value);
          const rel = toRelPosix(resolved, repoRoot).toLowerCase();
          return rel.startsWith('src/') || rel === 'index.html';
        });
        if (targetsFrontendSource) {
          const styleViolations = findBannedTailwindPatterns(content, policy);
          if (styleViolations.length) {
            return {
              decision: 'deny',
              reason: `Blocked by design guardrail: ${styleViolations.join('; ')}.`
            };
          }
        }
      }
      if (policy?.protectSecrets?.enabled) {
        const secrets = findSecretMatches(content);
        if (secrets.length) {
          return {
            decision: 'deny',
            reason: `Blocked by secrets guardrail: Hardcoded secret detected (${secrets.join(', ')}).`
          };
        }
      }

      if (policy?.frontendDemoOnly?.enabled) {
        const blockedPkgs = policy.frontendDemoOnly.blockedPackages || [];
        const targetsPackageJson = pathEntries.some((e) =>
          e.value.replace(/\\/g, '/').toLowerCase().endsWith('package.json')
        );
        if (targetsPackageJson) {
          const badPkgs = findForbiddenPackagesInPackageJson(content, blockedPkgs);
          if (badPkgs.length) {
            return {
              decision: 'deny',
              reason: `Blocked by demo-scope guardrail: Backend/DB packages (${badPkgs.join(', ')}) cannot be added to package.json.`
            };
          }
        } else {
          const badImports = findBackendImports(content, blockedPkgs);
          if (badImports.length) {
            return {
              decision: 'deny',
              reason: `Blocked by demo-scope guardrail: Backend/DB import detected (${badImports.join(', ')}). Keep medora-demo frontend-only.`
            };
          }
        }
      }
    }
  }

  // Check command tools
  if (COMMAND_TOOLS.has(lowerTool)) {
    const command = extractCommandString(toolArgs);
    return checkCommand(command, repoRoot, policy);
  }

  return { decision: 'allow' };
}

export function evaluateStop(normalized, repoRoot = REPO_ROOT, policy = loadPolicy()) {
  if (normalized.continuationActive) {
    return { decision: 'allow' };
  }
  if (!policy?.demoQualityCheck?.enabled || !policy?.demoQualityCheck?.checkOnStop) {
    return { decision: 'allow' };
  }

  const { errors, warnings } = scanWorkspaceQuality(repoRoot, policy);
  if (!errors.length && !warnings.length) {
    return { decision: 'allow' };
  }

  const lines = [];
  if (errors.length) {
    lines.push('Guardrail violations found:', ...errors.slice(0, 5).map((e) => `- ${e}`));
  }
  if (warnings.length) {
    lines.push('Demo quality checks to review:', ...warnings.slice(0, 5).map((w) => `- ${w}`));
  }

  return {
    decision: 'continue',
    reason: `${lines.join('\n')}\nFix these issues before finishing, or report them clearly to the user in Hinglish.`
  };
}

export function normalizePayload(agent, event, rawInput) {
  const input = rawInput && typeof rawInput === 'object' ? rawInput : {};
  if (agent === 'antigravity') {
    return {
      agent,
      event: event || input.hookEventName || 'PreToolUse',
      cwd: input.cwd || (Array.isArray(input.workspacePaths) ? input.workspacePaths[0] : REPO_ROOT),
      toolName: input.toolCall?.name || '',
      toolArgs: input.toolCall?.args || {},
      continuationActive: Boolean(input.continuationActive)
    };
  }
  if (agent === 'claude' || agent === 'codex') {
    return {
      agent,
      event: event || input.hook_event_name || 'PreToolUse',
      cwd: input.cwd || REPO_ROOT,
      toolName: input.tool_name || '',
      toolArgs: input.tool_input || {},
      continuationActive: Boolean(input.stop_hook_active)
    };
  }
  if (agent === 'cline') {
    const toolObj = input.preToolUse || input.postToolUse || {};
    return {
      agent,
      event: event || 'PreToolUse',
      cwd: Array.isArray(input.workspaceRoots) ? input.workspaceRoots[0] : REPO_ROOT,
      toolName: toolObj.toolName || '',
      toolArgs: toolObj.parameters || {},
      continuationActive: false
    };
  }
  return {
    agent,
    event: event || 'PreToolUse',
    cwd: input.cwd || REPO_ROOT,
    toolName: input.toolName || input.tool_name || input.toolCall?.name || '',
    toolArgs: input.toolArgs || input.tool_input || input.toolCall?.args || {},
    continuationActive: Boolean(input.continuationActive || input.stop_hook_active)
  };
}

export function formatResponse(agent, event, result) {
  if (event === 'PostToolUse') {
    if (agent === 'cline') return { cancel: false };
    return {};
  }

  if (event === 'Stop') {
    if (agent === 'antigravity') {
      if (result.decision === 'continue') {
        return { decision: 'continue', reason: result.reason };
      }
      return { decision: 'allow' };
    }
    if (agent === 'claude' || agent === 'codex') {
      if (result.decision === 'continue') {
        return { decision: 'block', reason: result.reason };
      }
      return {};
    }
    if (agent === 'cline') {
      return {
        cancel: false,
        contextModification: result.decision === 'continue' ? result.reason : ''
      };
    }
    return result;
  }

  // PreToolUse responses
  if (agent === 'antigravity') {
    if (result.decision === 'allow') return { decision: 'allow' };
    return { decision: result.decision, reason: result.reason };
  }

  if (agent === 'claude' || agent === 'codex') {
    const perm = result.decision === 'force_ask' ? 'ask' : result.decision;
    const out = {
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: perm
      }
    };
    if (result.reason) {
      out.hookSpecificOutput.permissionDecisionReason = result.reason;
    }
    return out;
  }

  if (agent === 'cline') {
    if (result.decision === 'allow') {
      return { cancel: false };
    }
    return {
      cancel: true,
      errorMessage: result.reason || 'Blocked by medora-demo guardrail policy.'
    };
  }

  return result;
}

function parseCliArgs(argv) {
  let agent = 'antigravity';
  let event = 'PreToolUse';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--agent' && argv[i + 1]) agent = argv[++i].toLowerCase();
    else if (argv[i] === '--event' && argv[i + 1]) event = argv[++i];
  }
  return { agent, event };
}

function runCli() {
  const { agent, event } = parseCliArgs(process.argv.slice(2));
  let rawText = '';
  try {
    rawText = fs.readFileSync(0, 'utf8');
  } catch {
    rawText = '';
  }

  let parsed = {};
  if (rawText.trim()) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {};
    }
  }

  const normalized = normalizePayload(agent, event, parsed);
  let result = { decision: 'allow' };
  if (normalized.event === 'PreToolUse') {
    result = evaluatePreToolUse(normalized);
  } else if (normalized.event === 'Stop') {
    result = evaluateStop(normalized);
  }

  const output = formatResponse(agent, normalized.event, result);
  process.stdout.write(JSON.stringify(output) + '\n');
}

const isDirectRun =
  process.argv[1] &&
  normalizeForCompare(process.argv[1]) === normalizeForCompare(__filename);

if (isDirectRun) {
  runCli();
}
