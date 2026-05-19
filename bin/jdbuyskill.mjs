#!/usr/bin/env node

import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const packageRoot = resolve(__dirname, "..");
const skillName = "jdbuyskill";

function usage() {
  console.log(`Usage:
  jdbuyskill install [--dest <skills-dir>] [--force]
  jdbuyskill --help

Installs ${skillName} into:
  $CODEX_HOME/skills/${skillName}
or, when CODEX_HOME is unset:
  ~/.codex/skills/${skillName}

Options:
  --dest <dir>  Install into a custom skills directory.
  --force       Replace an existing installed copy.
`);
}

function defaultSkillsDir() {
  const codexHome = process.env.CODEX_HOME || join(homedir(), ".codex");
  return join(codexHome, "skills");
}

function parseArgs(argv) {
  const args = [...argv];
  const command = args[0] && !args[0].startsWith("-") ? args.shift() : "install";
  const options = {
    command,
    dest: defaultSkillsDir(),
    force: false
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--help" || arg === "-h") {
      options.command = "help";
    } else if (arg === "--force") {
      options.force = true;
    } else if (arg === "--dest") {
      const value = args[i + 1];
      if (!value || value.startsWith("-")) {
        throw new Error("--dest requires a directory path");
      }
      options.dest = resolve(value);
      i += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function copySkill(destDir, force) {
  const installDir = join(destDir, skillName);
  const entries = ["SKILL.md", "agents", "references"];

  for (const entry of entries) {
    const source = join(packageRoot, entry);
    if (!existsSync(source)) {
      throw new Error(`Package is missing required skill file: ${entry}`);
    }
  }

  if (existsSync(installDir)) {
    if (!force) {
      throw new Error(`${installDir} already exists. Re-run with --force to replace it.`);
    }
    rmSync(installDir, { recursive: true, force: true });
  }

  mkdirSync(installDir, { recursive: true });
  for (const entry of entries) {
    cpSync(join(packageRoot, entry), join(installDir, entry), { recursive: true });
  }

  console.log(`Installed ${skillName} to ${installDir}`);
  console.log("Restart Codex to pick up the skill.");
}

try {
  const options = parseArgs(process.argv.slice(2));
  if (options.command === "help") {
    usage();
  } else if (options.command === "install") {
    copySkill(options.dest, options.force);
  } else {
    throw new Error(`Unknown command: ${options.command}`);
  }
} catch (error) {
  console.error(`jdbuyskill: ${error.message}`);
  console.error("Run `jdbuyskill --help` for usage.");
  process.exit(1);
}
