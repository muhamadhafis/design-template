#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");

const DEFAULTS = {
  react: {
    framework: "react",
    componentsDir: "src/components/ui",
    stylesDir: "src/styles/ui",
  },
  blade: {
    framework: "blade",
    componentsDir: "resources/views/components/ui",
    stylesDir: "resources/css/ui",
  },
};

function readRegistry() {
  const indexPath = path.join(REPO_ROOT, "registry/index.json");
  return JSON.parse(fs.readFileSync(indexPath, "utf8"));
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyFromRegistry(relPath, destPath, force = true) {
  if (!force && fs.existsSync(destPath)) {
    return false;
  }
  const srcPath = path.join(REPO_ROOT, relPath);
  ensureDir(path.dirname(destPath));
  fs.copyFileSync(srcPath, destPath);
  return true;
}

function appendImportIfMissing(barrelPath, importLine) {
  const existing = fs.existsSync(barrelPath) ? fs.readFileSync(barrelPath, "utf8") : "";
  if (existing.includes(importLine)) return;
  const next = existing.trimEnd() ? `${existing.trimEnd()}\n${importLine}\n` : `${importLine}\n`;
  fs.writeFileSync(barrelPath, next, "utf8");
}

export function initProject(targetDir, framework = "react") {
  if (!DEFAULTS[framework]) {
    throw new Error(`Unsupported framework "${framework}". Use "react" or "blade".`);
  }

  const registry = readRegistry();
  const config = { ...DEFAULTS[framework] };
  const stylesDirAbs = path.join(targetDir, config.stylesDir);
  const componentsDirAbs = path.join(targetDir, config.componentsDir);

  ensureDir(stylesDirAbs);
  ensureDir(componentsDirAbs);

  for (const cssRel of registry.base.css) {
    copyFromRegistry(cssRel, path.join(stylesDirAbs, path.basename(cssRel)));
  }

  const barrelPath = path.join(stylesDirAbs, "ui.css");
  appendImportIfMissing(barrelPath, '@import "./tokens.css";');
  appendImportIfMissing(barrelPath, '@import "./base.css";');

  fs.writeFileSync(
    path.join(targetDir, "ui-template.json"),
    JSON.stringify(config, null, 2) + "\n",
    "utf8"
  );

  return config;
}

export function listComponents() {
  const registry = readRegistry();
  return Object.entries(registry.components).map(([name, entry]) => ({
    name,
    registryDependencies: entry.registryDependencies || [],
    dependencies: entry.dependencies || { react: [], blade: [] },
  }));
}

export function addComponents(targetDir, componentNames, options = {}) {
  const { force = false } = options;
  const configPath = path.join(targetDir, "ui-template.json");
  if (!fs.existsSync(configPath)) {
    throw new Error("Missing ui-template.json. Run `ui-template init` first.");
  }

  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const registry = readRegistry();
  const barrelPath = path.join(targetDir, config.stylesDir, "ui.css");
  const installed = [];
  const skipped = [];
  const deps = new Set();
  const visited = new Set();

  const visit = (name) => {
    if (visited.has(name)) return;
    const entry = registry.components[name];
    if (!entry) {
      throw new Error(`Unknown component "${name}".`);
    }
    visited.add(name);

    for (const internalDep of entry.registryDependencies || []) {
      visit(internalDep);
    }

    const cssDest = path.join(targetDir, config.stylesDir, "components", `${name}.css`);
    const cssCopied = copyFromRegistry(entry.css, cssDest, force);
    appendImportIfMissing(barrelPath, `@import "./components/${name}.css";`);

    const adapterRel = entry[config.framework];
    const adapterDest = path.join(targetDir, config.componentsDir, path.basename(adapterRel));
    const adapterCopied = copyFromRegistry(adapterRel, adapterDest, force);

    for (const dep of entry.dependencies[config.framework] || []) {
      deps.add(dep);
    }

    if (cssCopied || adapterCopied) {
      installed.push(name);
    } else {
      skipped.push(name);
    }
  };

  for (const name of componentNames) {
    visit(name);
  }

  return { installed, skipped, dependencies: Array.from(deps) };
}

function main() {
  const [, , command, ...args] = process.argv;
  const cwd = process.cwd();

  if (command === "list") {
    for (const item of listComponents()) {
      const depsText = item.registryDependencies.length
        ? ` (requires: ${item.registryDependencies.join(", ")})`
        : "";
      console.log(`- ${item.name}${depsText}`);
    }
    return;
  }

  if (command === "init") {
    const fwFlagIdx = args.indexOf("--framework");
    const framework = fwFlagIdx !== -1 ? args[fwFlagIdx + 1] : "react";
    const config = initProject(cwd, framework);
    console.log(`Initialized ui-template (${config.framework}) in ${cwd}`);
    return;
  }

  if (command === "add") {
    const force = args.includes("--force");
    const names = args.filter((arg) => arg !== "--force");
    if (names.length === 0) {
      throw new Error("Specify at least one component name.");
    }
    const result = addComponents(cwd, names, { force });
    if (result.installed.length > 0) {
      console.log(`Added components: ${result.installed.join(", ")}`);
    }
    if (result.skipped.length > 0) {
      console.log(`Skipped existing (use --force to overwrite): ${result.skipped.join(", ")}`);
    }
    if (result.dependencies.length > 0) {
      console.log(`Peer dependencies required: ${result.dependencies.join(", ")}`);
    }
    return;
  }

  console.log(
    "Usage:\n  ui-template list\n  ui-template init [--framework react|blade]\n  ui-template add <component...> [--force]"
  );
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  try {
    main();
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
