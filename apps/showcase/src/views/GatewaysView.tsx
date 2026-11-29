import * as React from "react";
import { DataTable } from "../../../../registry/react/table";
import { StatCard } from "../../../../registry/react/stat-card";
import { Badge } from "../../../../registry/react/badge";
import { Button, type UiSize } from "../../../../registry/react/button";
import { Switch } from "../../../../registry/react/switch";
import { Dialog, DialogClose, ConfirmDialog } from "../../../../registry/react/dialog";
import { Field } from "../../../../registry/react/field";
import { Select } from "../../../../registry/react/select";
import { RadioGroup } from "../../../../registry/react/radio";
import type { EdgeGateway } from "../data/mockMonitoring";

interface GatewaysViewProps {
  size: UiSize;
  gateways: EdgeGateway[];
  onToggleWaf: (id: string, enabled: boolean) => void;
  onPurgeCache: (gatewayName: string, mode: string) => void;
}

export function GatewaysView({
  size,
  gateways,
  onToggleWaf,
  onPurgeCache,
}: GatewaysViewProps) {
  const [selectedGateway, setSelectedGateway] = React.useState<EdgeGateway | null>(null);
  const [isPurgeOpen, setIsPurgeOpen] = React.useState(false);
  const [purgeTarget, setPurgeTarget] = React.useState<EdgeGateway | null>(null);
  const [purgeMode, setPurgeMode] = React.useState("everything");
  const [isPurgeConfirmOpen, setIsPurgeConfirmOpen] = React.useState(false);

  const isPurgeDirty = Boolean(purgeTarget || purgeMode !== "everything");

  const totalThroughput = gateways.reduce((acc, g) => acc + g.throughputRps, 0);

  const handleConfirmPurge = () => {
    onPurgeCache(purgeTarget ? purgeTarget.name : "Global Edge Network", purgeMode);
    setIsPurgeConfirmOpen(false);
    setIsPurgeOpen(false);
    setPurgeTarget(null);
    setPurgeMode("everything");
  };

  return (
    <div className="sc-view-container">
      {/* Stat Cards Row */}
      <div className="ui-grid" data-cols="3" style={{ gap: "1rem" }}>
        <StatCard
          label="Global Ingress Throughput"
          value={`${(totalThroughput / 1000).toFixed(1)}k RPS`}
          delta="+8.4% peak vs yesterday"
          trend="up"
          size={size}
        />
        <StatCard
          label="Global Edge Cache Hit"
          value="94.2%"
          delta="Saved 1.2TB origin egress"
          trend="up"
          size={size}
        />
        <StatCard
          label="WAF Blocked Threats"
          value="1,420"
          delta="DDoS & SQLi mitigated"
          trend="neutral"
          size={size}
        />
      </div>

      {/* Main Gateways Panel */}
      <div className="sc-panel">
        <div className="sc-panel-header">
          <div>
            <h2 className="sc-panel-title">Edge Gateways & Ingress Points of Presence</h2>
            <p className="sc-panel-subtitle">Manage global reverse proxies, TLS termination certificates, and WAF protection rules</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPurgeTarget(gateways[0]);
                setIsPurgeOpen(true);
              }}
            >
              Purge Global Cache
            </Button>
          </div>
        </div>

        {/* Data Table */}
        <DataTable<EdgeGateway>
          size={size}
          data={gateways}
          columns={[
            {
              data: "name",
              label: "Gateway Host",
              render: (g) => (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontWeight: 600 }}>{g.name}</span>
                  <span style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)", fontFamily: "monospace" }}>
                    {g.host}
                  </span>
                </div>
              ),
            },
            {
              data: "region",
              label: "Region & Provider",
              render: (g) => (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Badge variant="outline" size="sm">
                    {g.region}
                  </Badge>
                  <span style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)" }}>
                    {g.provider}
                  </span>
                </div>
              ),
            },
            {
              data: "sslExpiryDays",
              label: "TLS Certificate",
              render: (g) => {
                const isExpiring = g.sslExpiryDays <= 30;
                return (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Badge variant={isExpiring ? "warning" : "success"} size="sm" dot>
                      {isExpiring ? `Expiring in ${g.sslExpiryDays}d` : "TLS 1.3 Active"}
                    </Badge>
                  </div>
                );
              },
            },
            {
              data: "throughputRps",
              label: "Metrics",
              render: (g) => (
                <span style={{ fontSize: "var(--ui-text-xs)", fontFamily: "monospace" }}>
                  {(g.throughputRps / 1000).toFixed(1)}k RPS • {g.latencyMs}ms
                </span>
              ),
            },
            {
              data: "wafEnabled",
              label: "WAF Shield",
              render: (g) => (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Switch
                    checked={g.wafEnabled}
                    onCheckedChange={(checked) => onToggleWaf(g.id, checked)}
                    aria-label={`Toggle WAF on ${g.name}`}
                  />
                  <span style={{ fontSize: "0.75rem", color: g.wafEnabled ? "var(--ui-fg)" : "var(--ui-muted-fg)" }}>
                    {g.wafEnabled ? "Enabled" : "Bypass"}
                  </span>
                </div>
              ),
            },
            {
              data: "id",
              label: "Actions",
              render: (g) => (
                <div style={{ display: "flex", gap: "0.35rem" }}>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setPurgeTarget(g);
                      setIsPurgeOpen(true);
                    }}
                  >
                    Purge
                  </Button>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setSelectedGateway(g)}
                  >
                    Details
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Purge Cache Dialog */}
      <Dialog
        open={isPurgeOpen}
        onOpenChange={setIsPurgeOpen}
        title={`Purge CDN Cache: ${purgeTarget?.name || "Global"}`}
        description="Instantly invalidate cached HTML, API responses, and static telemetry assets on edge nodes."
        isDirty={isPurgeDirty}
        onDiscard={() => {
          setPurgeTarget(null);
          setPurgeMode("everything");
        }}
        discardConfirmTitle="Batalkan Konfigurasi Purge Cache?"
        discardConfirmDescription="Pilihan domain dan metode purge yang telah Anda atur akan direset."
        discardConfirmLabel="Ya, Buang Perubahan"
        discardCancelLabel="Lanjutkan Mengedit"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
          <Field label="Target Gateway Domain">
            <Select
              value={purgeTarget?.id || ""}
              onValueChange={(val) => {
                const found = gateways.find((g) => g.id === val);
                if (found) setPurgeTarget(found);
              }}
              options={gateways.map((g) => ({ value: g.id, label: `${g.name} (${g.host})` }))}
            />
          </Field>

          <Field label="Purge Method">
            <RadioGroup
              value={purgeMode}
              onValueChange={setPurgeMode}
              options={[
                { value: "everything", label: "Purge All Assets (Recommended for major releases)" },
                { value: "stale", label: "Purge Only Stale & Expired Responses" },
              ]}
            />
          </Field>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1rem" }}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPurgeOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="solid"
              size="sm"
              color="yellow"
              onClick={() => setIsPurgeConfirmOpen(true)}
            >
              Execute Purge
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Purge Confirmation Dialog */}
      <ConfirmDialog
        open={isPurgeConfirmOpen}
        onOpenChange={setIsPurgeConfirmOpen}
        title={`Konfirmasi Pembersihan Cache CDN: ${purgeTarget?.name || "Global"}`}
        description={`Aksi ini akan menghapus cache tepi (${purgeMode === "everything" ? "Seluruh Aset" : "Stale Assets"}) dan dapat meningkatkan beban traffic ke origin server sementara waktu. Lanjutkan?`}
        confirmLabel="Ya, Purge Cache Sekarang"
        cancelLabel="Batal"
        destructive={true}
        onConfirm={handleConfirmPurge}
      />

      {/* Certificate Details Modal */}
      {selectedGateway && (
        <Dialog
          open={Boolean(selectedGateway)}
          onOpenChange={(open) => !open && setSelectedGateway(null)}
          title={`TLS Certificate: ${selectedGateway.name}`}
          description={`Cryptographic inspection for host ${selectedGateway.host}`}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem", fontSize: "var(--ui-text-sm)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--ui-border)", paddingBottom: "0.5rem" }}>
              <span style={{ color: "var(--ui-muted-fg)" }}>Common Name (CN):</span>
              <strong style={{ fontFamily: "monospace" }}>{selectedGateway.host}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--ui-border)", paddingBottom: "0.5rem" }}>
              <span style={{ color: "var(--ui-muted-fg)" }}>Issuer Authority:</span>
              <span>DigiCert Global TLS RSA SHA256 2026 CA1</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--ui-border)", paddingBottom: "0.5rem" }}>
              <span style={{ color: "var(--ui-muted-fg)" }}>Valid For:</span>
              <span>{selectedGateway.sslExpiryDays} days remaining</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--ui-border)", paddingBottom: "0.5rem" }}>
              <span style={{ color: "var(--ui-muted-fg)" }}>Protocol Support:</span>
              <span>TLS 1.3, TLS 1.2, QUIC HTTP/3</span>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
              <Button size="sm" variant="outline" onClick={() => setSelectedGateway(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
