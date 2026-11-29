import * as React from "react";
import { StatCard } from "../../../../registry/react/stat-card";
import { Alert } from "../../../../registry/react/alert";
import { Button, type UiSize } from "../../../../registry/react/button";
import { UiChart } from "../../../../registry/react/chart";
import { Progress } from "../../../../registry/react/progress";
import { Badge } from "../../../../registry/react/badge";
import type { Incident, TelemetrySnapshot } from "../data/mockMonitoring";
import {
  GATEWAY_HTTP_STATUS_DISTRIBUTION,
  REGIONAL_RESOURCE_ALLOCATION,
  STORAGE_TIER_ALLOCATION,
  SECOPS_FLEET_INCIDENTS,
} from "../data/mockMonitoring";

interface OverviewViewProps {
  size: UiSize;
  telemetry: TelemetrySnapshot;
  incidents: Incident[];
  onAcknowledgeIncident: (id: string) => void;
  onNavigateToNodes: () => void;
}

export function OverviewView({
  size,
  telemetry,
  incidents,
  onAcknowledgeIncident,
  onNavigateToNodes,
}: OverviewViewProps) {
  const activeIncidents = incidents.filter((i) => !i.acknowledged);

  return (
    <div className="sc-view-container">
      {/* Overview View Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2 className="sc-panel-title">Observability Fleet Telemetry Overview</h2>
          <p className="sc-panel-subtitle">Real-time health, multi-category performance metrics, and global cluster diagnostics</p>
        </div>
      </div>

      {/* Active Incidents Banner */}
      {activeIncidents.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {activeIncidents.map((inc) => (
            <div key={inc.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ flex: 1 }}>
                <Alert
                  variant={inc.severity === "critical" ? "destructive" : "warning"}
                  title={`Active Incident: ${inc.title}`}
                  description={`Affected Service: ${inc.service} · Reported ${inc.timestamp}.`}
                />
              </div>
              <Button size="sm" variant="outline" onClick={() => onAcknowledgeIncident(inc.id)}>
                Acknowledge
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <Alert
          variant="default"
          title="All Systems Normal"
          description="No critical telemetry threshold breaches detected across active clusters."
        />
      )}

      {/* Top Telemetry Metric Cards */}
      <div className="ui-grid" data-cols="4">
        <StatCard
          label="Throughput (Req / min)"
          value={telemetry.rps.toLocaleString()}
          delta="+8.4%"
          trend="up"
          size={size}
        />
        <StatCard
          label="Avg Latency (p99)"
          value={`${telemetry.p99Latency} ms`}
          delta="-4.2%"
          trend="up"
          size={size}
        />
        <StatCard
          label="Cluster CPU Load"
          value={`${telemetry.cpuLoad}%`}
          delta="+2.1%"
          trend="down"
          size={size}
        />
        <StatCard
          label="Error Rate (HTTP 5xx)"
          value={`${telemetry.errorRate}%`}
          delta={telemetry.errorRate > 0.1 ? "+0.05%" : "-0.01%"}
          trend={telemetry.errorRate > 0.1 ? "down" : "up"}
          size={size}
        />
      </div>

      {/* Observability Multi-Category & Multi-Type Charts Grid */}
      <div className="ui-grid" data-cols="2" style={{ gap: "1.25rem" }}>
        {/* 1. Line Chart: Live Realtime Ingress & Error Rate */}
        <div className="sc-panel">
          <div className="sc-panel-header">
            <div>
              <h3 className="sc-panel-title">Throughput & Incident Ingestion</h3>
              <p className="sc-panel-subtitle">RPS time-series sliding window (live updated)</p>
            </div>
            <Badge variant="outline" size="sm">Realtime Line</Badge>
          </div>
          <UiChart
            type="line"
            lineStyle="curve"
            size={size}
            allowTableToggle
            labels={telemetry.chartLabels}
            datasets={[
              { label: "Requests / sec", data: telemetry.trafficRps },
              { label: "Error Spikes", data: telemetry.errorCount },
            ]}
          />
        </div>

        {/* 2. Combo Chart: Traffic Volume (Bar) vs P99 Latency (Line) */}
        <div className="sc-panel">
          <div className="sc-panel-header">
            <div>
              <h3 className="sc-panel-title">Ingress Volume vs P99 Latency</h3>
              <p className="sc-panel-subtitle">SLA correlation: Ingress volume (kReq/s) & Latency (ms)</p>
            </div>
            <Badge variant="outline" size="sm">Combo SLA</Badge>
          </div>
          <UiChart
            type="combo"
            lineStyle="curve"
            size={size}
            allowTableToggle
            labels={telemetry.chartLabels}
            datasets={[
              { label: "Throughput (kReq/s)", data: telemetry.ingressKps ?? [42, 44, 46, 45, 48, 48, 49], type: "bar" },
              { label: "P99 Latency (ms)", data: telemetry.p99History ?? [24, 26, 25, 29, 28, 27, 30], type: "line" },
            ]}
          />
        </div>

        {/* 3. Stacked-Bar Chart: Gateway Response Status Codes */}
        <div className="sc-panel">
          <div className="sc-panel-header">
            <div>
              <h3 className="sc-panel-title">Gateway HTTP Status Codes</h3>
              <p className="sc-panel-subtitle">Stacked status distribution (2xx, 3xx, 4xx, 5xx) per gateway</p>
            </div>
            <Badge variant="outline" size="sm">Stacked Bar</Badge>
          </div>
          <UiChart
            type="stacked-bar"
            orientation="vertical"
            size={size}
            allowTableToggle
            labels={GATEWAY_HTTP_STATUS_DISTRIBUTION.labels}
            datasets={GATEWAY_HTTP_STATUS_DISTRIBUTION.datasets}
          />
        </div>

        {/* 4. Horizontal Bar Chart: Regional Datacenter Utilization */}
        <div className="sc-panel">
          <div className="sc-panel-header">
            <div>
              <h3 className="sc-panel-title">Regional Infrastructure Load</h3>
              <p className="sc-panel-subtitle">CPU & Memory saturation across global datacenters</p>
            </div>
            <Button variant="ghost" size="xs" onClick={onNavigateToNodes}>
              View Nodes &rarr;
            </Button>
          </div>
          <UiChart
            type="bar"
            orientation="horizontal"
            valueSuffix="%"
            size={size}
            allowTableToggle
            labels={REGIONAL_RESOURCE_ALLOCATION.labels}
            datasets={REGIONAL_RESOURCE_ALLOCATION.datasets}
          />
        </div>

        {/* 5. Donut Chart: Cluster Storage Pool Allocation */}
        <div className="sc-panel">
          <div className="sc-panel-header">
            <div>
              <h3 className="sc-panel-title">Cluster Storage Pool Distribution</h3>
              <p className="sc-panel-subtitle">Persistent volume tier allocation by storage class</p>
            </div>
            <Badge variant="outline" size="sm">Donut Share</Badge>
          </div>
          <UiChart
            type="donut"
            circularLabelMode="percent"
            valueSuffix="%"
            size={size}
            allowTableToggle
            labels={STORAGE_TIER_ALLOCATION.labels}
            datasets={STORAGE_TIER_ALLOCATION.datasets}
          />
        </div>

        {/* 6. Pie Chart: Fleet Security & Threat Anomalies */}
        <div className="sc-panel">
          <div className="sc-panel-header">
            <div>
              <h3 className="sc-panel-title">Fleet Security & Threat Anomalies</h3>
              <p className="sc-panel-subtitle">Mitigated incident categories and runtime security events</p>
            </div>
            <Badge variant="outline" size="sm">Pie SecOps</Badge>
          </div>
          <UiChart
            type="pie"
            circularLabelMode="value"
            size={size}
            allowTableToggle
            labels={SECOPS_FLEET_INCIDENTS.labels}
            datasets={SECOPS_FLEET_INCIDENTS.datasets}
          />
        </div>
      </div>

      {/* Data Center Capacity & Resources */}
      <div className="sc-panel">
        <h3 className="sc-panel-title" style={{ marginBottom: "1rem" }}>
          Datacenter Resource Utilization
        </h3>
        <div className="ui-grid" data-cols="3">
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.375rem", fontSize: "var(--ui-text-sm)" }}>
              <span>AP-Southeast (Singapore & Jakarta)</span>
              <strong>78%</strong>
            </div>
            <Progress value={78} max={100} color="default" size={size} />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.375rem", fontSize: "var(--ui-text-sm)" }}>
              <span>US-East (N. Virginia)</span>
              <strong>54%</strong>
            </div>
            <Progress value={54} max={100} color="blue" size={size} />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.375rem", fontSize: "var(--ui-text-sm)" }}>
              <span>EU-Central (Frankfurt)</span>
              <strong>41%</strong>
            </div>
            <Progress value={41} max={100} color="green" size={size} />
          </div>
        </div>
      </div>
    </div>
  );
}
