import * as React from "react";
import {
  AppShell,
  SidebarGroup,
  SidebarLink,
  SidebarSubmenu,
  SidebarSublink,
  SidebarFooter,
} from "../../../registry/react/app-shell";
import { Button, type UiColor, type UiSize } from "../../../registry/react/button";
import { Badge } from "../../../registry/react/badge";
import { Switch } from "../../../registry/react/switch";
import { Select } from "../../../registry/react/select";
import { Toast, ToastProvider, type ToastItem } from "../../../registry/react/toast";
import { Skeleton } from "../../../registry/react/skeleton";

import {
  IconLogo,
  IconDashboard,
  IconServer,
  IconTerminal,
  IconBell,
  IconUser,
  IconLayers,
  IconChevronRight,
  IconGlobe,
  IconShield,
  IconFileText,
  IconRefresh,
} from "./components/icons";

export type ActiveTab =
  | "overview"
  | "nodes"
  | "gateways"
  | "deployments"
  | "logs"
  | "alerts"
  | "governance"
  | "catalog";

const BREADCRUMBS: Record<
  ActiveTab,
  { group: string; subgroup: string; title: string }
> = {
  overview: { group: "Observability Suite", subgroup: "Live Telemetry", title: "Overview Dashboard" },
  logs: { group: "Observability Suite", subgroup: "Live Telemetry", title: "Logs & Telemetry" },
  alerts: { group: "Observability Suite", subgroup: "Live Telemetry", title: "Alerting Rules" },
  nodes: { group: "Infrastructure Fleet", subgroup: "Compute Fleet", title: "Cluster Nodes" },
  gateways: { group: "Infrastructure Fleet", subgroup: "Compute Fleet", title: "Edge Gateways" },
  deployments: { group: "Infrastructure Fleet", subgroup: "Workloads", title: "Deployments & Manifests" },
  governance: { group: "Security & Governance", subgroup: "Identity & Access", title: "IAM & Compliance" },
  catalog: { group: "Design System", subgroup: "Component System", title: "Component Catalog" },
};

import {
  INITIAL_NODES,
  INITIAL_GATEWAYS,
  INITIAL_DEPLOYMENTS,
  INITIAL_OPERATORS,
  INITIAL_RBAC_RULES,
  INITIAL_INCIDENTS,
  INITIAL_LOGS,
  INITIAL_TELEMETRY,
  getNextTelemetryTick,
  loadPersistedState,
  savePersistedState,
  clearPersistedState,
  type ServerNode,
  type EdgeGateway,
  type DeploymentItem,
  type OperatorProfile,
  type RbacRule,
  type Incident,
  type SystemLog,
  type TelemetrySnapshot,
} from "./data/mockMonitoring";

import { AuthView } from "./views/AuthView";
import { OverviewView } from "./views/OverviewView";
import { NodesView } from "./views/NodesView";
import { GatewaysView } from "./views/GatewaysView";
import { DeploymentsView } from "./views/DeploymentsView";
import { LogsView } from "./views/LogsView";
import { AlertsView } from "./views/AlertsView";
import { GovernanceView } from "./views/GovernanceView";

const CatalogView = React.lazy(() => import("./views/CatalogView"));

const ACCENTS: UiColor[] = ["default", "blue", "green", "yellow"];
const SIZES: UiSize[] = ["xs", "sm", "md", "lg", "xl"];

export function App() {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [accent, setAccent] = React.useState<UiColor>("default");
  const [size, setSize] = React.useState<UiSize>("md");
  const [activeTab, setActiveTab] = React.useState<ActiveTab>("overview");
  const [livePolling, setLivePolling] = React.useState(true);

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("sre_auth") === "true";
  });

  // Enterprise telemetry and resource state with local storage persistence
  const [telemetry, setTelemetry] = React.useState<TelemetrySnapshot>(INITIAL_TELEMETRY);
  const [nodes, setNodes] = React.useState<ServerNode[]>(() =>
    loadPersistedState("nodes", INITIAL_NODES)
  );
  const [gateways, setGateways] = React.useState<EdgeGateway[]>(() =>
    loadPersistedState("gateways", INITIAL_GATEWAYS)
  );
  const [deployments, setDeployments] = React.useState<DeploymentItem[]>(() =>
    loadPersistedState("deployments", INITIAL_DEPLOYMENTS)
  );
  const [operators, setOperators] = React.useState<OperatorProfile[]>(() =>
    loadPersistedState("operators", INITIAL_OPERATORS)
  );
  const [rbacRules] = React.useState<RbacRule[]>(INITIAL_RBAC_RULES);
  const [incidents, setIncidents] = React.useState<Incident[]>(() =>
    loadPersistedState("incidents", INITIAL_INCIDENTS)
  );
  const [logs] = React.useState<SystemLog[]>(INITIAL_LOGS);
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  // Apply Theme & Accent to document element
  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  React.useEffect(() => {
    if (accent === "default") {
      document.documentElement.removeAttribute("data-accent");
    } else {
      document.documentElement.setAttribute("data-accent", accent);
    }
  }, [accent]);

  // Live Polling Timer (4-second sliding window)
  React.useEffect(() => {
    if (!livePolling || !isAuthenticated) return;
    const interval = setInterval(() => {
      setTelemetry((prev) => getNextTelemetryTick(prev));
    }, 4000);
    return () => clearInterval(interval);
  }, [livePolling, isAuthenticated]);

  const addToast = (item: Omit<ToastItem, "id" | "open">) => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { ...item, id, open: true }]);
  };

  const handleToastClose = (id: string) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, open: false } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 220);
  };

  const handleLoginSuccess = (email: string) => {
    sessionStorage.setItem("sre_auth", "true");
    setIsAuthenticated(true);
    addToast({
      title: "Autentikasi Berhasil",
      description: `Selamat datang di CloudOps Platform, ${email}`,
      variant: "success",
      duration: 3500,
    });
  };

  const handleLogout = () => {
    sessionStorage.removeItem("sre_auth");
    setIsAuthenticated(false);
    addToast({
      title: "Sesi Berakhir",
      description: "Anda telah keluar dari CloudOps Dashboard.",
      variant: "default",
      duration: 3000,
    });
  };

  const handleResetDemoData = () => {
    clearPersistedState();
    setNodes(INITIAL_NODES);
    setGateways(INITIAL_GATEWAYS);
    setDeployments(INITIAL_DEPLOYMENTS);
    setOperators(INITIAL_OPERATORS);
    setIncidents(INITIAL_INCIDENTS);
    addToast({
      title: "Demo State Direset",
      description: "Seluruh data node, gateway, dan deployment dikembalikan ke awal.",
      variant: "default",
      duration: 3000,
    });
  };

  const handleAcknowledgeIncident = (id: string) => {
    setIncidents((prev) => {
      const next = prev.map((inc) => (inc.id === id ? { ...inc, acknowledged: true } : inc));
      savePersistedState("incidents", next);
      return next;
    });
    addToast({
      title: "Incident Acknowledged",
      description: `Incident ${id} assigned to on-call duty engineer.`,
      variant: "default",
      duration: 3500,
    });
  };

  const handleRebootNode = (id: string) => {
    setNodes((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, status: "degraded" as const, cpu: 95 } : n));
      savePersistedState("nodes", next);
      return next;
    });
    addToast({
      title: "Node Reboot Dispatched",
      description: `Reboot signal sent to node ${id}. Ingress rerouted.`,
      variant: "destructive",
      duration: 4000,
    });

    setTimeout(() => {
      setNodes((prev) => {
        const next = prev.map((n) => (n.id === id ? { ...n, status: "online" as const, cpu: 28, latency: 18 } : n));
        savePersistedState("nodes", next);
        return next;
      });
      addToast({
        title: "Node Operational",
        description: `Node ${id} successfully rebooted and passed health checks.`,
        variant: "success",
        duration: 3500,
      });
    }, 3000);
  };

  const handleAddNode = (newNode: ServerNode) => {
    setNodes((prev) => {
      const next = [newNode, ...prev];
      savePersistedState("nodes", next);
      return next;
    });
    addToast({
      title: "New Node Provisioned",
      description: `Server ${newNode.name} registered in cluster ${newNode.region}.`,
      variant: "success",
      duration: 3500,
    });
  };

  const handleBulkOnline = (ids: string[]) => {
    setNodes((prev) => {
      const next = prev.map((n) => (ids.includes(n.id) ? { ...n, status: "online" as const, cpu: 32 } : n));
      savePersistedState("nodes", next);
      return next;
    });
    addToast({
      title: "Bulk Update Applied",
      description: `${ids.length} nodes successfully marked as Online.`,
      variant: "default",
      duration: 3000,
    });
  };

  const handleToggleWaf = (id: string, enabled: boolean) => {
    setGateways((prev) => {
      const next = prev.map((g) => (g.id === id ? { ...g, wafEnabled: enabled } : g));
      savePersistedState("gateways", next);
      return next;
    });
    addToast({
      title: enabled ? "WAF Protection Activated" : "WAF Bypass Mode",
      description: `Gateway ${id} WAF rules updated.`,
      variant: enabled ? "success" : "default",
      duration: 3000,
    });
  };

  const handlePurgeCache = (name: string, mode: string) => {
    addToast({
      title: "Cache Invalidation Dispatched",
      description: `Purging edge cache (${mode}) on gateway: ${name}.`,
      variant: "success",
      duration: 4000,
    });
  };

  const handlePromoteCanary = (id: string) => {
    setDeployments((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, status: "active" as const, canaryPercent: 100 } : d));
      savePersistedState("deployments", next);
      return next;
    });
    addToast({
      title: "Canary Rollout Completed",
      description: `Deployment promoted to 100% stable traffic.`,
      variant: "success",
      duration: 3500,
    });
  };

  const handleRollback = (id: string) => {
    setDeployments((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, status: "rollback" as const, canaryPercent: 0 } : d));
      savePersistedState("deployments", next);
      return next;
    });
    addToast({
      title: "Deployment Rolled Back",
      description: `Traffic reverted to previous stable replica revision.`,
      variant: "destructive",
      duration: 4000,
    });
  };

  const handleRotateApiKey = (operatorId: string, newKey: string) => {
    setOperators((prev) => {
      const next = prev.map((op) => (op.id === operatorId ? { ...op, apiKey: newKey } : op));
      savePersistedState("operators", next);
      return next;
    });
    addToast({
      title: "API Token Berhasil Dirotasi",
      description: `Token cluster baru telah diaktifkan untuk operator ${operatorId}.`,
      variant: "success",
      duration: 4000,
    });
  };

  const handleSaveAlertRule = (ruleName: string) => {
    addToast({
      title: "Alert Rules Updated",
      description: `Rule "${ruleName}" successfully compiled and deployed to telemetry nodes.`,
      variant: "success",
      duration: 4000,
    });
  };

  const unacknowledgedCount = incidents.filter((i) => !i.acknowledged).length;
  const currentBreadcrumb = BREADCRUMBS[activeTab] || BREADCRUMBS.overview;

  // Render Auth Gateway if not authenticated
  if (!isAuthenticated) {
    return (
      <ToastProvider>
        <AuthView
          size={size}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
          onLoginSuccess={handleLoginSuccess}
        />
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            open={Boolean(toast.open)}
            onOpenChange={(open) => {
              if (!open) {
                handleToastClose(toast.id);
              }
            }}
            variant={toast.variant}
            title={toast.title}
            description={toast.description}
            duration={toast.duration}
          />
        ))}
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <AppShell
        className="sc-shell-app"
        topbar={
          <div className="sc-topbar">
            {/* Sisi Kiri: Breadcrumb Path Fitur + Status Badge + Switch Notifikasi */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0, whiteSpace: "nowrap" }}>
              <nav
                aria-label="Breadcrumb navigation"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  fontSize: "var(--ui-text-sm)",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                }}
              >
                <span className="sc-breadcrumb-ancestor" style={{ color: "var(--ui-muted-fg)", fontWeight: 500 }}>
                  {currentBreadcrumb.group}
                </span>
                <span className="sc-breadcrumb-ancestor" style={{ color: "var(--ui-muted-fg)", display: "inline-flex", alignItems: "center" }}>
                  <IconChevronRight size={13} />
                </span>
                <span className="sc-breadcrumb-ancestor" style={{ color: "var(--ui-muted-fg)", fontWeight: 500 }}>
                  {currentBreadcrumb.subgroup}
                </span>
                <span style={{ color: "var(--ui-muted-fg)", display: "inline-flex", alignItems: "center" }}>
                  <IconChevronRight size={13} />
                </span>
                <strong style={{ color: "var(--ui-fg)", fontWeight: 600 }}>
                  {currentBreadcrumb.title}
                </strong>
              </nav>

              <Badge variant="success" size="sm" dot>
                All Systems Normal
              </Badge>

              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                <Switch
                  id="sc-switch-demo"
                  checked={livePolling}
                  onCheckedChange={setLivePolling}
                />
                <span style={{ fontSize: "var(--ui-text-xs)", fontWeight: 500, whiteSpace: "nowrap" }}>
                  {livePolling ? "Notifikasi Aktif" : "Notifikasi Nonaktif"}
                </span>
              </label>
            </div>

            {/* Sisi Kanan: Reset Demo Data + Size: md + Tema & Aksen */}
            <div className="sc-controls" style={{ marginLeft: "auto", flexShrink: 0, whiteSpace: "nowrap" }}>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetDemoData}
                title="Reset seluruh simulasi data demo"
              >
                <IconRefresh size={13} style={{ marginRight: "0.35rem" }} />
                Reset Data
              </Button>

              <Select
                size="sm"
                value={size}
                onValueChange={(v) => setSize(v as UiSize)}
                options={SIZES.map((s) => ({ value: s, label: `Size: ${s}` }))}
              />

              <Button
                variant="outline"
                size="sm"
                onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              >
                {theme === "light" ? "Dark Mode" : "Light Mode"}
              </Button>

              {ACCENTS.map((c) => (
                <Button
                  key={c}
                  size="xs"
                  variant={accent === c ? "solid" : "outline"}
                  color={c}
                  onClick={() => setAccent(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
          </div>
        }
        sidebar={
          <>
            <SidebarGroup label="Observability Suite">
              <SidebarSubmenu
                label="Live Telemetry"
                icon={<IconDashboard />}
                defaultOpen={true}
              >
                <SidebarSublink
                  active={activeTab === "overview"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("overview");
                  }}
                >
                  Overview Dashboard
                </SidebarSublink>
                <SidebarSublink
                  active={activeTab === "logs"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("logs");
                  }}
                >
                  Logs & Telemetry
                </SidebarSublink>
                <SidebarSublink
                  active={activeTab === "alerts"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("alerts");
                  }}
                >
                  Alerting Rules ({unacknowledgedCount})
                </SidebarSublink>
              </SidebarSubmenu>
            </SidebarGroup>

            <SidebarGroup label="Infrastructure Fleet">
              <SidebarSubmenu
                label="Compute Fleet"
                icon={<IconServer />}
                defaultOpen={true}
              >
                <SidebarSublink
                  active={activeTab === "nodes"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("nodes");
                  }}
                >
                  Cluster Nodes ({nodes.length})
                </SidebarSublink>
                <SidebarSublink
                  active={activeTab === "gateways"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("gateways");
                  }}
                >
                  Edge Gateways ({gateways.length})
                </SidebarSublink>
              </SidebarSubmenu>

              <SidebarSubmenu
                label="Workloads"
                icon={<IconFileText />}
                defaultOpen={true}
              >
                <SidebarSublink
                  active={activeTab === "deployments"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("deployments");
                  }}
                >
                  Deployments & Manifests
                </SidebarSublink>
              </SidebarSubmenu>
            </SidebarGroup>

            <SidebarGroup label="Security & Governance">
              <SidebarSubmenu
                label="Identity & Access"
                icon={<IconShield />}
                defaultOpen={true}
              >
                <SidebarSublink
                  active={activeTab === "governance"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("governance");
                  }}
                >
                  IAM & Compliance
                </SidebarSublink>
              </SidebarSubmenu>
            </SidebarGroup>

            <SidebarGroup label="Design System">
              <SidebarSubmenu
                label="Component System"
                icon={<IconLayers />}
                defaultOpen={true}
              >
                <SidebarSublink
                  active={activeTab === "catalog"}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("catalog");
                  }}
                >
                  Component Catalog
                </SidebarSublink>
                <SidebarSublink
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab("catalog");
                    setTimeout(() => {
                      document.getElementById("sc-icons-gallery")?.scrollIntoView({ behavior: "smooth" });
                    }, 100);
                  }}
                >
                  Reusable SVG Icons
                </SidebarSublink>
              </SidebarSubmenu>
            </SidebarGroup>

            {/* Akun Operator di Sidebar Bottom */}
            <SidebarFooter>
              <div className="ui-sidebar-account">
                {/* Mode Collapsed: Hanya Icon Akun Terpusat (Klik Tidak Keluar) */}
                <div
                  className="ui-sidebar-account-icon"
                  title="Siti Rahma (SRE Lead)"
                  aria-label="Akun Operator: Siti Rahma (SRE Lead)"
                >
                  <IconUser size={20} />
                </div>

                {/* Mode Expanded: Teks Nama, Role, & Tombol Keluar (Icon Akun Disembunyikan) */}
                <div className="ui-sidebar-account-info">
                  <div style={{ display: "flex", flexDirection: "column", minWidth: 0, lineHeight: 1.25 }}>
                    <strong style={{ fontSize: "var(--ui-text-xs)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      Siti Rahma
                    </strong>
                    <span style={{ fontSize: "0.6875rem", color: "var(--ui-muted-fg)" }}>
                      SRE Lead
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    style={{ height: "1.75rem", padding: "0 0.5rem" }}
                    onClick={handleLogout}
                    title="Keluar ke Layar Login"
                  >
                    Keluar
                  </Button>
                </div>
              </div>
            </SidebarFooter>
          </>
        }
      >
        <main>
          {activeTab === "overview" && (
            <OverviewView
              size={size}
              telemetry={telemetry}
              incidents={incidents}
              onAcknowledgeIncident={handleAcknowledgeIncident}
              onNavigateToNodes={() => setActiveTab("nodes")}
            />
          )}

          {activeTab === "nodes" && (
            <NodesView
              size={size}
              nodes={nodes}
              onRebootNode={handleRebootNode}
              onAddNode={handleAddNode}
              onBulkOnline={handleBulkOnline}
            />
          )}

          {activeTab === "gateways" && (
            <GatewaysView
              size={size}
              gateways={gateways}
              onToggleWaf={handleToggleWaf}
              onPurgeCache={handlePurgeCache}
            />
          )}

          {activeTab === "deployments" && (
            <DeploymentsView
              size={size}
              deployments={deployments}
              onPromoteCanary={handlePromoteCanary}
              onRollback={handleRollback}
            />
          )}

          {activeTab === "logs" && <LogsView size={size} logs={logs} />}

          {activeTab === "alerts" && (
            <AlertsView size={size} onSaveRule={handleSaveAlertRule} />
          )}

          {activeTab === "governance" && (
            <GovernanceView
              size={size}
              operators={operators}
              rbacRules={rbacRules}
              onRotateApiKey={handleRotateApiKey}
            />
          )}

          {activeTab === "catalog" && (
            <React.Suspense
              fallback={
                <div style={{ padding: "2rem" }}>
                  <Skeleton height="3rem" width="40%" />
                  <Skeleton height="15rem" width="100%" />
                </div>
              }
            >
              <CatalogView size={size} />
            </React.Suspense>
          )}
        </main>
      </AppShell>

      {/* Global Toast Stack */}
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          open={Boolean(toast.open)}
          onOpenChange={(open) => {
            if (!open) {
              handleToastClose(toast.id);
            }
          }}
          variant={toast.variant}
          title={toast.title}
          description={toast.description}
          duration={toast.duration}
        />
      ))}
    </ToastProvider>
  );
}
