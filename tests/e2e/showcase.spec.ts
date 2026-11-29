import { test, expect } from "@playwright/test";

test.describe("CloudOps Monitoring Showcase with Auth Gateway & Brave Browser", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    // If Auth Gateway is displayed, log in via 1-click Demo button
    const demoBtn = page.getByRole("button", { name: /Masuk sebagai Demo/i });
    try {
      await demoBtn.waitFor({ state: "visible", timeout: 2500 });
      await demoBtn.click();
      await page.waitForTimeout(300);
    } catch {
      // already logged in
    }
  });

  test("loads topbar with dynamic breadcrumb, status badge, switch, and sidebar account pill", async ({ page }) => {
    // Left side: Breadcrumb path scoped to breadcrumb navigation
    const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb navigation" });
    await expect(breadcrumb.getByText("Observability Suite")).toBeVisible();
    await expect(breadcrumb.getByText("Live Telemetry")).toBeVisible();
    await expect(breadcrumb.getByText("Overview Dashboard")).toBeVisible();
    await expect(page.locator(".ui-badge", { hasText: "All Systems Normal" })).toBeVisible();
    await expect(page.getByText("Notifikasi Aktif")).toBeVisible();

    // Right side
    await expect(page.getByRole("combobox")).toBeVisible(); // Size select
    await expect(page.getByRole("button", { name: /dark mode/i })).toBeVisible();

    // Sidebar footer: Account info visible, no avatar circle "SR", account icon hidden
    await expect(page.locator(".ui-sidebar-footer").getByText("Siti Rahma")).toBeVisible();
    await expect(page.locator(".ui-sidebar-footer").getByRole("button", { name: "Keluar" })).toBeVisible();
    await expect(page.locator(".ui-sidebar-account-icon")).not.toBeVisible();
    await expect(page.locator(".ui-sidebar-footer").getByText("SR", { exact: true })).not.toBeVisible();
  });

  test("toggles Dark Mode and Light Mode on html root", async ({ page }) => {
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "light");

    const themeBtn = page.getByRole("button", { name: /dark mode/i });
    await themeBtn.click();
    await expect(html).toHaveAttribute("data-theme", "dark");

    const lightBtn = page.getByRole("button", { name: /light mode/i });
    await lightBtn.click();
    await expect(html).toHaveAttribute("data-theme", "light");
  });

  test("changes accent color via topbar buttons", async ({ page }) => {
    const html = page.locator("html");
    await expect(html).not.toHaveAttribute("data-accent");

    await page.getByRole("button", { name: "blue", exact: true }).click();
    await expect(html).toHaveAttribute("data-accent", "blue");

    await page.getByRole("button", { name: "green", exact: true }).click();
    await expect(html).toHaveAttribute("data-accent", "green");

    await page.getByRole("button", { name: "default", exact: true }).click();
    await expect(html).not.toHaveAttribute("data-accent");
  });

  test("toggles Live Polling switch state", async ({ page }) => {
    const switchBtn = page.locator("#sc-switch-demo");
    await expect(switchBtn).toBeVisible();
    await expect(switchBtn).toHaveAttribute("role", "switch");
    await expect(switchBtn).toHaveAttribute("aria-checked", "true");
    await expect(page.getByText("Notifikasi Aktif")).toBeVisible();

    await switchBtn.click();
    await expect(switchBtn).toHaveAttribute("aria-checked", "false");
    await expect(page.getByText("Notifikasi Nonaktif")).toBeVisible();

    await switchBtn.click();
    await expect(switchBtn).toHaveAttribute("aria-checked", "true");
    await expect(page.getByText("Notifikasi Aktif")).toBeVisible();
  });

  test("navigates to Component Catalog with icons and soft badges", async ({ page }) => {
    await page.getByRole("link", { name: /Component Catalog/i }).click();
    await expect(page.getByRole("heading", { name: "Component Catalog & Style Guide" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Reusable Standalone SVG Icons" })).toBeVisible();
    await expect(page.locator(".ui-badge", { hasText: "Online" })).toBeVisible();
    await expect(page.locator(".ui-badge", { hasText: "Pending" })).toBeVisible();
    await expect(page.locator(".ui-badge", { hasText: "Failed" })).toBeVisible();
  });

  test("mobile sidebar opens when burger menu is clicked, auto-closes on link click, and closes on Escape", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const burgerBtn = page.locator(".ui-shell-menu-btn");
    await expect(burgerBtn).toBeVisible();
    
    const shell = page.locator(".ui-shell");
    await expect(shell).toHaveAttribute("data-sidebar-open", "false");
    
    // Tap burger button to open drawer
    await burgerBtn.click();
    await page.waitForTimeout(300);
    await expect(shell).toHaveAttribute("data-sidebar-open", "true");

    const sidebar = page.locator(".ui-shell-sidebar");
    await expect(sidebar).toBeVisible();
    await page.screenshot({ path: "tests/e2e/mobile-sidebar-open-verified.png" });

    // Click navigation sublink on mobile (Cluster Nodes) -> auto-closes drawer
    const nodesLink = page.getByRole("link", { name: /Cluster Nodes/i });
    await expect(nodesLink).toBeVisible();
    await nodesLink.click();
    await page.waitForTimeout(300);

    // Verify view changed AND drawer auto-closed
    await expect(page.getByText("Cluster Infrastructure Nodes")).toBeVisible();
    await expect(shell).toHaveAttribute("data-sidebar-open", "false");

    // Re-open drawer and press Escape key to close
    await burgerBtn.click();
    await page.waitForTimeout(300);
    await expect(shell).toHaveAttribute("data-sidebar-open", "true");

    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    await expect(shell).toHaveAttribute("data-sidebar-open", "false");
  });

  test("verifies enlarged desktop burger button, no border-bottom on topbar, and rail sidebar collapse", async ({ page }) => {
    // Burger toggle button
    const burgerBtn = page.locator(".ui-shell-menu-btn");
    await expect(burgerBtn).toBeVisible();
    const box = await burgerBtn.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      // In desktop media query (1280x720 in playwright), button should be enlarged (>= 40px)
      expect(box.width).toBeGreaterThanOrEqual(40);
      expect(box.height).toBeGreaterThanOrEqual(40);
    }

    // Topbar border-bottom
    const topbar = page.locator(".ui-shell-topbar");
    const borderBottom = await topbar.evaluate((el) => window.getComputedStyle(el).borderBottomWidth);
    expect(borderBottom).toBe("0px");

    // Click burger button on desktop -> collapses to rail sidebar (4.5rem = 72px)
    const sidebar = page.locator(".ui-shell-sidebar");
    await burgerBtn.click();
    await page.waitForTimeout(300);
    const railBox = await sidebar.boundingBox();
    expect(railBox).not.toBeNull();
    if (railBox) {
      expect(railBox.width).toBeLessThanOrEqual(85);
      expect(railBox.width).toBeGreaterThanOrEqual(60);
    }

    // Icons remain visible in rail mode
    await expect(page.locator(".ui-shell-sidebar svg").first()).toBeVisible();

    // In rail mode: account text & Keluar button are hidden; account icon IS visible
    await expect(page.locator(".ui-sidebar-account-info")).not.toBeVisible();
    const railAccountIcon = page.locator(".ui-sidebar-account-icon");
    await expect(railAccountIcon).toBeVisible();

    // Verify account icon is centered horizontally in rail sidebar
    const iconBox = await railAccountIcon.boundingBox();
    expect(iconBox).not.toBeNull();
    if (railBox && iconBox) {
      const sidebarCenterX = railBox.x + railBox.width / 2;
      const iconCenterX = iconBox.x + iconBox.width / 2;
      expect(Math.abs(sidebarCenterX - iconCenterX)).toBeLessThanOrEqual(4);
    }

    // Clicking account icon in rail mode does NOT log out
    await railAccountIcon.click();
    await page.waitForTimeout(200);
    await expect(page.getByRole("button", { name: /Masuk sebagai Demo/i })).not.toBeVisible();
    await expect(railAccountIcon).toBeVisible();

    // Re-expand sidebar back to full width
    await burgerBtn.click();
    await page.waitForTimeout(300);
    const fullBox = await sidebar.boundingBox();
    expect(fullBox).not.toBeNull();
    if (fullBox) {
      expect(fullBox.width).toBeGreaterThanOrEqual(200);
    }

    // Re-expanded: account text visible, account icon hidden
    await expect(page.locator(".ui-sidebar-account-info")).toBeVisible();
    await expect(page.locator(".ui-sidebar-account-icon")).not.toBeVisible();
  });

  test("verifies 1-line TimePicker and horizontal Calendar range in Logs view", async ({ page }) => {
    // Navigate to Logs view
    await page.getByRole("link", { name: "Logs & Telemetry" }).click();
    await expect(page.getByText("Telemetry & System Event Logs")).toBeVisible();

    // Verify TimePicker is single line without wrapping
    const timePicker = page.locator(".ui-time-picker");
    await expect(timePicker).toBeVisible();
    const tpBox = await timePicker.boundingBox();
    expect(tpBox).not.toBeNull();
    if (tpBox) {
      // Single line height should be compact (~36-44px)
      expect(tpBox.height).toBeLessThanOrEqual(48);
    }
    await expect(timePicker.getByText("Sekarang")).toBeVisible();

    // Open Calendar range
    await page.getByRole("button", { name: /Select Date Range/i }).click();
    const calendarMonths = page.locator(".ui-calendar-months");
    await expect(calendarMonths).toBeVisible();

    // On desktop, months container should have flex-direction: row
    const flexDir = await calendarMonths.evaluate((el) => window.getComputedStyle(el).flexDirection);
    expect(flexDir).toBe("row");
  });

  test("verifies sidebar sub-features showcase (expand/collapse & sublink navigation)", async ({ page }) => {
    // Check that submenu triggers exist
    const telemetryTrigger = page.locator(".ui-sidebar-trigger", { hasText: "Live Telemetry" });
    await expect(telemetryTrigger).toBeVisible();
    await expect(page.getByRole("link", { name: "Overview Dashboard" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Logs & Telemetry" })).toBeVisible();

    // Navigate to Cluster Nodes sublink under Compute Fleet
    const nodesLink = page.getByRole("link", { name: /Cluster Nodes/i });
    await expect(nodesLink).toBeVisible();
    await nodesLink.click();
    await expect(page.getByText("Cluster Infrastructure Nodes")).toBeVisible();

    // Toggle collapse on Compute Fleet submenu
    const fleetTrigger = page.locator(".ui-sidebar-trigger", { hasText: "Compute Fleet" });
    await fleetTrigger.click();
    await expect(nodesLink).not.toBeVisible();

    // Re-expand Compute Fleet
    await fleetTrigger.click();
    await expect(nodesLink).toBeVisible();

    // Capture screenshot of the refined dashboard
    await page.screenshot({ path: "tests/e2e/dashboard-refined-preview.png" });
  });

  test("verifies logout flow back to Auth Gateway, tab switching, and fit-content tabs list", async ({ page }) => {
    // Click Keluar
    const logoutBtn = page.getByRole("button", { name: "Keluar" });
    await logoutBtn.click();

    // Verify Auth View is displayed
    await expect(page.getByRole("heading", { name: "CloudOps Telemetry Suite" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Masuk sebagai Demo/i })).toBeVisible();

    // Check tabs list styling: fit-content width, not stretching full card width
    const tabsList = page.locator(".ui-auth-card .ui-tabs-list");
    await expect(tabsList).toBeVisible();
    const tabsBox = await tabsList.boundingBox();
    const cardBox = await page.locator(".ui-auth-card").boundingBox();
    expect(tabsBox).not.toBeNull();
    expect(cardBox).not.toBeNull();
    if (tabsBox && cardBox) {
      // TabsList width should be much smaller than the auth card width (fit-content vs stretch)
      expect(tabsBox.width).toBeLessThan(cardBox.width * 0.7);
    }

    // Capture screenshot of login tab
    await page.screenshot({ path: "tests/e2e/auth-login-preview.png" });

    // Switch to Daftar tab
    await page.getByRole("tab", { name: "Daftar" }).click();
    await expect(page.getByLabel(/Konfirmasi Password/i)).toBeVisible();

    // Capture screenshot of register tab
    await page.screenshot({ path: "tests/e2e/auth-register-preview.png" });

    // Switch back to Masuk tab
    await page.getByRole("tab", { name: "Masuk" }).click();
    await expect(page.getByLabel(/Konfirmasi Password/i)).not.toBeVisible();

    // Re-login via demo button
    await page.getByRole("button", { name: /Masuk sebagai Demo/i }).click();

    // Back to dashboard
    await expect(page.getByRole("navigation", { name: "Breadcrumb navigation" }).getByText("Overview Dashboard")).toBeVisible();
    await expect(page.getByText("Throughput (Req / min)")).toBeVisible();
  });

  test("navigates to Edge Gateways, toggles WAF switch, and opens Purge Cache dialog", async ({ page }) => {
    // Navigate to Edge Gateways
    await page.getByRole("link", { name: /Edge Gateways/i }).click();
    await expect(page.getByRole("heading", { name: "Edge Gateways & Ingress Points of Presence" })).toBeVisible();
    await expect(page.getByText("Global Ingress Throughput")).toBeVisible();

    // Toggle WAF switch on first gateway
    const wafSwitch = page.getByRole("switch", { name: /Toggle WAF on/i }).first();
    await expect(wafSwitch).toBeVisible();
    const initialChecked = await wafSwitch.getAttribute("aria-checked");
    await wafSwitch.click();
    const newChecked = await wafSwitch.getAttribute("aria-checked");
    expect(newChecked).not.toBe(initialChecked);

    // Open Purge Cache dialog
    await page.getByRole("button", { name: "Purge Global Cache" }).click();
    await expect(page.getByRole("heading", { name: /Purge CDN Cache/i })).toBeVisible();
    await page.getByRole("button", { name: "Batal" }).click();
  });

  test("navigates to Deployments & Manifests, triggers 1-click Demo Helm YAML load, and inspects manifest modal", async ({ page }) => {
    // Navigate to Deployments & Manifests
    await page.getByRole("link", { name: /Deployments & Manifests/i }).click();
    await expect(page.getByRole("heading", { name: "Active Workload Deployments & Canary Releases" })).toBeVisible();
    await expect(page.getByText("Deployment Manifests & SRE Document Inspector")).toBeVisible();

    // Click 1-click preset button: Load Demo Helm YAML
    const initialCount = await page.locator(".ui-file-preview-item, .ui-file-preview-card, [class*='file-preview']").count();
    await page.getByRole("button", { name: "+ Load Demo Helm YAML" }).click();
    await page.waitForTimeout(200);

    // Click Manifest button on first deployment to open dialog
    await page.getByRole("button", { name: "Manifest" }).first().click();
    await expect(page.getByRole("heading", { name: /Manifest:/i })).toBeVisible();
    await page.getByRole("button", { name: "Tutup" }).click();
  });

  test("navigates to IAM & Compliance, displays multi-operator AccountProfiles, and opens Rotate API Key modal", async ({ page }) => {
    // Navigate to IAM & Compliance
    await page.getByRole("link", { name: /IAM & Compliance/i }).click();
    await expect(page.getByRole("heading", { name: "Production Cluster Operators & Identity Cards" })).toBeVisible();
    await expect(page.getByText("SOC-2 Compliance Score")).toBeVisible();

    // Verify multiple operators rendered
    await expect(page.locator(".ui-profile-name", { hasText: "Siti Rahma" })).toBeVisible();
    await expect(page.getByText("Budi Santoso")).toBeVisible();

    // Click Rotate Token on first operator
    await page.getByRole("button", { name: "Rotate Token" }).first().click();
    await expect(page.getByRole("heading", { name: /Rotate Production API Key/i })).toBeVisible();
    await page.getByRole("button", { name: "Batal" }).click();
  });

  test("verifies FilePreview dynamic extension badges (YAML, XLSX, DOCX), Inter font inheritance, and in-modal code preview", async ({ page }) => {
    // Navigate to Deployments & Manifests
    await page.getByRole("link", { name: /Deployments & Manifests/i }).click();
    await expect(page.getByRole("heading", { name: "Active Workload Deployments & Canary Releases" })).toBeVisible();

    // Click preview button on the first attached file (helm-values-production-v2.8.4.yaml)
    const previewBtn = page.getByRole("button", { name: /Preview helm-values-production-v2.8.4.yaml/i });
    await expect(previewBtn).toBeVisible();
    await previewBtn.click();

    // Check Dialog opens
    const dialog = page.locator(".ui-dialog-content");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".ui-dialog-title")).toHaveText("helm-values-production-v2.8.4.yaml");

    // Verify thumbnail gallery strip exists
    const galleryStrip = dialog.locator(".ui-file-gallery-strip");
    await expect(galleryStrip).toBeVisible();

    // Verify dynamic extension badges (YAML, XLSX, DOCX)
    await expect(galleryStrip.getByText("YAML").first()).toBeVisible();
    await expect(galleryStrip.getByText("XLSX").first()).toBeVisible();
    await expect(galleryStrip.getByText("DOCX").first()).toBeVisible();
    await expect(galleryStrip.locator("span", { hasText: /^DOC$/ })).not.toBeVisible();

    // Verify font family on thumbnail button evaluates to Inter (not serif / Times New Roman)
    const thumbBtn = galleryStrip.locator(".ui-file-gallery-thumb").first();
    const computedFont = await thumbBtn.evaluate((el) => window.getComputedStyle(el).fontFamily);
    expect(computedFont.toLowerCase()).toContain("inter");
    expect(computedFont.toLowerCase()).not.toContain("times");

    // Verify in-modal manifest code viewer rendered with actual YAML content
    const codeBlock = dialog.locator(".ui-file-preview-code");
    await expect(codeBlock).toBeVisible();
    await expect(codeBlock).toContainText("replicaCount: 12");
    await expect(codeBlock).toContainText("cloudops/api-gateway");

    // Capture screenshot of the modal with YAML code preview and Inter badges
    await page.screenshot({ path: "tests/e2e/file-preview-yaml-inter.png" });

    // Close preview dialog
    await dialog.locator(".ui-dialog-close").click();
    await expect(dialog).not.toBeVisible();
  });

  test("verifies Dirty Form Discard Protection, Submit Confirmation, and Multi-Select Bulk Action Confirmation", async ({ page }) => {
    // Navigate to Cluster Nodes
    const nodesLink = page.getByRole("link", { name: /Cluster Nodes/i });
    await expect(nodesLink).toBeVisible();
    await nodesLink.click();
    await expect(page.getByText("Cluster Infrastructure Nodes")).toBeVisible();

    // 1. Open Register Node dialog
    await page.getByRole("button", { name: "+ Register Node" }).click();
    const registerModal = page.locator(".ui-dialog-content", { hasText: "Register New Cluster Server Node" });
    await expect(registerModal).toBeVisible();

    // Type input into form (makes it dirty)
    const hostnameInput = registerModal.getByPlaceholder("e.g. prod-api-sg-03");
    await hostnameInput.fill("prod-worker-canary-99");

    // Click Cancel button inside modal
    await registerModal.getByRole("button", { name: "Cancel" }).click();

    // Verify Discard Confirmation modal opens
    const discardModal = page.locator(".ui-dialog-content", { hasText: "Batalkan Pendaftaran Node?" });
    await expect(discardModal).toBeVisible();
    await expect(discardModal.getByText("Data hostname dan IP server yang telah Anda ketik akan dibuang")).toBeVisible();

    // Take screenshot of Dirty Discard confirmation
    await page.screenshot({ path: "tests/e2e/dirty-discard-confirm.png" });

    // Click "Lanjutkan Mengedit" - should keep register modal open with input intact
    await discardModal.getByRole("button", { name: "Lanjutkan Mengedit" }).click();
    await expect(discardModal).not.toBeVisible();
    await expect(registerModal).toBeVisible();
    await expect(hostnameInput).toHaveValue("prod-worker-canary-99");

    // 2. Submit confirmation flow
    await registerModal.getByRole("button", { name: "Provision Server" }).click();

    // Verify Submit Confirmation modal opens
    const submitConfirmModal = page.locator(".ui-dialog-content", { hasText: "Konfirmasi Pendaftaran Server Node" });
    await expect(submitConfirmModal).toBeVisible();
    await expect(submitConfirmModal.getByText("prod-worker-canary-99")).toBeVisible();

    // Confirm creation
    await submitConfirmModal.getByRole("button", { name: "Daftarkan Sekarang" }).click();
    await expect(submitConfirmModal).not.toBeVisible();
    await expect(registerModal).not.toBeVisible();

    // Verify new node appears in the table
    await expect(page.getByRole("cell", { name: "prod-worker-canary-99" })).toBeVisible();

    // 3. Multi-Select Bulk Action Confirmation flow
    // Select first 2 rows via checkboxes
    const rowCheckboxes = page.getByRole("checkbox", { name: /Select row/i });
    await expect(rowCheckboxes.first()).toBeVisible();
    await rowCheckboxes.first().click();
    await rowCheckboxes.nth(1).click();

    // Verify bulk action bar appeared
    const bulkBtn = page.getByRole("button", { name: /Mark Online \(2\)/i });
    await expect(bulkBtn).toBeVisible();

    // Click Mark Online
    await bulkBtn.click();

    // Verify Bulk Confirmation modal opens
    const bulkConfirmModal = page.locator(".ui-dialog-content", { hasText: "Konfirmasi Aksi Massal: Aktifkan 2 Node" });
    await expect(bulkConfirmModal).toBeVisible();
    await expect(bulkConfirmModal.getByText("Anda akan mengubah status 2 server node terpilih")).toBeVisible();

    // Take screenshot of Bulk Action confirmation
    await page.screenshot({ path: "tests/e2e/bulk-action-confirm.png" });

    // Confirm bulk action
    await bulkConfirmModal.getByRole("button", { name: /Ya, Aktifkan 2 Node/i }).click();
    await expect(bulkConfirmModal).not.toBeVisible();

    // Verify selection is cleared and bulk bar is gone
    await expect(page.getByText("2 baris dipilih")).not.toBeVisible();
  });

  test("validates Register Node modal inputs with inline error feedback and no asterisk on optional fields", async ({ page }) => {
    // Navigate to Cluster Nodes
    const nodesLink = page.getByRole("link", { name: /Cluster Nodes/i });
    await nodesLink.click();
    await expect(page.getByText("Cluster Infrastructure Nodes")).toBeVisible();

    // Open Register Node modal
    await page.getByRole("button", { name: "+ Register Node" }).click();
    const registerModal = page.locator(".ui-dialog-content", { hasText: "Register New Cluster Server Node" });
    await expect(registerModal).toBeVisible();

    // Verify Private IP does not have asterisk (it is optional)
    const ipField = registerModal.locator(".ui-field", { hasText: "Private IP" });
    await expect(ipField.locator(".ui-label-required")).not.toBeVisible();

    // Verify Server Hostname has asterisk
    const hostnameField = registerModal.locator(".ui-field", { hasText: "Server Hostname" });
    await expect(hostnameField.locator(".ui-label-required")).toBeVisible();

    // 1. Leave Hostname empty, type "a" in Private IP (exact user scenario)
    const hostnameInput = registerModal.getByPlaceholder("e.g. prod-api-sg-03");
    const ipInput = registerModal.getByPlaceholder("e.g. 10.0.1.25");
    await ipInput.fill("a");

    // Click Provision Server
    await registerModal.getByRole("button", { name: "Provision Server" }).click();

    // Verify inline errors appear
    await expect(hostnameField.locator(".ui-field-error")).toHaveText("Server hostname wajib diisi.");
    await expect(ipField.locator(".ui-field-error")).toHaveText("Format IP address tidak valid. Gunakan format IPv4 yang benar (contoh: 10.0.1.25).");
    await expect(hostnameInput).toHaveAttribute("aria-invalid", "true");
    await expect(ipInput).toHaveAttribute("aria-invalid", "true");

    // Take screenshot of validation errors
    await page.screenshot({ path: "tests/e2e/register-node-validation-error.png" });

    // 2. Type duplicate hostname "prod-api-sg-01"
    await hostnameInput.fill("prod-api-sg-01");
    await registerModal.getByRole("button", { name: "Provision Server" }).click();
    await expect(hostnameField.locator(".ui-field-error")).toContainText("sudah terdaftar pada kluster");

    // 3. Fix to valid inputs
    await hostnameInput.fill("prod-api-sg-09");
    await ipInput.fill("10.0.1.99");

    // Inline errors should clear on change
    await expect(hostnameField.locator(".ui-field-error")).not.toBeVisible();
    await expect(ipField.locator(".ui-field-error")).not.toBeVisible();

    // Click Provision Server -> submit confirmation should open
    await registerModal.getByRole("button", { name: "Provision Server" }).click();
    const submitConfirmModal = page.locator(".ui-dialog-content", { hasText: "Konfirmasi Pendaftaran Server Node" });
    await expect(submitConfirmModal).toBeVisible();

    // Confirm creation
    await submitConfirmModal.getByRole("button", { name: "Daftarkan Sekarang" }).click();
    await expect(registerModal).not.toBeVisible();
    await expect(page.getByRole("cell", { name: "prod-api-sg-09" })).toBeVisible();
  });

  test("renders all 6 chart types across multiple telemetry categories on Overview Dashboard with table toggle", async ({ page }) => {
    // Navigate to Overview Dashboard
    await page.getByRole("link", { name: /Overview Dashboard/i }).click();
    await expect(page.getByRole("heading", { name: "Observability Fleet Telemetry Overview" })).toBeVisible();

    // Verify all 6 chart panels are present
    await expect(page.getByText("Throughput & Incident Ingestion")).toBeVisible();
    await expect(page.getByText("Ingress Volume vs P99 Latency")).toBeVisible();
    await expect(page.getByText("Gateway HTTP Status Codes")).toBeVisible();
    await expect(page.getByText("Regional Infrastructure Load")).toBeVisible();
    await expect(page.getByText("Cluster Storage Pool Distribution")).toBeVisible();
    await expect(page.getByText("Fleet Security & Threat Anomalies")).toBeVisible();

    // Verify all 6 charts render canvas elements
    const canvases = page.locator(".ui-chart canvas");
    await expect(canvases).toHaveCount(6);

    // Verify table toggle functionality on a chart
    const toggleBtns = page.getByRole("button", { name: "Tampilkan tabel data" });
    await expect(toggleBtns.first()).toBeVisible();
    await toggleBtns.first().click();

    // Now table should be visible inside that chart
    const chartTable = page.locator(".ui-chart-table");
    await expect(chartTable.first()).toBeVisible();

    // Toggle back to chart
    const chartToggleBtn = page.getByRole("button", { name: "Tampilkan grafik" });
    await expect(chartToggleBtn.first()).toBeVisible();
    await chartToggleBtn.first().click();
    await expect(chartTable.first()).not.toBeVisible();

    // Take screenshot of the multi-chart dashboard
    await page.screenshot({ path: "tests/e2e/overview-multi-charts.png", fullPage: true });
  });
});
