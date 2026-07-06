#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import os from 'node:os';
import { loadConfig } from './config.mjs';
import { doctor, runAction, status } from './service-manager.mjs';
import { listen } from './server.mjs';

function openUrl(url) {
  const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  spawnSync(opener, args, { stdio: 'ignore', detached: true });
}

function argValue(args, name) {
  const index = args.indexOf(name);
  return index === -1 ? null : args[index + 1] || null;
}

function loadFromArgs(args) {
  const path = argValue(args, '--config');
  return loadConfig(path || undefined);
}

async function serve(args) {
  const config = loadFromArgs(args);
  if (args.includes('--start')) {
    const result = await runAction(config, 'start');
    if (!result.ok) console.error(result.stderr || result.stdout || 'Start failed');
  }
  await listen(config);
  const url = config.openUrl || `http://${config.host}:${config.port}`;
  console.log(`${config.name} listening on ${url}`);
  if (args.includes('--open')) openUrl(url);
}

async function installMacApp(args) {
  const config = loadFromArgs(args);
  const appName = `${config.name}.app`;
  const appDir = join(os.homedir(), 'Applications', appName);
  const contentsDir = join(appDir, 'Contents');
  const macosDir = join(contentsDir, 'MacOS');
  mkdirSync(macosDir, { recursive: true });
  const executable = join(macosDir, config.name);
  const configArg = config.configPath ? ` --config "${config.configPath}"` : '';
  writeFileSync(executable, `#!/bin/zsh
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
cd "${process.cwd()}"
exec /usr/bin/env node "${join(process.cwd(), 'src/cli.mjs')}" serve --start --open${configArg}
`);
  chmodSync(executable, 0o755);
  writeFileSync(join(contentsDir, 'Info.plist'), `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleExecutable</key><string>${config.name}</string>
  <key>CFBundleIdentifier</key><string>app.unified-image-studio.local</string>
  <key>CFBundleName</key><string>${config.name}</string>
  <key>CFBundleDisplayName</key><string>${config.name}</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>0.1.0</string>
  <key>CFBundleVersion</key><string>1</string>
</dict>
</plist>
`);
  console.log(`Installed ${config.name}.app at ${appDir}`);
}

async function main() {
  const [command = 'serve', ...args] = process.argv.slice(2);
  const config = loadFromArgs(args);
  if (command === 'serve') return serve(args);
  if (command === 'status') {
    console.log(JSON.stringify(await status(config), null, 2));
    return;
  }
  if (['start', 'stop', 'restart'].includes(command)) {
    console.log(JSON.stringify(await runAction(config, command), null, 2));
    return;
  }
  if (command === 'doctor') {
    const checks = doctor(config);
    for (const check of checks) console.log(`${check.ok ? 'ok ' : 'miss'} ${check.label}: ${check.value}`);
    return;
  }
  if (command === 'install-macos-app') return installMacApp(args);
  console.log(`Usage: node src/cli.mjs <serve|status|start|stop|restart|doctor|install-macos-app> [--config path]`);
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.stack || error.message || String(error));
  process.exitCode = 1;
});

