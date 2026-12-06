import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const reason = 'Real .env* files and environment dumps are protected. Use .env.example and typed configuration helpers instead.';

function protectedName(value) {
  return value.replaceAll('\\', '/').split('/').some((part) =>
    part.toLowerCase().startsWith('.env') && part.toLowerCase() !== '.env.example',
  );
}

function protectedPath(value, cwd) {
  if (protectedName(value)) return true;
  if (/[*?[\]]/.test(value)) return false;
  try {
    // Resolve aliases using filesystem metadata, never file contents.
    return protectedName(realpathSync(resolve(cwd, value)));
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }
}

function protectedCommand(command, cwd) {
  const names = command.match(/(?:^|[\s/'"=:(])\.env[^\s/'"\\;|<>)=]*/g) ?? [];
  if (names.some((name) => protectedName(name.trim().replace(/^[/'"=:(]+/, '')))) {
    return true;
  }
  const tokens = command.match(/"[^"]*"|'[^']*'|[^\s;|<>]+/g) ?? [];
  if (tokens.length > 128) throw new Error('Command too complex to inspect');
  if (tokens.some((token) => protectedPath(token.replace(/^['"]|['"]$/g, ''), cwd))) {
    return true;
  }
  return /\bprintenv\b|\bprocess\.env\b|\bos\.environ\b|\bos\.getenv\b|\bdotenv\b/i.test(command) ||
    /(?:^|[;&|])\s*(?:env(?:\s+-[\w-]+)*|set|export)\s*(?:$|[;&|])/m.test(command) ||
    /\b(?:export|declare)\s+-[a-z]*p\b/i.test(command) ||
    /\b(?:Get-ChildItem|Get-Item|Get-Content)\s+(?:-Path\s+)?env:/i.test(command) ||
    /\brg\b[^;\n]*(?:--hidden|--no-ignore|-u\b|-uu\b|-uuu\b)/.test(command) ||
    /\bgrep\b[^;\n]*(?:--recursive|-[a-z]*r)/i.test(command) ||
    /\bfind\b[^;\n]*-(?:exec|execdir|fprint|fprintf)\b/.test(command) ||
    /\b(?:cat|head|tail|less|more|Get-Content)\b[^;\n]*(?:\/|\s|["'])\.[*?[]/i.test(command);
}

function protectedPatch(patch, cwd) {
  return patch.split('\n').some((line) => {
    const match = /^\*\*\* (?:Add|Update|Delete) File: (.+)$|^\*\*\* Move to: (.+)$/.exec(line);
    return match && protectedPath(match[1] ?? match[2], cwd);
  });
}

export function guardEnvAccess(input) {
  try {
    if (!input || typeof input !== 'object') throw new Error('Invalid hook payload');
    const name = input.toolName ?? input.tool_name;
    if (typeof name !== 'string') throw new Error('Missing tool name');
    const cwd = typeof input.cwd === 'string' ? input.cwd : process.cwd();
    let args = input.toolArgs ?? input.tool_input;
    if (typeof args === 'string') {
      if (/apply_patch/i.test(name) && args.startsWith('*** Begin Patch')) {
        return protectedPatch(args, cwd) ? { permissionDecision: 'deny', permissionDecisionReason: reason } : {};
      }
      args = JSON.parse(args);
    }
    if (!args || typeof args !== 'object') throw new Error('Invalid tool arguments');
    let visited = 0;
    function blocked(value, key = '', depth = 0) {
      if (++visited > 1000 || depth > 20) throw new Error('Hook payload too complex');
      if (typeof value === 'string') {
        if (/^(?:path|paths|file|files|filename|file_name|filepath|file_path|filePath|directory|folder|cwd|glob)$/i.test(key)) {
          return protectedPath(value, cwd);
        }
        if (/^(?:command|cmd|bash|powershell|script)$/i.test(key)) {
          return protectedCommand(value, cwd);
        }
        if (/apply_patch/i.test(name) && /^(?:patch|input)$/i.test(key)) {
          return protectedPatch(value, cwd);
        }
        return false;
      }
      if (Array.isArray(value)) return value.some((item) => blocked(item, key, depth + 1));
      if (value && typeof value === 'object') {
        return Object.entries(value).some(([childKey, item]) => blocked(item, childKey, depth + 1));
      }
      return false;
    }
    return blocked(args) ? { permissionDecision: 'deny', permissionDecisionReason: reason } : {};
  } catch {
    return {
      permissionDecision: 'deny',
      permissionDecisionReason: 'Environment guard could not validate this tool request; no input contents were logged.',
    };
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    let input = '';
    for await (const chunk of process.stdin) {
      input += chunk;
      if (input.length > 1024 * 1024) throw new Error('Hook payload too large');
    }
    process.stdout.write(`${JSON.stringify(guardEnvAccess(JSON.parse(input)))}\n`);
  } catch {
    process.stderr.write('Environment guard rejected an invalid hook request.\n');
    process.stdout.write(`${JSON.stringify({
      permissionDecision: 'deny',
      permissionDecisionReason: 'Environment guard received invalid input.',
    })}\n`);
    process.exitCode = 1;
  }
}
