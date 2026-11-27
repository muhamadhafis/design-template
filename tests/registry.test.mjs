import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const FORBIDDEN_TEXT_SYMBOLS = ["×", "↑", "↓", "•"];

function countMatches(text, regex) {
  return (text.match(regex) || []).length;
}

test("registry/index.json lists valid CSS, React, and Blade files with .ui-* parity and Blade directive balance", () => {
  const index = JSON.parse(fs.readFileSync(path.join(ROOT, "registry/index.json"), "utf8"));

  for (const baseCss of index.base.css) {
    assert.equal(fs.existsSync(path.join(ROOT, baseCss)), true, `Missing base CSS: ${baseCss}`);
  }

  const components = Object.entries(index.components);
  assert.ok(components.length >= 21, "Expected at least 21 components in registry");

  for (const [name, entry] of components) {
    for (const key of ["css", "react", "blade"]) {
      const fullPath = path.join(ROOT, entry[key]);
      assert.equal(fs.existsSync(fullPath), true, `Missing ${key} file for ${name}: ${entry[key]}`);
    }

    const cssText = fs.readFileSync(path.join(ROOT, entry.css), "utf8");
    const reactText = fs.readFileSync(path.join(ROOT, entry.react), "utf8");
    const bladeText = fs.readFileSync(path.join(ROOT, entry.blade), "utf8");

    const cssClasses = [...cssText.matchAll(/\.(ui-[a-z0-9-]+)/g)].map((m) => m[1]);
    assert.ok(cssClasses.length > 0, `No .ui-* classes found in ${entry.css}`);

    const rootClass = cssClasses[0];
    assert.ok(reactText.includes(rootClass), `React adapter for ${name} missing class ${rootClass}`);
    assert.ok(bladeText.includes(rootClass), `Blade adapter for ${name} missing class ${rootClass}`);

    for (const sym of FORBIDDEN_TEXT_SYMBOLS) {
      assert.equal(reactText.includes(sym), false, `React adapter for ${name} contains raw symbol "${sym}"`);
      assert.equal(bladeText.includes(sym), false, `Blade adapter for ${name} contains raw symbol "${sym}"`);
    }

    assert.equal(
      /#[0-9a-fA-F]{3,8}\b/.test(cssText),
      false,
      `Component CSS ${entry.css} contains raw hex color; use var(--ui-*) tokens instead`
    );

    assert.ok(bladeText.includes("@props("), `Blade adapter for ${name} missing @props(...)`);
    assert.equal(
      countMatches(bladeText, /@if\b/g),
      countMatches(bladeText, /@endif\b/g),
      `Unbalanced @if/@endif in ${entry.blade}`
    );
    assert.equal(
      countMatches(bladeText, /@foreach\b/g),
      countMatches(bladeText, /@endforeach\b/g),
      `Unbalanced @foreach/@endforeach in ${entry.blade}`
    );
    assert.equal(
      countMatches(bladeText, /@isset\b/g),
      countMatches(bladeText, /@endisset\b/g),
      `Unbalanced @isset/@endisset in ${entry.blade}`
    );

    const localImports = [...reactText.matchAll(/from\s+"\.\/([a-z0-9-]+)"/g)].map((m) => m[1]);
    const declaredDeps = entry.registryDependencies || [];
    for (const dep of localImports) {
      assert.ok(
        declaredDeps.includes(dep),
        `Component ${name} imports "./${dep}" in React but does not list "${dep}" in registryDependencies`
      );
    }
    for (const dep of declaredDeps) {
      assert.ok(
        index.components[dep],
        `Component ${name} lists unknown registryDependency "${dep}"`
      );
    }
  }
});

test("tokens.css preserves accent colors in dark mode and defines --ui-primary-soft-fg", () => {
  const tokensCss = fs.readFileSync(path.join(ROOT, "registry/css/tokens.css"), "utf8");
  assert.ok(tokensCss.includes("--ui-primary-soft-fg:"), "Missing --ui-primary-soft-fg token");
  for (const slot of [1, 2, 3, 4, 5, 6, 7, 8]) {
    assert.ok(tokensCss.includes(`--ui-chart-${slot}:`), `Missing --ui-chart-${slot} token`);
  }
  for (const accent of ["blue", "green", "yellow"]) {
    assert.ok(
      tokensCss.includes(`[data-theme="dark"][data-accent="${accent}"]`),
      `Missing dark-mode accent rule for ${accent}`
    );
  }
});
