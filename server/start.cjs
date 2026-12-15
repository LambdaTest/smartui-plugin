#!/usr/bin/env node
// Installs the pinned SmartUI MCP server once per version into a local cache, then runs it.
// Plain CommonJS with old syntax on purpose: an old Node must reach the version check, not fail to parse this file.
'use strict';
var fs = require('fs');
var os = require('os');
var path = require('path');
var childProcess = require('child_process');
var url = require('url');

var PACKAGE = '@lambdatest/smartui-mcp';

// Every message goes to stderr: stdout carries only MCP messages.
function fail(message) {
  process.stderr.write('[smartui] ' + message + '\n');
  process.exit(1);
}

function parts(version) {
  return version.replace(/^v/, '').split('.').map(function (n) { return parseInt(n, 10) || 0; });
}

function atLeast(a, b) {
  for (var i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}

// Supports the "^x.y.z" and ">=x.y.z" terms joined by "||" that the server's engines field uses.
function satisfies(version, range) {
  var v = parts(version);
  return range.split('||').some(function (term) {
    term = term.trim();
    if (term.indexOf('>=') === 0) return atLeast(v, parts(term.slice(2)));
    if (term.indexOf('^') === 0) { var min = parts(term.slice(1)); return v[0] === min[0] && atLeast(v, min); }
    return false;
  });
}

var here = __dirname;
var lock = JSON.parse(fs.readFileSync(path.join(here, 'package-lock.json'), 'utf8')).packages['node_modules/' + PACKAGE];
var nodeRange = (lock.engines && lock.engines.node) || '>=22.0.0';
var nodeFix = 'Install a current Node.js LTS (https://nodejs.org), then restart your agent.';
if (parts(process.versions.node)[0] < 22) {
  fail('Node.js ' + process.versions.node + ' cannot run the SmartUI MCP server, which needs Node.js ' + nodeRange + '. ' + nodeFix);
}
// Node 22 or later outside the range still runs the server, which only misses the security fixes the range asks for.
if (!satisfies(process.versions.node, nodeRange)) {
  process.stderr.write('[smartui] Node.js ' + process.versions.node + ' is outside the range the SmartUI MCP server supports (' + nodeRange + '). ' + nodeFix + '\n');
}

var dir = path.join(os.homedir(), '.cache', 'testmu-smartui', 'server-' + lock.version);
var done = path.join(dir, '.installed');

// Installs into a folder of its own and renames it into place, so two agents starting at once cannot mix their installs.
if (!fs.existsSync(done)) {
  var tmp = dir + '.tmp-' + process.pid;
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  ['package.json', 'package-lock.json'].forEach(function (f) { fs.copyFileSync(path.join(here, f), path.join(tmp, f)); });
  process.stderr.write('[smartui] Installing ' + PACKAGE + ' ' + lock.version + ' into ' + dir + ' (first run only)\n');
  var r = childProcess.spawnSync('npm', ['ci', '--omit=dev', '--no-audit', '--no-fund'], { cwd: tmp, stdio: ['ignore', 2, 2], shell: process.platform === 'win32' });
  if (r.error && r.error.code === 'ENOENT') fail('npm was not found. Install Node.js from https://nodejs.org (it includes npm), then restart your agent.');
  if (r.status !== 0) fail('Installing the SmartUI MCP server failed (npm ci exited ' + r.status + '). Check that the npm registry is reachable, then restart your agent.');
  fs.writeFileSync(path.join(tmp, '.installed'), new Date().toISOString());
  if (!fs.existsSync(done)) fs.rmSync(dir, { recursive: true, force: true });
  try {
    fs.renameSync(tmp, dir);
  } catch (error) {
    if (!fs.existsSync(done)) fail('Could not move the SmartUI MCP server into ' + dir + ': ' + error.message);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

import(url.pathToFileURL(path.join(dir, 'node_modules', PACKAGE, 'dist/index.js')).href).catch(function (error) {
  fail('The SmartUI MCP server did not start: ' + (error && error.message ? error.message : error));
});
