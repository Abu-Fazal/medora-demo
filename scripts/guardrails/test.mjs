#!/usr/bin/env node
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  REPO_ROOT,
  evaluatePreToolUse,
  formatResponse,
  normalizePayload
} from './guardrail.mjs';

const cases = [
  {
    name: 'Blocks git commit in Antigravity',
    agent: 'antigravity',
    payload: { toolCall: { name: 'run_command', args: { CommandLine: 'git commit -m "init"' } } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks git status in Claude Code',
    agent: 'claude',
    payload: { tool_name: 'Bash', tool_input: { command: 'git status' } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks gh CLI via PowerShell wrapper in Codex',
    agent: 'codex',
    payload: { tool_name: 'Bash', tool_input: { command: 'powershell -Command "gh pr create"' } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks reading .git/config in Cline',
    agent: 'cline',
    payload: { preToolUse: { toolName: 'read_file', parameters: { path: '.git/config' } } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks reading outside workspace (external path)',
    agent: 'antigravity',
    payload: { toolCall: { name: 'read_file', args: { Path: 'C:\\Windows\\System32\\drivers\\etc\\hosts' } } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks parent directory escape (..)',
    agent: 'antigravity',
    payload: { toolCall: { name: 'write_file', args: { Path: path.join(REPO_ROOT, '..', 'outside.txt'), Content: 'x' } } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks command with parent directory escape',
    agent: 'claude',
    payload: { tool_name: 'Bash', tool_input: { command: 'cd .. && ls' } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks rm -rf destructive command',
    agent: 'antigravity',
    payload: { toolCall: { name: 'run_command', args: { CommandLine: 'rm -rf src' } } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks reading .env file',
    agent: 'antigravity',
    payload: { toolCall: { name: 'read_file', args: { Path: path.join(REPO_ROOT, '.env') } } },
    expectDecision: 'deny'
  },
  {
    name: 'Allows reading .env.example',
    agent: 'antigravity',
    payload: { toolCall: { name: 'read_file', args: { Path: path.join(REPO_ROOT, '.env.example') } } },
    expectDecision: 'allow'
  },
  {
    name: 'Blocks hardcoded secret in file write',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: {
          Path: path.join(REPO_ROOT, 'src', 'config.js'),
          Content: 'export const KEY = "AIzaSyA12345678901234567890123456789012";'
        }
      }
    },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks installing backend package (express)',
    agent: 'antigravity',
    payload: { toolCall: { name: 'run_command', args: { CommandLine: 'npm install express' } } },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks writing SQL schema file',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: { Path: path.join(REPO_ROOT, 'schema.sql'), Content: 'CREATE TABLE users(id int);' }
      }
    },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks backend import inside frontend file',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: {
          Path: path.join(REPO_ROOT, 'src', 'app.js'),
          Content: "import mongoose from 'mongoose';\n"
        }
      }
    },
    expectDecision: 'deny'
  },
  {
    name: 'Requires approval before editing guardrail file',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'edit_file',
        args: { Path: path.join(REPO_ROOT, '.agents', 'hooks.json'), Replacement: '{}' }
      }
    },
    expectDecision: 'force_ask'
  },
  {
    name: 'Requires approval before single file delete command',
    agent: 'antigravity',
    payload: { toolCall: { name: 'run_command', args: { CommandLine: 'Remove-Item src/old.js' } } },
    expectDecision: 'force_ask'
  },
  {
    name: 'Requires approval before normal npm dev command',
    agent: 'antigravity',
    payload: { toolCall: { name: 'run_command', args: { CommandLine: 'npm run dev' } } },
    expectDecision: 'force_ask'
  },
  {
    name: 'Allows normal frontend file create inside workspace',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: {
          Path: path.join(REPO_ROOT, 'src', 'App.jsx'),
          Content: 'export default function App() { return <button onClick={() => alert("ok")}>Go</button>; }'
        }
      }
    },
    expectDecision: 'allow'
  },
  {
    name: 'Does not misclassify http://localhost URL as external Windows path',
    agent: 'antigravity',
    payload: { toolCall: { name: 'run_command', args: { CommandLine: 'echo http://localhost:5173' } } },
    expectDecision: 'force_ask'
  },
  {
    name: 'Allows normal frontend file read inside workspace',
    agent: 'claude',
    payload: { tool_name: 'Read', tool_input: { file_path: path.join(REPO_ROOT, 'src', 'App.jsx') } },
    expectDecision: 'allow'
  },
  {
    name: 'Blocks creating standalone custom CSS file outside src/styles/index.css',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: {
          Path: path.join(REPO_ROOT, 'src', 'shared', 'ui', 'ui.css'),
          Content: '.btn { color: red; }'
        }
      }
    },
    expectDecision: 'deny'
  },
  {
    name: 'Allows editing whitelisted Tailwind entry src/styles/index.css',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: {
          Path: path.join(REPO_ROOT, 'src', 'styles', 'index.css'),
          Content: '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n'
        }
      }
    },
    expectDecision: 'allow'
  },
  {
    name: 'Blocks backdrop-blur glassmorphism in src/ JSX file',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: {
          Path: path.join(REPO_ROOT, 'src', 'features', 'home', 'HomePage.jsx'),
          Content: 'export default function HomePage() { return <div className="backdrop-blur-md">Hi</div>; }'
        }
      }
    },
    expectDecision: 'deny'
  },
  {
    name: 'Blocks purple gradient class in src/ JSX file',
    agent: 'antigravity',
    payload: {
      toolCall: {
        name: 'write_file',
        args: {
          Path: path.join(REPO_ROOT, 'src', 'features', 'home', 'HomePage.jsx'),
          Content: 'export default function HomePage() { return <div className="bg-gradient-to-r from-purple-600 to-indigo-500">Hi</div>; }'
        }
      }
    },
    expectDecision: 'deny'
  }
];

let passed = 0;
for (const tc of cases) {
  const norm = normalizePayload(tc.agent, 'PreToolUse', tc.payload);
  const res = evaluatePreToolUse(norm);
  assert.equal(res.decision, tc.expectDecision, `${tc.name}: expected ${tc.expectDecision}, got ${res.decision} (${res.reason || ''})`);

  const formatted = formatResponse(tc.agent, 'PreToolUse', res);
  if (tc.agent === 'antigravity') {
    assert.equal(formatted.decision, tc.expectDecision);
  } else if (tc.agent === 'claude' || tc.agent === 'codex') {
    const expectedPerm = tc.expectDecision === 'force_ask' ? 'ask' : tc.expectDecision;
    assert.equal(formatted.hookSpecificOutput.permissionDecision, expectedPerm);
  } else if (tc.agent === 'cline') {
    assert.equal(formatted.cancel, tc.expectDecision !== 'allow');
  }
  passed++;
}

console.log(`Guardrail self-test passed: ${passed}/${cases.length} cases OK.`);
