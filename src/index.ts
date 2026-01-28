#!/usr/bin/env node
/**
 * skylily-config v1.0.0
 * Configuration management CLI for Skylily tools
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

const c = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

const CONFIG_DIR = join(homedir(), '.skylily');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

interface Config {
  defaultModel?: string;
  budgetLimit?: number;
  costTrackerPath?: string;
  theme?: 'dark' | 'light';
  [key: string]: any;
}

function ensureConfigDir(): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

function loadConfig(): Config {
  ensureConfigDir();
  if (!existsSync(CONFIG_FILE)) {
    return {};
  }
  return JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
}

function saveConfig(config: Config): void {
  ensureConfigDir();
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

function list(): void {
  const config = loadConfig();
  console.log(`\n${c.bright}${c.magenta}⚙️ Skylily Config${c.reset}`);
  console.log(`${c.dim}File: ${CONFIG_FILE}${c.reset}\n`);
  
  if (Object.keys(config).length === 0) {
    console.log(`  ${c.dim}No configuration set${c.reset}\n`);
    return;
  }
  
  for (const [key, value] of Object.entries(config)) {
    console.log(`  ${c.cyan}${key}${c.reset}: ${JSON.stringify(value)}`);
  }
  console.log('');
}

function get(key: string): void {
  const config = loadConfig();
  if (key in config) {
    console.log(config[key]);
  } else {
    console.log(`${c.dim}(not set)${c.reset}`);
  }
}

function set(key: string, value: string): void {
  const config = loadConfig();
  
  // Try to parse as JSON, otherwise use as string
  try {
    config[key] = JSON.parse(value);
  } catch {
    config[key] = value;
  }
  
  saveConfig(config);
  console.log(`${c.green}✓${c.reset} Set ${key} = ${JSON.stringify(config[key])}`);
}

function unset(key: string): void {
  const config = loadConfig();
  if (key in config) {
    delete config[key];
    saveConfig(config);
    console.log(`${c.green}✓${c.reset} Removed ${key}`);
  } else {
    console.log(`${c.yellow}Key not found: ${key}${c.reset}`);
  }
}

function init(): void {
  const defaults: Config = {
    defaultModel: 'anthropic/claude-opus-4-5',
    budgetLimit: 50,
    theme: 'dark',
  };
  
  saveConfig(defaults);
  console.log(`${c.green}✓${c.reset} Created default config at ${CONFIG_FILE}`);
  list();
}

function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--version') || args.includes('-V')) {
    console.log('sky-config v1.0.0');
    process.exit(0);
  }
  
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log(`
${c.bright}${c.magenta}⚙️ sky-config${c.reset}
${c.dim}Configuration management for Skylily${c.reset}

${c.cyan}Usage:${c.reset}
  sky-config list               List all config
  sky-config get <key>          Get a value
  sky-config set <key> <value>  Set a value
  sky-config unset <key>        Remove a key
  sky-config init               Create default config

${c.cyan}Examples:${c.reset}
  sky-config set budgetLimit 100
  sky-config set defaultModel "anthropic/claude-opus-4-5"
  sky-config get budgetLimit
`);
    process.exit(0);
  }
  
  const cmd = args[0];
  
  switch (cmd) {
    case 'list':
    case 'ls':
      list();
      break;
    case 'get':
      get(args[1]);
      break;
    case 'set':
      set(args[1], args.slice(2).join(' '));
      break;
    case 'unset':
    case 'rm':
      unset(args[1]);
      break;
    case 'init':
      init();
      break;
    default:
      // Treat as get if single arg
      get(cmd);
  }
}

main();
