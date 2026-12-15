---
name: setup
description: Set up SmartUI visual testing for this project. Use when the user asks to set up, add or configure SmartUI or visual testing. Checks credentials, detects the test framework and walks through install, config, snapshots and the first build.
argument-hint: "[framework, e.g. playwright]"
---

Set up SmartUI visual testing for this project.

1. Call `smartui_check_setup`. If it reports missing credentials, tell the user to run `npx @lambdatest/smartui-cli login` in their own terminal (it asks for the access key there and stores it for the CLI and this MCP server), then restart the agent. Setting `LT_USERNAME` and `LT_ACCESS_KEY` in their shell also works. Never ask for the key in chat and never write it to a file. Stop there.
2. Detect the test framework from the repo (package.json, pom.xml, requirements files). If the user named one (`$ARGUMENTS`), use that.
3. Call `smartui_get_setup_guide` with that framework and follow the `smartui-skill` skill to apply it: install, `.smartui.json`, snapshot calls, run command.
4. Always send snapshots as DOM with the framework's `smartuiSnapshot` call run through `npx smartui exec -- <command>`, so SmartUI renders the page itself and DOM features such as RCA work. Do not use `smartui capture` or `smartui upload` for web pages: they send images, which lose those features.
5. With no test code, only a list of URLs: copy `assets/snapshot-urls.mjs` from this skill into the repo, write `urls.json` (`[{ "name": "Home", "url": "http://localhost:3000" }]`), install `playwright` and `@lambdatest/playwright-driver` as dev dependencies, and run `npx smartui --config .smartui.json exec -- node snapshot-urls.mjs urls.json`.
6. Show the user every file you plan to change before changing it.
7. End with the exact command that runs the first build, and say that the first build becomes the baseline.
