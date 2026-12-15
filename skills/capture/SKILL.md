---
name: capture
description: Take SmartUI screenshots of a list of URLs, with no test code, as DOM snapshots so RCA and other DOM features work. Also sets a baseline now and compares against it after a change. Use when the user asks to capture, snapshot or baseline pages or URLs, including localhost, or to compare pages before and after a change.
argument-hint: "[baseline | compare] [urls]"
---

Capture the user's URLs (`$ARGUMENTS`) in SmartUI as DOM snapshots.

Pick the mode from the request:
- **baseline**: "baseline these pages", "before my change". The build is named `baseline <branch>`.
- **compare**: "compare after my change", "what changed since the baseline". The build is compared against `baseline <branch>`.
- **plain**: anything else. SmartUI compares against the project's usual baseline.

`<branch>` is the current git branch (`git rev-parse --abbrev-ref HEAD`), or `local` outside a git repo.

1. Call `smartui_check_setup`. If it reports missing credentials, tell the user to run `npx @lambdatest/smartui-cli login` in their own terminal, then restart the agent. Never ask for the key in chat. Stop there.
2. Settle the inputs. URLs: from `$ARGUMENTS` or the conversation; give each a short, stable name (the name is what later builds compare against). Project: the one the user names, else the repo folder name. Browsers and widths: Chrome at 1920 and 375 unless the user asks for others (`chrome`, `firefox`, `safari`, `edge`; at most 5 widths). In compare mode, use the same URLs, names, project, browsers and widths as the baseline; if they are not in this conversation, ask.
3. In compare mode, call `smartui_list_projects` for the project, then `smartui_get_build` with `build_name` `baseline <branch>`. If there is none, say so and offer to take the baseline first. Stop there. SmartUI compares only against an approved, processed build: if its `status` is not `completed`, wait and look again; if its `overall_status` is not `approved` (a later baseline on a branch that already had one is compared like any build), show the user its changes and ask them to approve it before comparing.
4. Tell the user what will run (mode, URLs, project, browsers and widths, screenshot count) and that it creates a build in their SmartUI account. Run it only after they agree.
5. If `~/.cache/testmu-smartui/capture-4.1.93/node_modules/.bin/smartui` does not exist, install the runtime there (it brings its own Chromium). The folder is named after the CLI version, so a new pin installs afresh:
   `npm install --prefix ~/.cache/testmu-smartui/capture-4.1.93 --no-audit --no-fund @lambdatest/smartui-cli@4.1.93 @lambdatest/playwright-driver@1.0.8`
6. Copy `../setup/assets/snapshot-urls.mjs` (relative to this skill's folder) into that folder, and write two files there:
   - `urls.json`: `[{ "name": "Home", "url": "http://localhost:3000" }]`; add `"waitForTimeout": 1000` for pages that render late.
   - `smartui.json`: `{ "web": { "browsers": ["chrome"], "viewports": [[1920], [375]] }, "waitForTimeout": 1000, "smartIgnore": true }`. `smartIgnore` stops content that only moved, because something above it grew or shrank, from counting as a change, so the diff shows the real edit. Leave it out only if the user wants every shifted pixel reported.
7. Run from the user's repo folder, so the build carries their branch and commit. With `C` as the full path of that cache folder (on Windows PowerShell, set `$env:PROJECT_NAME` first):
   - baseline: `PROJECT_NAME="<project>" "$C/node_modules/.bin/smartui" --config "$C/smartui.json" exec --buildName "baseline <branch>" -- node "$C/snapshot-urls.mjs" "$C/urls.json"`
   - compare: the same with `--baselineBuild "baseline <branch>"` before `exec`, and `--buildName "<short description of the change>"`.
   - plain: the same as baseline with `--buildName "<short description>"`.
   Pages on localhost need no tunnel: the CLI uploads their CSS, images and fonts from this machine.
   The CLI leaves a `.smartui.log` in the repo folder: delete it after a run that worked, and read it after one that failed.
8. Call `smartui_get_build` for the project (build_id left out) and report the build, its status and link.
   - baseline: say the baseline is set, and that "compare after my change" will compare against it.
   - compare: check the build was compared against `baseline <branch>`, then review it as the `check` skill does (`/smartui:check` in Claude Code), unexpected changes first.
   - plain: if it is the project's first build, say it is now the baseline; otherwise offer the `check` skill.
