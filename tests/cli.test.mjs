import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { initProject, addComponents, listComponents } from "../packages/cli/src/index.mjs";

test("CLI list returns all registered components with registryDependencies", () => {
  const items = listComponents();
  assert.ok(items.length >= 23);
  const auth = items.find((i) => i.name === "auth-card");
  assert.ok(auth);
  assert.ok(auth.registryDependencies.includes("input"));
});

test("CLI init and add copies React components, auto-resolves registryDependencies, and guards overwrites", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-tpl-react-"));
  try {
    initProject(tmpDir, "react");
    assert.equal(fs.existsSync(path.join(tmpDir, "ui-template.json")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "src/styles/ui/tokens.css")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "src/styles/ui/base.css")), true);

    const res = addComponents(tmpDir, ["auth-card", "chart"]);
    for (const expected of ["button", "card", "checkbox", "label", "field", "input", "tabs", "auth-card", "chart"]) {
      assert.ok(res.installed.includes(expected), `Expected ${expected} to be installed`);
    }
    assert.ok(res.dependencies.includes("@radix-ui/react-tabs"));
    assert.ok(res.dependencies.includes("chart.js"));

    const buttonDest = path.join(tmpDir, "src/components/ui/button.tsx");
    assert.equal(fs.existsSync(buttonDest), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "src/components/ui/auth-card.tsx")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "src/components/ui/chart.tsx")), true);

    const barrel = fs.readFileSync(path.join(tmpDir, "src/styles/ui/ui.css"), "utf8");
    assert.ok(barrel.includes('@import "./components/button.css";'));
    assert.ok(barrel.includes('@import "./components/auth-card.css";'));
    assert.ok(barrel.includes('@import "./components/chart.css";'));

    fs.writeFileSync(buttonDest, "// local custom edit\n", "utf8");
    const skipRes = addComponents(tmpDir, ["button"]);
    assert.deepEqual(skipRes.skipped, ["button"]);
    assert.equal(fs.readFileSync(buttonDest, "utf8"), "// local custom edit\n");

    const forceRes = addComponents(tmpDir, ["button"], { force: true });
    assert.deepEqual(forceRes.installed, ["button"]);
    assert.notEqual(fs.readFileSync(buttonDest, "utf8"), "// local custom edit\n");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("CLI init and add copies Blade components to Laravel resources path", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-tpl-blade-"));
  try {
    initProject(tmpDir, "blade");
    const res = addComponents(tmpDir, ["button", "select", "input-media"]);
    for (const expected of ["button", "label", "field", "select", "dialog", "input-media"]) {
      assert.ok(res.installed.includes(expected), `Expected ${expected} to be installed`);
    }
    assert.ok(res.dependencies.includes("alpinejs"));

    assert.equal(fs.existsSync(path.join(tmpDir, "resources/views/components/ui/button.blade.php")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "resources/views/components/ui/field.blade.php")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "resources/views/components/ui/select.blade.php")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "resources/views/components/ui/input-media.blade.php")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "resources/css/ui/components/select.css")), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
