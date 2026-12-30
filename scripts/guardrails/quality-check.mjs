import fs from 'node:fs';
import path from 'node:path';

export const SECRET_PATTERNS = [
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'GitHub Token', regex: /\b(?:ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{20,})\b/ },
  { name: 'OpenAI / Secret API Key', regex: /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/ },
  { name: 'Google API Key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |)PRIVATE KEY-----/ },
  { name: 'Database Connection String', regex: /\b(?:postgres(?:ql)?|mongodb(?:\+srv)?|mysql|redis):\/\/[^\s"'`]+/i }
];

const SKIP_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'build',
  '.next',
  '.vite',
  '.cache',
  '.agents',
  '.claude',
  '.codex',
  '.clinerules',
  '.githooks',
  'scripts',
  'docs'
]);

const FRONTEND_EXTS = new Set(['.js', '.jsx', '.ts', '.tsx', '.html', '.vue', '.svelte']);

export function isBlockedStylePath(relPosix, policy) {
  if (!policy?.tailwindOnly?.enabled) return false;
  const lower = relPosix.replace(/\\/g, '/').toLowerCase();
  if (lower.startsWith('docs/') || lower.startsWith('node_modules/') || lower.startsWith('dist/')) {
    return false;
  }
  const ext = path.posix.extname(lower);
  const blockedExts = (policy.tailwindOnly.blockedStyleExtensions || []).map((e) => e.toLowerCase());
  if (!blockedExts.includes(ext)) return false;

  const allowed = (policy.tailwindOnly.allowedCssFiles || []).map((f) =>
    f.replace(/\\/g, '/').toLowerCase()
  );
  return !allowed.includes(lower);
}

export function findBannedTailwindPatterns(text, policy) {
  if (!policy?.tailwindOnly?.enabled || !text || typeof text !== 'string') return [];
  const hits = [];
  if (policy.tailwindOnly.blockBackdropBlur && /\bbackdrop-blur(?:-[a-z0-9[\]]+)?\b|backdrop-filter\s*:\s*blur/i.test(text)) {
    hits.push('Glassmorphism (backdrop-blur) is forbidden by DESIGN.md');
  }
  if (
    policy.tailwindOnly.blockPurpleGradients &&
    /\b(?:from|via|to|bg)-(?:purple|violet|indigo)-\d{2,3}\b/i.test(text)
  ) {
    hits.push('Purple/violet/indigo gradients or surfaces are forbidden by DESIGN.md');
  }
  return hits;
}

export function findSecretMatches(text) {
  if (!text || typeof text !== 'string') return [];
  const hits = [];
  for (const rule of SECRET_PATTERNS) {
    if (rule.regex.test(text)) {
      hits.push(rule.name);
    }
  }
  return hits;
}

export function findForbiddenPackagesInPackageJson(text, blockedPackages = []) {
  if (!text || !blockedPackages.length) return [];
  try {
    const parsed = JSON.parse(text);
    const sections = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
    const found = new Set();
    for (const sec of sections) {
      const deps = parsed?.[sec];
      if (!deps || typeof deps !== 'object') continue;
      for (const pkg of Object.keys(deps)) {
        if (blockedPackages.includes(pkg.toLowerCase())) {
          found.add(pkg);
        }
      }
    }
    return [...found];
  } catch {
    return [];
  }
}

export function findBackendImports(text, blockedPackages = []) {
  if (!text || !blockedPackages.length) return [];
  const found = new Set();
  const escaped = blockedPackages.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const importRegex = new RegExp(
    `(?:from\\s+['"](?:${escaped.join('|')})(?:/[^'"]*)?['"]|require\\s*\\(\\s*['"](?:${escaped.join('|')})(?:/[^'"]*)?['"]\\s*\\))`,
    'g'
  );
  let match;
  while ((match = importRegex.exec(text)) !== null) {
    found.add(match[0]);
  }
  return [...found];
}

export function findDemoQualityIssues(text) {
  if (!text || typeof text !== 'string') return [];
  const issues = [];
  if (/\bon(?:Click|Submit|Change)\s*=\s*\{\s*\(\s*\)\s*=>\s*\{\s*\}\s*\}/.test(text)) {
    issues.push('Empty React event handler (dead button/input)');
  }
  if (/\bonclick\s*=\s*["']\s*["']/i.test(text)) {
    issues.push('Empty HTML onclick handler');
  }
  if (/\bhref\s*=\s*["'](?:#|javascript:void\(0\))["']/i.test(text)) {
    issues.push('Placeholder link (href="#" or javascript:void(0))');
  }
  if (/\/\/\s*(?:TODO|FIXME)\b|<!--\s*(?:TODO|FIXME)\b/.test(text)) {
    issues.push('Unfinished TODO/FIXME marker');
  }
  return issues;
}

function walkFiles(dir, repoRoot, out) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walkFiles(path.join(dir, entry.name), repoRoot, out);
    } else if (entry.isFile()) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(repoRoot, fullPath).replace(/\\/g, '/');
      out.push({ fullPath, relPath, name: entry.name });
    }
  }
}

export function scanWorkspaceQuality(repoRoot, policy) {
  const files = [];
  walkFiles(repoRoot, repoRoot, files);

  const errors = [];
  const warnings = [];
  const blockedPkgs = policy?.frontendDemoOnly?.blockedPackages || [];
  const blockedExts = policy?.frontendDemoOnly?.blockedExtensions || [];
  const blockedSecretFiles = (policy?.protectSecrets?.blockedFileNames || []).map((f) => f.toLowerCase());
  const allowedSecretFiles = (policy?.protectSecrets?.allowedFileNames || []).map((f) => f.toLowerCase());
  const blockedSecretExts = (policy?.protectSecrets?.blockedExtensions || []).map((e) => e.toLowerCase());

  for (const file of files) {
    const lowerName = file.name.toLowerCase();
    const ext = path.extname(lowerName);

    if (
      policy?.protectSecrets?.enabled &&
      !allowedSecretFiles.includes(lowerName) &&
      (blockedSecretFiles.includes(lowerName) ||
        lowerName.startsWith('.env.') ||
        blockedSecretExts.includes(ext))
    ) {
      errors.push(`${file.relPath}: Blocked secret or environment file`);
      continue;
    }

    if (policy?.frontendDemoOnly?.enabled && blockedExts.includes(ext)) {
      errors.push(`${file.relPath}: Blocked database/SQL file in frontend-only demo`);
      continue;
    }

    if (isBlockedStylePath(file.relPath, policy)) {
      errors.push(`${file.relPath}: Custom stylesheet blocked (use Tailwind CSS + PostCSS and only src/styles/index.css)`);
      continue;
    }

    let content = '';
    try {
      const stat = fs.statSync(file.fullPath);
      if (stat.size > 512 * 1024) continue;
      content = fs.readFileSync(file.fullPath, 'utf8');
    } catch {
      continue;
    }

    if (policy?.protectSecrets?.enabled) {
      const secrets = findSecretMatches(content);
      for (const secret of secrets) {
        errors.push(`${file.relPath}: Potential secret detected (${secret})`);
      }
    }

    if (policy?.frontendDemoOnly?.enabled) {
      if (lowerName === 'package.json') {
        const badPkgs = findForbiddenPackagesInPackageJson(content, blockedPkgs);
        if (badPkgs.length) {
          errors.push(`${file.relPath}: Forbidden backend/DB packages (${badPkgs.join(', ')})`);
        }
      } else if (FRONTEND_EXTS.has(ext)) {
        const badImports = findBackendImports(content, blockedPkgs);
        if (badImports.length) {
          errors.push(`${file.relPath}: Forbidden backend/DB import (${badImports.join(', ')})`);
        }
      }
    }

    if (policy?.tailwindOnly?.enabled && (file.relPath.startsWith('src/') || file.relPath === 'index.html')) {
      const styleViolations = findBannedTailwindPatterns(content, policy);
      for (const violation of styleViolations) {
        errors.push(`${file.relPath}: ${violation}`);
      }
    }

    if (policy?.demoQualityCheck?.enabled && FRONTEND_EXTS.has(ext)) {
      const qIssues = findDemoQualityIssues(content);
      for (const issue of qIssues) {
        warnings.push(`${file.relPath}: ${issue}`);
      }
    }
  }

  return { errors, warnings };
}
