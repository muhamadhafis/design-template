import * as React from "react";
import { Field } from "../../../../registry/react/field";
import { Input } from "../../../../registry/react/input";
import { Select, CascadingSelect } from "../../../../registry/react/select";
import { Switch } from "../../../../registry/react/switch";
import { RadioGroup } from "../../../../registry/react/radio";
import { Checkbox } from "../../../../registry/react/checkbox";
import { Button, type UiSize } from "../../../../registry/react/button";

interface AlertsViewProps {
  size: UiSize;
  onSaveRule: (ruleName: string) => void;
}

const CLUSTER_HIERARCHY: Record<
  string,
  { label: string; clusters: Record<string, { label: string; services: Array<{ value: string; label: string }> }> }
> = {
  "ap-southeast-1": {
    label: "AP-Southeast (Singapore)",
    clusters: {
      "sg-prod-alpha": {
        label: "Alpha Production Cluster",
        services: [
          { value: "api-gateway", label: "API Gateway" },
          { value: "auth-svc", label: "Authentication Service" },
          { value: "billing-worker", label: "Billing Queue Worker" },
        ],
      },
      "sg-staging": {
        label: "Staging Cluster",
        services: [{ value: "api-gateway", label: "API Gateway" }],
      },
    },
  },
  "us-east-1": {
    label: "US-East (N. Virginia)",
    clusters: {
      "us-prod-primary": {
        label: "Primary Database & Vault",
        services: [
          { value: "postgres-primary", label: "Postgres Primary DB" },
          { value: "backup-daemon", label: "Backup Vault Daemon" },
        ],
      },
    },
  },
};

export function AlertsView({ size, onSaveRule }: AlertsViewProps) {
  const [ruleName, setRuleName] = React.useState("High Memory & CPU Throttle");
  const [threshold, setThreshold] = React.useState("85");
  const [evalWindow, setEvalWindow] = React.useState("5m");
  const [clusterTarget, setClusterTarget] = React.useState<Record<string, string>>({
    region: "ap-southeast-1",
    cluster: "sg-prod-alpha",
    service: "api-gateway",
  });

  // Channel toggles
  const [slackEnabled, setSlackEnabled] = React.useState(true);
  const [pagerDutyEnabled, setPagerDutyEnabled] = React.useState(true);
  const [emailEnabled, setEmailEnabled] = React.useState(false);
  const [autoDrain, setAutoDrain] = React.useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveRule(ruleName);
  };

  return (
    <div className="sc-view-container">
      <div className="sc-panel">
        <h2 className="sc-panel-title">Automated Alerting & Remediation Rules</h2>
        <p className="sc-panel-subtitle">Define anomaly thresholds, target services, and notification broadcast channels</p>

        <form onSubmit={handleSubmit} style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="ui-grid" data-cols="2">
            <Field label="Rule Display Name" required>
              <Input
                size={size}
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                placeholder="e.g. Memory Spike Alert"
                required
              />
            </Field>

            <Field label="Threshold Value (% Resource Saturation)" required>
              <Input
                size={size}
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="85"
                min="1"
                max="100"
                required
              />
            </Field>
          </div>

          <Field label="Target Infrastructure Scope (Cascading Hierarchy)">
            <CascadingSelect
              size={size}
              value={clusterTarget}
              onValueChange={setClusterTarget}
              levels={[
                {
                  key: "region",
                  label: "Region",
                  getOptions: () =>
                    Object.entries(CLUSTER_HIERARCHY).map(([val, item]) => ({
                      value: val,
                      label: item.label,
                    })),
                },
                {
                  key: "cluster",
                  label: "Cluster",
                  getOptions: (vals) => {
                    const reg = CLUSTER_HIERARCHY[vals.region];
                    if (!reg) return [];
                    return Object.entries(reg.clusters).map(([val, item]) => ({
                      value: val,
                      label: item.label,
                    }));
                  },
                },
                {
                  key: "service",
                  label: "Target Microservice",
                  getOptions: (vals) => {
                    const reg = CLUSTER_HIERARCHY[vals.region];
                    const clus = reg?.clusters[vals.cluster];
                    return clus?.services ?? [];
                  },
                },
              ]}
            />
          </Field>

          <Field label="Evaluation Sliding Window">
            <RadioGroup
              size={size}
              value={evalWindow}
              onValueChange={setEvalWindow}
              orientation="horizontal"
              options={[
                { value: "1m", label: "1 Minute (Aggressive)" },
                { value: "5m", label: "5 Minutes (Standard)" },
                { value: "15m", label: "15 Minutes (Damped)" },
              ]}
            />
          </Field>

          <div className="sc-panel" style={{ backgroundColor: "var(--ui-surface)", border: "1px solid var(--ui-border)" }}>
            <h4 style={{ margin: "0 0 1rem 0", fontSize: "var(--ui-text-md)" }}>
              Broadcast Channels & Remediation
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: "var(--ui-text-sm)" }}>Slack #devops-critical Webhook</div>
                  <div style={{ color: "var(--ui-muted-fg)", fontSize: "var(--ui-text-xs)" }}>Immediate notification with graph snapshots</div>
                </div>
                <Switch checked={slackEnabled} onCheckedChange={setSlackEnabled} size={size} />
              </label>

              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: "var(--ui-text-sm)" }}>PagerDuty On-Call Dispatch</div>
                  <div style={{ color: "var(--ui-muted-fg)", fontSize: "var(--ui-text-xs)" }}>P1 urgent incident paging for duty engineers</div>
                </div>
                <Switch checked={pagerDutyEnabled} onCheckedChange={setPagerDutyEnabled} size={size} />
              </label>

              <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: "var(--ui-text-sm)" }}>Email Digest (Operations Group)</div>
                  <div style={{ color: "var(--ui-muted-fg)", fontSize: "var(--ui-text-xs)" }}>Summary email sent at incident resolution</div>
                </div>
                <Switch checked={emailEnabled} onCheckedChange={setEmailEnabled} size={size} />
              </label>

              <div style={{ paddingTop: "0.5rem", borderTop: "1px solid var(--ui-border)" }}>
                <Checkbox
                  label="Automated Remediation: Drain & isolate degraded node automatically"
                  checked={autoDrain}
                  onChange={(e) => setAutoDrain(e.target.checked)}
                  size={size}
                />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
            <Button type="submit" variant="solid" size="md">
              Save Alert Rule Configuration
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
