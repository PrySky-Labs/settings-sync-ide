#!/usr/bin/env node
'use strict';
const core = require('../lib/sync-core');
const SERVER_INFO = { name: 'settings-sync-ide', version: '1.1.11' };
const TOOLS = [
  {
    name: 'ide_sync_inspect_rules',
    description: 'Check which AI agent instruction files (CLAUDE.md, AGENTS.md, .agents/AGENTS.md, GEMINI.md, .cursorrules, Copilot, Cline) exist in a project.',
    inputSchema: { type: 'object', properties: { directory: { type: 'string' } }, additionalProperties: false }
  },
  {
    name: 'ide_sync_copy_rules',
    description: 'Synchronize one primary AI rules file to selected target agent files with automatic .bak backups before overwriting.',
    inputSchema: {
      type: 'object',
      properties: {
        directory: { type: 'string' },
        sourceFile: { type: 'string', description: 'Primary rules file (e.g. "AGENTS.md" or "CLAUDE.md").' },
        targetFiles: { type: 'array', items: { type: 'string' }, description: 'Target rule files to update.' }
      },
      required: ['sourceFile', 'targetFiles'],
      additionalProperties: false
    }
  },
  {
    name: 'ide_sync_detect_ides',
    description: 'Detect installed IDE profiles on this computer (VS Code, Cursor, Antigravity, Windsurf, Trae, Kiro, VSCodium).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  }
];
async function callTool(name, args) {
  if (name === 'ide_sync_inspect_rules') {
    const r = core.inspectProjectRules(args.directory || process.cwd());
    return '=== AI Agent Rules in ' + r.root + ' ===\nPresent (' + r.present.length + '): ' + (r.present.map(p => p.file + ' (' + p.bytes + 'B)').join(', ') || 'none');
  }
  if (name === 'ide_sync_copy_rules') {
    const r = core.syncProjectRules(args.directory || process.cwd(), args.sourceFile, args.targetFiles);
    return 'Synced ' + r.source + ' -> ' + r.synced.join(', ') + ' (automatic .bak backups saved).';
  }
  if (name === 'ide_sync_detect_ides') {
    const r = core.detectInstalledIdes();
    return 'Detected IDEs (' + r.detected.length + '): ' + r.detected.map(d => d.ide).join(', ');
  }
  throw new Error('Unknown tool: ' + name);
}


let rawBuf = Buffer.alloc(0);
let useContentLength = null;

function sendFrame(obj) {
  const json = JSON.stringify(obj);
  if (useContentLength) {
    const byteLen = Buffer.byteLength(json, 'utf8');
    process.stdout.write('Content-Length: ' + byteLen + '\r\n\r\n' + json);
  } else {
    process.stdout.write(json + '\n');
  }
}

async function handleRpc(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;
  if (method === 'notifications/initialized' || id === undefined) return;
  try {
    if (method === 'initialize') {
      return sendFrame({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: (params && params.protocolVersion) || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO
        }
      });
    }
    if (method === 'ping') return sendFrame({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return sendFrame({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (method === 'tools/call') {
      const tName = params && params.name;
      const tArgs = (params && params.arguments) || {};
      const outText = await callTool(tName, tArgs);
      return sendFrame({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: String(outText) }] }
      });
    }
    sendFrame({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found: ' + method } });
  } catch (err) {
    sendFrame({
      jsonrpc: '2.0',
      id,
      result: { content: [{ type: 'text', text: 'Error: ' + (err && err.message ? err.message : String(err)) }], isError: true }
    });
  }
}

process.stdin.on('data', (chunk) => {
  rawBuf = Buffer.concat([rawBuf, chunk]);
  while (rawBuf.length > 0) {
    const headStr = rawBuf.slice(0, Math.min(rawBuf.length, 128)).toString('utf8');
    if (/^Content-Length:/i.test(headStr)) {
      if (useContentLength === null) useContentLength = true;
      const sep = rawBuf.indexOf('\r\n\r\n');
      if (sep < 0) break;
      const m = rawBuf.slice(0, sep).toString('utf8').match(/Content-Length:\s*(\d+)/i);
      if (!m) { rawBuf = Buffer.alloc(0); break; }
      const len = parseInt(m[1], 10);
      if (rawBuf.length < sep + 4 + len) break;
      const body = rawBuf.slice(sep + 4, sep + 4 + len).toString('utf8');
      rawBuf = rawBuf.slice(sep + 4 + len);
      try { handleRpc(JSON.parse(body)); } catch {}
    } else {
      if (useContentLength === null) useContentLength = false;
      const nl = rawBuf.indexOf('\n');
      if (nl < 0) break;
      const line = rawBuf.slice(0, nl).toString('utf8').trim();
      rawBuf = rawBuf.slice(nl + 1);
      if (line) { try { handleRpc(JSON.parse(line)); } catch {} }
    }
  }
});
