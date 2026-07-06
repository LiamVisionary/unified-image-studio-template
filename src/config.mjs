import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const repoRoot = resolve(__dirname, '..');

export function defaultConfigPath() {
  if (process.env.STUDIO_CONFIG) return resolve(process.env.STUDIO_CONFIG);
  const local = join(process.cwd(), 'studio.config.json');
  if (existsSync(local)) return local;
  return join(repoRoot, 'studio.config.example.json');
}

export function expandValue(value) {
  if (typeof value !== 'string') return value;
  return value
    .replaceAll('${HOME}', os.homedir())
    .replaceAll('$HOME', os.homedir());
}

export function expandPath(value, baseDir = process.cwd()) {
  if (!value) return value;
  const expanded = expandValue(value);
  return isAbsolute(expanded) ? expanded : resolve(baseDir, expanded);
}

export function loadConfig(configPath = defaultConfigPath()) {
  const absolutePath = resolve(configPath);
  const raw = JSON.parse(readFileSync(absolutePath, 'utf8'));
  const baseDir = dirname(absolutePath);
  const config = {
    name: raw.name || 'Unified Image Studio',
    host: raw.host || '127.0.0.1',
    port: Number(process.env.STUDIO_PORT || raw.port || 4888),
    openUrl: raw.openUrl || `http://${raw.host || '127.0.0.1'}:${Number(process.env.STUDIO_PORT || raw.port || 4888)}`,
    dataDir: expandPath(raw.dataDir || '.studio', baseDir),
    actions: raw.actions || {},
    services: Array.isArray(raw.services) ? raw.services : [],
    configPath: absolutePath
  };
  config.services = config.services.map((service) => ({
    ...service,
    cwd: service.cwd ? expandPath(service.cwd, baseDir) : undefined,
    start: Array.isArray(service.start) ? service.start.map(expandValue) : undefined,
    stop: Array.isArray(service.stop) ? service.stop.map(expandValue) : undefined
  }));
  return config;
}

