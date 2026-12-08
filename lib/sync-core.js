'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');

const RULE_FILES = [
  'AGENTS.md',
  '.agents/AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.cursorrules',
  '.github/copilot-instructions.md',
  '.clinerules'
];

function inspectProjectRules(rootDir) {
  const root = path.resolve(rootDir || process.cwd());
  const present = [];
  for (const rel of RULE_FILES) {
    const full = path.join(root, rel);
    if (fs.existsSync(full)) {
      const st = fs.statSync(full);
      present.push({ file: rel, bytes: st.size, mtime: st.mtime.toISOString() });
    }
  }
  return { root, present, supportedTargets: RULE_FILES };
}

function syncProjectRules(rootDir, sourceRel, targetRels) {
  const root = path.resolve(rootDir || process.cwd());
  const srcFull = path.join(root, sourceRel);
  if (!fs.existsSync(srcFull)) throw new Error('Source rules file not found: ' + sourceRel);
  const content = fs.readFileSync(srcFull, 'utf8');
  const targets = (targetRels && targetRels.length ? targetRels : RULE_FILES).filter(r => r !== sourceRel);
  const synced = [];
  for (const rel of targets) {
    if (!RULE_FILES.includes(rel)) continue;
    const dstFull = path.join(root, rel);
    fs.mkdirSync(path.dirname(dstFull), { recursive: true });
    if (fs.existsSync(dstFull)) {
      fs.copyFileSync(dstFull, dstFull + '.bak');
    }
    fs.writeFileSync(dstFull, content, 'utf8');
    synced.push(rel);
  }
  return { root, source: sourceRel, synced };
}

function detectInstalledIdes() {
  const home = os.homedir();
  const appData = process.env.APPDATA || (process.platform === 'darwin' ? path.join(home, 'Library', 'Application Support') : path.join(home, '.config'));
  const candidates = ['Code', 'Cursor', 'Grok Build', 'Antigravity', 'Windsurf', 'Trae', 'Kiro', 'VSCodium'];
  const found = [];
  for (const name of candidates) {
    const userDir = path.join(appData, name, 'User');
    if (fs.existsSync(userDir)) {
      found.push({
        ide: name,
        hasSettings: fs.existsSync(path.join(userDir, 'settings.json')),
        hasKeybindings: fs.existsSync(path.join(userDir, 'keybindings.json'))
      });
    }
  }
  return { platform: process.platform, detected: found };
}

module.exports = { inspectProjectRules, syncProjectRules, detectInstalledIdes };
