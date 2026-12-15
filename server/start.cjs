#!/usr/bin/env node
// Installs the pinned SmartUI MCP server once per version into a local cache, then runs it.
// Plain CommonJS with old syntax on purpose: an old Node must reach the version check, not fail to parse this file.
'use strict';
var fs = require('fs');
var os = require('os');
var path = require('path');
var childProcess = require('child_process');
var url = require('url');

var MIN_NODE_MAJOR = 22;

// Every message goes to stderr: stdout carries only MCP messages.
function fail(message) {
  process.stderr.write('[smartui] ' + message + '\n');
  process.exit(1);
}

var major = parseInt(process.versions.node.split('.')[0], 10);
if (major < MIN_NODE_MAJOR) {
  fail('Node.js ' + process.versions.node + ' is too old for the SmartUI MCP server. Install Node.js 22 or later (https://nodejs.org), then restart your agent.');
}

var here = __dirname;
var version = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8')).version;
var dir = path.join(os.homedir(), '.cache', 'testmu-smartui', 'server-' + version);
var done = path.join(dir, '.installed');

if (!fs.existsSync(done)) {
  fs.mkdirSync(dir, { recursive: true });
  ['package.json', 'package-lock.json'].forEach(function (f) { fs.copyFileSync(path.join(here, f), path.join(dir, f)); });
  process.stderr.write('[smartui] Installing @lambdatest/smartui-mcp ' + version + ' into ' + dir + ' (first run only)\n');
  var r = childProcess.spawnSync('npm', ['ci', '--omit=dev', '--no-audit', '--no-fund'], { cwd: dir, stdio: ['ignore', 2, 2], shell: process.platform === 'win32' });
  if (r.error && r.error.code === 'ENOENT') fail('npm was not found. Install Node.js 22 or later from https://nodejs.org (it includes npm), then restart your agent.');
  if (r.status !== 0) fail('Installing the SmartUI MCP server failed (npm ci exited ' + r.status + '). Check that the npm registry is reachable, then restart your agent.');
  fs.writeFileSync(done, new Date().toISOString());
}

import(url.pathToFileURL(path.join(dir, 'node_modules/@lambdatest/smartui-mcp/dist/index.js')).href).catch(function (error) {
  fail('The SmartUI MCP server did not start: ' + (error && error.message ? error.message : error));
});
