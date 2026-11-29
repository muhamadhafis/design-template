export interface ServerNode {
  id: string;
  name: string;
  ip: string;
  region: string;
  provider?: "AWS" | "GCP" | "Azure" | "Equinix";
  cpu: number;
  memory: number;
  latency: number;
  cost: number;
  status: "online" | "degraded" | "offline";
  uptime: string;
}

export interface EdgeGateway {
  id: string;
  name: string;
  host: string;
  region: string;
  provider: "Cloudflare Ingress" | "Envoy / AWS ALB" | "Fastly Edge" | "Kong API Gateway";
  sslStatus: "valid" | "expiring_soon" | "renewed";
  sslExpiryDays: number;
  wafEnabled: boolean;
  rateLimitRps: number;
  quicEnabled: boolean;
  throughputRps: number;
  latencyMs: number;
}

export interface DeploymentItem {
  id: string;
  name: string;
  version: string;
  namespace: string;
  replicas: string;
  status: "active" | "canary" | "rollback" | "pending";
  canaryPercent: number;
  lastDeployed: string;
  manifestName: string;
}

export interface OperatorProfile {
  id: string;
  name: string;
  role: string;
  email: string;
  initials: string;
  avatarColor: string;
  twoFactor: boolean;
  clusterRole: "ClusterAdmin" | "SecOpsAuditor" | "PlatformEngineer";
  lastActive: string;
  apiKey: string;
}

export interface RbacRule {
  id: string;
  role: string;
  namespace: string;
  resources: string;
  verbs: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: "critical" | "warning" | "info";
  service: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: "INFO" | "WARN" | "ERROR";
  service: string;
  message: string;
}

export interface TelemetrySnapshot {
  rps: number;
  p99Latency: number;
  cpuLoad: number;
  errorRate: number;
  chartLabels: string[];
  trafficRps: number[];
  errorCount: number[];
  p99History?: number[];
  ingressKps?: number[];
}

export const INITIAL_NODES: ServerNode[] = [
  { id: "node-1", name: "prod-api-sg-01", ip: "10.0.1.14", region: "ap-southeast-1", provider: "AWS", cpu: 42, memory: 68, latency: 18, cost: 120, status: "online", uptime: "99.98%" },
  { id: "node-2", name: "prod-api-sg-02", ip: "10.0.1.15", region: "ap-southeast-1", provider: "AWS", cpu: 55, memory: 74, latency: 22, cost: 120, status: "online", uptime: "99.95%" },
  { id: "node-3", name: "prod-worker-jkt-01", ip: "10.2.4.9", region: "ap-southeast-3", provider: "GCP", cpu: 88, memory: 91, latency: 64, cost: 80, status: "degraded", uptime: "98.40%" },
  { id: "node-4", name: "prod-db-us-01", ip: "172.16.8.21", region: "us-east-1", provider: "AWS", cpu: 38, memory: 82, latency: 145, cost: 450, status: "online", uptime: "99.99%" },
  { id: "node-5", name: "prod-worker-us-02", ip: "172.16.8.22", region: "us-east-1", provider: "AWS", cpu: 0, memory: 0, latency: 0, cost: 80, status: "offline", uptime: "94.20%" },
  { id: "node-6", name: "staging-api-jkt", ip: "10.2.1.8", region: "ap-southeast-3", provider: "GCP", cpu: 19, memory: 45, latency: 24, cost: 40, status: "online", uptime: "99.80%" },
  { id: "node-7", name: "prod-cache-eu-01", ip: "10.4.1.5", region: "eu-central-1", provider: "Azure", cpu: 31, memory: 62, latency: 180, cost: 95, status: "online", uptime: "99.92%" },
  { id: "node-8", name: "backup-vault-us", ip: "172.16.9.11", region: "us-east-1", provider: "AWS", cpu: 12, memory: 39, latency: 150, cost: 65, status: "online", uptime: "99.99%" },
  { id: "node-9", name: "ingress-proxy-sg", ip: "10.0.1.2", region: "ap-southeast-1", provider: "AWS", cpu: 48, memory: 52, latency: 12, cost: 140, status: "online", uptime: "99.99%" },
  { id: "node-10", name: "auth-service-jkt", ip: "10.2.2.4", region: "ap-southeast-3", provider: "GCP", cpu: 62, memory: 71, latency: 32, cost: 110, status: "online", uptime: "99.91%" },
  { id: "node-11", name: "analytics-stream-eu", ip: "10.4.2.19", region: "eu-central-1", provider: "Azure", cpu: 77, memory: 84, latency: 165, cost: 230, status: "degraded", uptime: "99.12%" },
  { id: "node-12", name: "search-cluster-us", ip: "172.16.12.8", region: "us-east-1", provider: "AWS", cpu: 34, memory: 58, latency: 138, cost: 310, status: "online", uptime: "99.97%" },
  { id: "node-13", name: "ml-inference-metal-01", ip: "192.168.10.2", region: "us-west-1", provider: "Equinix", cpu: 89, memory: 94, latency: 120, cost: 680, status: "online", uptime: "99.85%" },
  { id: "node-14", name: "cdn-origin-sg", ip: "10.0.3.11", region: "ap-southeast-1", provider: "AWS", cpu: 27, memory: 46, latency: 15, cost: 115, status: "online", uptime: "99.99%" },
  { id: "node-15", name: "event-bus-kafka-jkt", ip: "10.2.6.14", region: "ap-southeast-3", provider: "GCP", cpu: 53, memory: 76, latency: 28, cost: 260, status: "online", uptime: "99.94%" },
  { id: "node-16", name: "disaster-recovery-eu", ip: "10.4.8.99", region: "eu-central-1", provider: "Azure", cpu: 5, memory: 22, latency: 195, cost: 90, status: "online", uptime: "100.0%" },
];

export const INITIAL_GATEWAYS: EdgeGateway[] = [
  { id: "gw-1", name: "edge-ingress-apac", host: "api.sg.cloudops.internal", region: "ap-southeast-1", provider: "Cloudflare Ingress", sslStatus: "valid", sslExpiryDays: 82, wafEnabled: true, rateLimitRps: 5000, quicEnabled: true, throughputRps: 18400, latencyMs: 14 },
  { id: "gw-2", name: "edge-ingress-us", host: "api.us.cloudops.internal", region: "us-east-1", provider: "Envoy / AWS ALB", sslStatus: "valid", sslExpiryDays: 140, wafEnabled: true, rateLimitRps: 8000, quicEnabled: true, throughputRps: 22100, latencyMs: 24 },
  { id: "gw-3", name: "edge-ingress-eu", host: "api.eu.cloudops.internal", region: "eu-central-1", provider: "Fastly Edge", sslStatus: "expiring_soon", sslExpiryDays: 11, wafEnabled: false, rateLimitRps: 3000, quicEnabled: false, throughputRps: 9200, latencyMs: 38 },
  { id: "gw-4", name: "edge-gateway-jkt", host: "jkt.ingress.cloudops.internal", region: "ap-southeast-3", provider: "Kong API Gateway", sslStatus: "valid", sslExpiryDays: 64, wafEnabled: true, rateLimitRps: 4500, quicEnabled: true, throughputRps: 12400, latencyMs: 19 },
];

export const INITIAL_DEPLOYMENTS: DeploymentItem[] = [
  { id: "dep-1", name: "api-gateway-service", version: "v2.8.4", namespace: "production", replicas: "12 / 12", status: "active", canaryPercent: 0, lastDeployed: "3 hours ago", manifestName: "production-helm-values.yaml" },
  { id: "dep-2", name: "auth-oauth-provider", version: "v3.1.0-rc2", namespace: "identity", replicas: "6 / 6", status: "canary", canaryPercent: 25, lastDeployed: "35 mins ago", manifestName: "canary-oauth-deployment.yaml" },
  { id: "dep-3", name: "telemetry-pipeline-worker", version: "v1.14.9", namespace: "observability", replicas: "8 / 8", status: "active", canaryPercent: 0, lastDeployed: "1 day ago", manifestName: "kafka-pipeline-manifest.yaml" },
  { id: "dep-4", name: "billing-settlement-engine", version: "v2.0.1", namespace: "finance", replicas: "4 / 4", status: "active", canaryPercent: 0, lastDeployed: "4 days ago", manifestName: "billing-helm-chart.yaml" },
];

export const INITIAL_OPERATORS: OperatorProfile[] = [
  { id: "op-1", name: "Siti Rahma", role: "Lead DevOps & SRE Engineer", email: "siti.rahma@cloudops.internal", initials: "SR", avatarColor: "var(--ui-primary)", twoFactor: true, clusterRole: "ClusterAdmin", lastActive: "Active now", apiKey: "live_sec_token_94827103a8f" },
  { id: "op-2", name: "Budi Santoso", role: "Cluster Security Auditor", email: "budi.santoso@cloudops.internal", initials: "BS", avatarColor: "#2563eb", twoFactor: true, clusterRole: "SecOpsAuditor", lastActive: "14 mins ago", apiKey: "audit_readonly_82910fa49c1" },
  { id: "op-3", name: "Alex Turner", role: "Cloud Infrastructure Architect", email: "alex.turner@cloudops.internal", initials: "AT", avatarColor: "#059669", twoFactor: false, clusterRole: "PlatformEngineer", lastActive: "1 hour ago", apiKey: "infra_deploy_44910ea77b2" },
];

export const INITIAL_RBAC_RULES: RbacRule[] = [
  { id: "rbac-1", role: "ClusterAdmin", namespace: "* (All)", resources: "pods, services, deployments, secrets", verbs: "*" },
  { id: "rbac-2", role: "SecOpsAuditor", namespace: "identity, security", resources: "auditlogs, certificates, policies", verbs: "get, list, watch" },
  { id: "rbac-3", role: "PlatformEngineer", namespace: "production, staging", resources: "deployments, statefulsets, configmaps", verbs: "create, update, patch, get" },
  { id: "rbac-4", role: "ObservabilityAgent", namespace: "observability", resources: "metrics, logs, traces", verbs: "get, list, watch, create" },
];

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: "inc-101",
    title: "High Memory Threshold (91%) on prod-worker-jkt-01",
    severity: "warning",
    service: "queue-worker",
    timestamp: "2 mins ago",
    acknowledged: true,
  },
  {
    id: "inc-102",
    title: "Instance Unreachable: prod-worker-us-02 healthcheck timeout",
    severity: "critical",
    service: "batch-worker",
    timestamp: "8 mins ago",
    acknowledged: true,
  },
  {
    id: "inc-103",
    title: "SSL Certificate Expiring in 11 Days: edge-ingress-eu",
    severity: "warning",
    service: "edge-tls",
    timestamp: "25 mins ago",
    acknowledged: false,
  },
];

export const INITIAL_LOGS: SystemLog[] = [
  { id: "l-1", timestamp: "10:02:40", level: "INFO", service: "api-gateway", message: "POST /v1/telemetry/ingest - 200 OK (14ms)" },
  { id: "l-2", timestamp: "10:02:37", level: "WARN", service: "queue-worker", message: "Job processing latency spike: 4200ms on queue 'events'" },
  { id: "l-3", timestamp: "10:02:29", level: "ERROR", service: "auth-service", message: "OAuth token validation failed: Signature expired" },
  { id: "l-4", timestamp: "10:02:18", level: "INFO", service: "billing-worker", message: "Stripe webhook received: invoice.paid for cust_9824" },
  { id: "l-5", timestamp: "10:02:05", level: "WARN", service: "cache-node", message: "Redis memory fragmentation ratio reached 1.42" },
  { id: "l-6", timestamp: "10:01:52", level: "INFO", service: "api-gateway", message: "GET /v1/nodes/health - 200 OK (8ms)" },
  { id: "l-7", timestamp: "10:01:33", level: "ERROR", service: "storage-daemon", message: "S3 multipart upload timeout for artifact-dump-2921.tar.gz" },
  { id: "l-8", timestamp: "10:01:10", level: "INFO", service: "cluster-scaler", message: "HorizontalPodAutoscaler: Desired replicas steady at 16" },
];

export const INITIAL_TELEMETRY: TelemetrySnapshot = {
  rps: 48290,
  p99Latency: 28,
  cpuLoad: 49.5,
  errorRate: 0.04,
  chartLabels: ["10:00", "10:01", "10:02", "10:03", "10:04", "10:05", "10:06"],
  trafficRps: [42100, 43800, 46200, 45100, 47900, 48290, 49100],
  errorCount: [12, 18, 14, 9, 22, 19, 15],
  p99History: [24, 26, 25, 29, 28, 27, 30],
  ingressKps: [42, 44, 46, 45, 48, 48, 49],
};

// Observability Multi-Category Telemetry Constants
export const GATEWAY_HTTP_STATUS_DISTRIBUTION = {
  labels: ["Edge Ingress", "Auth Gateway", "Service Mesh", "Egress NAT", "Public CDN"],
  datasets: [
    { label: "2xx Success", data: [4250, 3120, 5800, 2400, 6890] },
    { label: "3xx Redirect", data: [310, 180, 220, 80, 540] },
    { label: "4xx Client Error", data: [142, 98, 160, 45, 210] },
    { label: "5xx Server Error", data: [18, 12, 34, 8, 15] },
  ],
};

export const REGIONAL_RESOURCE_ALLOCATION = {
  labels: ["Singapore (AWS)", "Jakarta (GCP)", "N. Virginia (AWS)", "Frankfurt (Azure)"],
  datasets: [
    { label: "CPU Load (%)", data: [68, 78, 54, 41] },
    { label: "Memory Saturation (%)", data: [74, 82, 62, 50] },
  ],
};

export const STORAGE_TIER_ALLOCATION = {
  labels: ["NVMe Cache Tier", "Standard Block SSD", "Object Store (S3)", "Glacier Cold Archive"],
  datasets: [
    {
      label: "Storage Allocation",
      data: [38, 32, 20, 10],
    },
  ],
};

export const SECOPS_FLEET_INCIDENTS = {
  labels: ["DDoS / L7 Spikes", "TLS Expiry Warning", "Pod CrashLoop", "High Memory OOM", "Unauthorized Probe"],
  datasets: [
    {
      label: "Mitigated Anomalies",
      data: [24, 8, 15, 6, 12],
    },
  ],
};

export function getNextTelemetryTick(prev: TelemetrySnapshot): TelemetrySnapshot {
  const delta = (Math.random() - 0.48) * 1200;
  const nextRps = Math.max(38000, Math.round(prev.rps + delta));
  const nextLatency = Math.max(16, Math.min(85, Math.round(prev.p99Latency + (Math.random() - 0.49) * 4)));
  const nextCpu = Math.max(25, Math.min(85, Number((prev.cpuLoad + (Math.random() - 0.5) * 2.2).toFixed(1))));
  const nextErrorRate = Math.max(0.01, Math.min(0.25, Number((prev.errorRate + (Math.random() - 0.5) * 0.02).toFixed(2))));

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  const nextLabels = [...prev.chartLabels.slice(1), timeStr];
  const nextTraffic = [...prev.trafficRps.slice(1), nextRps];
  const nextErrors = [...prev.errorCount.slice(1), Math.max(2, Math.round(nextErrorRate * 300 + Math.random() * 8))];
  const nextP99 = [...(prev.p99History?.slice(1) ?? [26, 25, 29, 28, 27, 30]), nextLatency];
  const nextIngressK = [...(prev.ingressKps?.slice(1) ?? [44, 46, 45, 48, 48, 49]), Math.round(nextRps / 1000)];

  return {
    rps: nextRps,
    p99Latency: nextLatency,
    cpuLoad: nextCpu,
    errorRate: nextErrorRate,
    chartLabels: nextLabels,
    trafficRps: nextTraffic,
    errorCount: nextErrors,
    p99History: nextP99,
    ingressKps: nextIngressK,
  };
}

// Storage helpers
export function loadPersistedState<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = window.localStorage.getItem(`cloudops_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function savePersistedState<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`cloudops_${key}`, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function clearPersistedState(): void {
  if (typeof window === "undefined") return;
  try {
    const keys = ["nodes", "gateways", "deployments", "operators", "incidents"];
    keys.forEach((k) => window.localStorage.removeItem(`cloudops_${k}`));
  } catch {
    // ignore
  }
}
