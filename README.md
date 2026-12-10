**IDE & AI Rules Sync** — zero-dependency local AI agent instruction synchronizer (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.cursorrules`, `Copilot`, `Cline`) and cross-IDE profile detector by **[PrySky Labs](https://prysky.com)**.

![IDE Settings Sync Demo](https://raw.githubusercontent.com/alter7/alter7/main/ide-settings-sync-demo.gif)

*[Full product overview & documentation at **prysky.com/extensions/ide-settings-sync/**](https://prysky.com/extensions/ide-settings-sync/)*

---

## ⚡ Quick Install (Agent CLI & MCP)

### 1. Google Antigravity 2.0 (`agy`)
```bash
agy plugin install https://github.com/PrySky-Labs/settings-sync-ide
```

### 2. Claude Code (`/plugin`)
```text
/plugin install PrySky-Labs/settings-sync-ide
```
*(For Claude Code versions older than `v2.1.337`: first run `/plugin marketplace add PrySky-Labs/settings-sync-ide`, then `/plugin install settings-sync-ide@prysky-labs`.)*

### 3. GitHub Copilot CLI
```bash
copilot plugin marketplace add PrySky-Labs/settings-sync-ide
```
*(Then install `IDE & AI Rules Sync` via `/plugin install` inside `copilot`.)*

### 4. Google Gemini CLI
```bash
gemini extensions install https://github.com/PrySky-Labs/settings-sync-ide
```

### 5. Cursor / Grok Build / Any MCP Client (`mcp.json`)
```json
{
  "mcpServers": {
    "settings-sync-ide": {
      "command": "npx",
      "args": ["-y", "github:PrySky-Labs/settings-sync-ide", "mcp"]
    }
  }
}
```

---

## Features
- **Cross-Agent Rules Sync (`ide_sync_copy_rules`):** Keeps project rules aligned across Claude Code, Antigravity, Gemini CLI, Cursor / Grok Build, Codex, and GitHub Copilot with automatic `.bak` backups.
- **Local IDE Discovery (`ide_sync_detect_ides`):** Detects installed profiles across VS Code, Cursor, Grok Build, Antigravity, Windsurf, Trae, Kiro, and VSCodium.
- **Full Guides & Overview:** Step-by-step documentation at **[prysky.com/extensions/ide-settings-sync/](https://prysky.com/extensions/ide-settings-sync/)**.
