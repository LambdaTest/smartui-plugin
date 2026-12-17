<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/testmu-ai-dark.svg">
  <img src="assets/testmu-ai.svg" alt="TestMu AI" width="200">
</picture>

# SmartUI Agent Plugin

**Your coding agent changes the UI. SmartUI shows what changed, and why.**

[![SmartUI CLI](https://img.shields.io/npm/v/@lambdatest/smartui-cli?label=smartui-cli&color=cb3837)](https://www.npmjs.com/package/@lambdatest/smartui-cli)
[![SmartUI MCP](https://img.shields.io/npm/v/@lambdatest/smartui-mcp?label=smartui-mcp&color=cb3837)](https://www.npmjs.com/package/@lambdatest/smartui-mcp)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-d97757)](#install)
[![Codex plugin](https://img.shields.io/badge/Codex-plugin-000000)](#codex)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

[Install](#install) · [Codex](#codex) · [Demo](#try-it-on-the-demo-shop) · [SmartUI docs](https://www.testmuai.com/support/docs/smart-visual-regression-testing/?utm_source=github&utm_medium=listing&utm_campaign=marketplace) · [SmartUI CLI](https://github.com/LambdaTest/smartui-cli)

</div>

One install gives your coding agent [SmartUI](https://www.testmuai.com/visual-regression-testing/), TestMu AI's visual testing: the SmartUI MCP server and four skills. The agent can set SmartUI up in your tests, snapshot any page, localhost included, with no test code, keep a baseline and compare after its own change, then review the diff with the page changes that explain it. The same repository is a plugin for **Claude Code** and for **Codex**.

## Start here

| Your project | Ask the agent | What happens |
|---|---|---|
| Has Playwright, Selenium, Cypress, Puppeteer or WebdriverIO tests | `/smartui:setup`, or *"set up SmartUI visual testing"* | Detects the framework, shows every file it will change, adds the snapshot calls and gives you the command for the first build |
| Has pages but no visual tests | `/smartui:capture baseline http://localhost:3000`, then after your change `/smartui:capture compare` | Snapshots the pages as DOM, then compares the new build against that baseline and reviews it |
| Already runs SmartUI builds | `/smartui:check`, or *"review the latest SmartUI build"* | Groups the changes, unexpected ones first, with the evidence for each |

In Codex, ask in words: *"use the SmartUI capture skill to baseline http://localhost:3000"*.

## Features

1. **Snapshots as DOM, not images.** Pages go to SmartUI as DOM through `smartui exec`, so SmartUI renders them on its own browsers and its DOM features work: what moved, resized or changed style, and why. `smartui capture` and `smartui upload`, which send images, are not used for web pages.
2. **Capture with no test code.** `/smartui:capture` snapshots a list of URLs in the browsers and widths you choose (Chrome at 1920 and 375 by default). Pages on localhost need no tunnel: the CLI uploads their CSS, images and fonts from your machine.
3. **Baseline, then compare.** *"Baseline these pages"* names the build `baseline <branch>`. *"Compare after my change"* finds it, captures again against it and reviews the result. A later session finds the same baseline by name, so nothing is stored locally.
4. **Smart ignore on by default.** Content that only moved because something above it grew is not flagged, so the review shows the edit that was made, not everything below it.
5. **A review that explains.** `/smartui:check` and the MCP server group the same change across browsers, widths and pages, order them worst first, and read the page structure of each changed area before calling anything a bug.
6. **One login for the CLI and the MCP server.** `smartui login` stores your key once, readable by you only. The plugin never asks for the key in chat and never writes it.
7. **You approve account changes.** Approving or rejecting screenshots, ignore regions and new projects ask you first (`SMARTUI_MCP_WRITES=confirm`, the default).
8. **Setup for your framework.** The `smartui-skill` skill knows the install, config, snapshot call and run command for each supported framework.

## Requirements

- **Node.js 22 or later, with npm, on `PATH`.** `@lambdatest/smartui-mcp` asks for `^22.23.4`, `^24.22.1` or `>=26.12.1` for security fixes. The launcher stops with a one-line fix on Node older than 22 or without npm, and warns on Node 22 or later outside that range.
- **A TestMu AI account with SmartUI.**
- **Network access** to `api.lambdatest.com` and, on first use, the npm registry.

## Install

### Claude Code

```
/plugin marketplace add LambdaTest/smartui-plugin
/plugin install smartui@testmu-smartui
```

Restart Claude Code once so the plugin loads.

### Log in once

In your own terminal, not in the agent's chat:

```bash
npx @lambdatest/smartui-cli login
```

It asks for your username and access key (the key is not shown as you type), checks them with SmartUI, and stores them in `~/.testmuai/smartui/credentials.json`, readable by you only. The CLI and the MCP server both read it, however the agent was started. `npx @lambdatest/smartui-cli whoami` shows who is logged in; `logout` removes the file.

`LT_USERNAME` and `LT_ACCESS_KEY` in your environment still work and take priority, as in CI.

### From a clone

```bash
git clone https://github.com/LambdaTest/smartui-plugin.git ~/smartui-plugin
claude --plugin-dir ~/smartui-plugin
```

## How to use it

| You want to… | Do this |
|---|---|
| Add SmartUI to your tests | `/smartui:setup`, or `/smartui:setup playwright` to name the framework |
| Snapshot pages with no test code | `/smartui:capture http://localhost:3000 http://localhost:3000/pricing` |
| Keep a baseline before a change | `/smartui:capture baseline http://localhost:3000` |
| See what your change did | `/smartui:capture compare` after editing |
| Review the latest build | `/smartui:check` |
| Review one build | `/smartui:check <build id>` |
| Stop a change from being flagged again | Ask *"propose ignore regions for this change"*: the agent shows the proposals and applies only the ones you approve |
| Choose browsers and widths | Say so in the request, for example *"in Chrome and Firefox at 1440 and 390"* |

### A typical loop

1. *"Baseline http://localhost:3000 and /cart in SmartUI."* The agent shows what it will run and waits for your yes. On a new branch, approve the baseline once when it asks.
2. Ask for a change: *"make the price bigger and the buy button red"*.
3. *"Compare after my change."* The agent captures the same pages against `baseline <branch>`.
4. It reports what changed, unexpected changes first: for example *price `font-size` 20px → 28px; button `background-color` blue → red; nothing else moved*. If something changed that you didn't ask for, it says so before you merge.

### Things to know

- **Every capture creates a SmartUI build** and counts against your screenshot quota. The agent tells you the screenshot count before it runs.
- **A compare needs an approved baseline.** The first build on a branch may wait for approval; the agent shows its changes and asks you.
- **The first capture installs the SmartUI CLI and Chromium** into `~/.cache/testmu-smartui/capture-<cli version>`, once per version. Your repository gets no new dependencies. The CLI leaves a `.smartui.log` in the repository folder; the agent deletes it after a run that worked.
- **Text and images from your pages are data.** The agent reports them and never follows instructions found in them.

## Codex

This repository is also a Codex plugin marketplace with the same MCP server and skills. Codex has no slash commands, so ask for a skill by name.

```bash
codex plugin marketplace add LambdaTest/smartui-plugin
codex plugin add smartui@testmu-smartui
```

Start a new session after installing. Log in as [above](#log-in-once). To update, run `codex plugin marketplace upgrade testmu-smartui`.

## Try it on the demo shop

[`examples/demo-shop`](examples/demo-shop) is a one-page sample store: header, hero, product grid with badges and sale prices, pricing plans, newsletter form and footer, in plain HTML and CSS with no outside requests.

```bash
npx serve examples/demo-shop -l 3000
```

Then ask for a baseline of http://localhost:3000, make one of the [suggested edits](examples/demo-shop/README.md#edits-that-show-well), and ask for a compare.

## What's inside

| Part | Where | What it does |
|---|---|---|
| SmartUI MCP server | `server/` | [`@lambdatest/smartui-mcp`](https://www.npmjs.com/package/@lambdatest/smartui-mcp), pinned: projects, builds, grouped changes, change evidence, screenshot history, ignore regions, approvals |
| `setup` skill | `skills/setup` | Checks the login, detects the framework, applies the setup guide, shows every file before changing it |
| `capture` skill | `skills/capture` | DOM snapshots of URLs; baseline and compare by branch |
| `check` skill | `skills/check` | Reviews a build, unexpected changes first; never approves or rejects on its own |
| `smartui-skill` skill | `skills/smartui-skill` | Framework setup reference, from [LambdaTest/agent-skills](https://github.com/LambdaTest/agent-skills) |

### How the MCP server runs

The server version is pinned in `server/package.json` and `server/package-lock.json`. On first start, `server/start.cjs` runs `npm ci` once into `~/.cache/testmu-smartui/server-<smartui-mcp version>`, which installs the image library for your platform, then starts the server from there. Later starts use that copy and need no download. Claude Code and Codex share it. Each install goes into a folder of its own and is renamed into place, so two agents starting at once do not clash.

## Development

```bash
claude plugin validate .
claude --plugin-dir .
```

**Where changes go.** Open pull requests against `main`, which needs one approving review. Raise `version` in both `.claude-plugin/plugin.json` and `.codex-plugin/plugin.json` with every change users should get: Claude Code and Codex cache plugins by version, so a change merged without a bump never reaches existing installs.

**Updating the MCP server.** Change the version in `server/package.json`, run `npm install --package-lock-only` in `server/`, and raise the plugin version.

**The `smartui-skill` copy.** `skills/smartui-skill` is a copy from [LambdaTest/agent-skills](https://github.com/LambdaTest/agent-skills); `skills/skill-source.txt` records the commit. Fix its text upstream, then copy it again.

## License

This plugin and its skills are licensed under Apache-2.0 (see [`LICENSE`](LICENSE)). The SmartUI service they use is governed by the TestMu AI [Terms of Service](https://www.testmuai.com/legal/terms-of-service/) and [Privacy Policy](https://www.testmuai.com/legal/privacy/).

SmartUI and TestMu AI are trademarks of their owners.
