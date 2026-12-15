# SmartUI Agent Plugin

SmartUI visual testing from TestMu AI (formerly LambdaTest) inside your coding agent. One install gives Claude Code or Codex the SmartUI MCP server and the SmartUI skills.

## Install

Claude Code:

```
/plugin marketplace add LambdaTest/smartui-plugin
/plugin install smartui@testmu-smartui
```

Codex:

```
codex plugin marketplace add LambdaTest/smartui-plugin
codex plugin add smartui@testmu-smartui
```

Log in once in your own terminal. The CLI asks for your access key there (it is not shown) and stores it in `~/.testmuai/smartui/credentials.json`, readable by you only. The CLI and the MCP server both read it, whichever way the agent was started.

```
npx @lambdatest/smartui-cli login
```

`LT_USERNAME` and `LT_ACCESS_KEY` in your environment still work and take priority. The plugin never asks for your key in chat and never writes it to a file.

## DOM snapshots

The plugin sends web pages to SmartUI as DOM with `smartuiSnapshot` run through `smartui exec`, so SmartUI renders them itself and DOM features such as RCA work. It does not use `smartui capture` or `smartui upload` for web pages, which send images. For a plain list of URLs, the `setup` skill adds `skills/setup/assets/snapshot-urls.mjs`, a small Playwright script that snapshots each URL.

## What it includes

| Part | What it does |
| --- | --- |
| MCP server `@lambdatest/smartui-mcp` 0.2.0 | Lists projects and builds, groups changes, shows change evidence, proposes ignore regions. Account changes ask you first. |
| Skill `smartui-skill` | Sets up SmartUI in Playwright, Selenium, Cypress, Puppeteer, WebdriverIO or a plain list of URLs. |
| Skill `setup` (`/smartui:setup` in Claude Code) | Checks credentials, detects your framework and walks through setup. |
| Skill `capture` (`/smartui:capture` in Claude Code) | Snapshots a list of URLs, localhost included, as DOM with no test code. The first run installs the SmartUI CLI and its Chromium into `~/.cache/testmu-smartui/capture`. |
| Skill `check` (`/smartui:check` in Claude Code) | Reviews the latest build and lists unexpected changes first. |

## How the MCP server runs

The server version is pinned in `server/package.json` and `server/package-lock.json`. On first start, `server/start.cjs` runs `npm ci` once into `~/.cache/testmu-smartui/server-<version>`, which installs the image library for your platform, then starts the server from there. Later starts use that copy and need no download. Claude Code and Codex share it.

To update the server, change the version in `server/package.json`, run `npm install --package-lock-only` in `server/`, and raise the plugin version.

## Requirements

- Node.js 22 or later, with npm, on `PATH`. The launcher stops with a one-line fix on older Node or without npm. `@lambdatest/smartui-mcp` recommends Node `^22.23.4`, `^24.22.1` or `>=26.12.1` for security fixes.
- Network access to the npm registry on first start.
- A TestMu AI account.

## Skill source

`skills/smartui-skill` is copied from [LambdaTest/agent-skills](https://github.com/LambdaTest/agent-skills). The commit is in `skills/skill-source.txt`.
