import * as React from "react";
import { DataTable } from "../../../../registry/react/table";
import { Badge } from "../../../../registry/react/badge";
import { Button, type UiSize } from "../../../../registry/react/button";
import { Progress } from "../../../../registry/react/progress";
import { Dialog, ConfirmDialog } from "../../../../registry/react/dialog";
import { InputMedia } from "../../../../registry/react/input-media";
import { FilePreview, type AttachedFile } from "../../../../registry/react/file-preview";
import type { DeploymentItem } from "../data/mockMonitoring";

interface DeploymentsViewProps {
  size: UiSize;
  deployments: DeploymentItem[];
  onPromoteCanary: (id: string) => void;
  onRollback: (id: string) => void;
}

const PRESET_FILES: AttachedFile[] = [
  {
    id: "f-1",
    name: "helm-values-production-v2.8.4.yaml",
    url: "data:text/plain;charset=utf-8,replicaCount%3A%2012%0Aimage%3A%0A%20%20repository%3A%20cloudops%2Fapi-gateway%0A%20%20tag%3A%20v2.8.4%0Aresources%3A%0A%20%20limits%3A%0A%20%20%20%20cpu%3A%202000m%0A%20%20%20%20memory%3A%204Gi%0Aenv%3A%0A%20%20-%20name%3A%20NODE_ENV%0A%20%20%20%20value%3A%20production%0Aautoscaling%3A%0A%20%20enabled%3A%20true%0A%20%20minReplicas%3A%208%0A%20%20maxReplicas%3A%2032",
    size: "4.2 KB",
    type: "code",
  },
  {
    id: "f-2",
    name: "cluster-capacity-allocation-q4.xlsx",
    url: "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,UEsDBBQAAAAIAAA=",
    size: "18.5 KB",
    type: "excel",
  },
  {
    id: "f-3",
    name: "sre-incident-triage-runbook.docx",
    url: "data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,UEsDBBQAAAAIAAA=",
    size: "42.1 KB",
    type: "word",
  },
];

export function DeploymentsView({
  size,
  deployments,
  onPromoteCanary,
  onRollback,
}: DeploymentsViewProps) {
  const [attachedFiles, setAttachedFiles] = React.useState<AttachedFile[]>(PRESET_FILES);
  const [viewingManifest, setViewingManifest] = React.useState<DeploymentItem | null>(null);
  const [promoteTarget, setPromoteTarget] = React.useState<DeploymentItem | null>(null);
  const [rollbackTarget, setRollbackTarget] = React.useState<DeploymentItem | null>(null);

  const handleLoadDemoFile = (type: "helm" | "sheet" | "doc") => {
    if (type === "helm") {
      const file: AttachedFile = {
        id: `demo-${Date.now()}`,
        name: `ingress-envoy-values-${Date.now().toString().slice(-4)}.yaml`,
        url: "data:text/plain;charset=utf-8,gateway%3A%0A%20%20http3%3A%20true%0A%20%20waf%3A%0A%20%20%20%20mode%3A%20enforce%0A%20%20rateLimit%3A%208000rps%0Atls%3A%0A%20%20minVersion%3A%20VersionTLS13%0Aannotations%3A%0A%20%20cert-manager.io%2Fcluster-issuer%3A%20letsencrypt-prod",
        size: "3.8 KB",
        type: "code",
      };
      setAttachedFiles((prev) => [file, ...prev]);
    } else if (type === "sheet") {
      const file: AttachedFile = {
        id: `demo-${Date.now()}`,
        name: `regional-node-billing-${Date.now().toString().slice(-4)}.xlsx`,
        url: "data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,UEsDBBQAAAAIAAA=",
        size: "24.6 KB",
        type: "excel",
      };
      setAttachedFiles((prev) => [file, ...prev]);
    } else {
      const file: AttachedFile = {
        id: `demo-${Date.now()}`,
        name: `disaster-recovery-sop-${Date.now().toString().slice(-4)}.docx`,
        url: "data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,UEsDBBQAAAAIAAA=",
        size: "56.2 KB",
        type: "word",
      };
      setAttachedFiles((prev) => [file, ...prev]);
    }
  };

  return (
    <div className="sc-view-container">
      {/* Deployments Table Panel */}
      <div className="sc-panel">
        <div className="sc-panel-header">
          <div>
            <h2 className="sc-panel-title">Active Workload Deployments & Canary Releases</h2>
            <p className="sc-panel-subtitle">Monitor Kubernetes pod replicasets, traffic-splitting percentages, and release history</p>
          </div>
        </div>

        <DataTable<DeploymentItem>
          size={size}
          data={deployments}
          columns={[
            {
              data: "name",
              label: "Deployment & Namespace",
              render: (d) => (
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontWeight: 600 }}>{d.name}</span>
                  <span style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)" }}>
                    ns: <strong style={{ color: "var(--ui-fg)" }}>{d.namespace}</strong> • {d.manifestName}
                  </span>
                </div>
              ),
            },
            {
              data: "version",
              label: "Version",
              render: (d) => (
                <Badge variant={d.status === "canary" ? "warning" : "default"} size="sm">
                  {d.version}
                </Badge>
              ),
            },
            {
              data: "replicas",
              label: "Replicas",
              render: (d) => <span style={{ fontFamily: "monospace", fontSize: "var(--ui-text-xs)" }}>{d.replicas}</span>,
            },
            {
              data: "canaryPercent",
              label: "Canary Traffic",
              render: (d) => (
                <div style={{ width: "9rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.6875rem", color: "var(--ui-muted-fg)" }}>
                    <span>{d.status === "canary" ? "Canary Rollout" : "Stable Traffic"}</span>
                    <span>{d.status === "canary" ? `${d.canaryPercent}%` : "100%"}</span>
                  </div>
                  <Progress
                    value={d.status === "canary" ? d.canaryPercent : 100}
                    color={d.status === "canary" ? "yellow" : "default"}
                    size="sm"
                  />
                </div>
              ),
            },
            {
              data: "lastDeployed",
              label: "Last Updated",
              render: (d) => (
                <span style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)" }}>
                  {d.lastDeployed}
                </span>
              ),
            },
            {
              data: "id",
              label: "Actions",
              render: (d) => (
                <div style={{ display: "flex", gap: "0.35rem" }}>
                  {d.status === "canary" && (
                    <Button
                      size="xs"
                      variant="solid"
                      color="blue"
                      onClick={() => setPromoteTarget(d)}
                    >
                      Promote 100%
                    </Button>
                  )}
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setRollbackTarget(d)}
                  >
                    Rollback
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => setViewingManifest(d)}
                  >
                    Manifest
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Manifest Uploader & Document Preview Panel */}
      <div className="sc-panel">
        <div className="sc-panel-header">
          <div>
            <h2 className="sc-panel-title">Deployment Manifests & SRE Document Inspector</h2>
            <p className="sc-panel-subtitle">Upload Helm YAML values, cluster capacity spreadsheets (.xlsx), or incident runbooks (.docx)</p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Button size="xs" variant="outline" onClick={() => handleLoadDemoFile("helm")}>
              + Load Demo Helm YAML
            </Button>
            <Button size="xs" variant="outline" onClick={() => handleLoadDemoFile("sheet")}>
              + Load Demo Node Sheet XLSX
            </Button>
            <Button size="xs" variant="outline" onClick={() => handleLoadDemoFile("doc")}>
              + Load Incident SOP DOCX
            </Button>
          </div>
        </div>

        {/* Attached Files Gallery */}
        <div style={{ marginBottom: "1.25rem" }}>
          <h4 style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
            Loaded Documents & Manifests ({attachedFiles.length})
          </h4>
          <FilePreview files={attachedFiles} />
        </div>

        {/* Drag & Drop InputMedia Uploader */}
        <InputMedia
          label="Unggah Berkas Manifest atau Dokumen Tambahan"
          accept=".yaml,.yml,.json,.xlsx,.csv,.docx,.pdf,.png,.jpg"
          multiple={true}
          size={size}
          onFilesChange={(files) => {
            const newAttached: AttachedFile[] = files.map((f, i) => {
              const ext = f.name.slice(f.name.lastIndexOf(".") + 1).toLowerCase();
              let kind = "doc";
              if (["xlsx", "xls", "csv"].includes(ext)) kind = "excel";
              else if (["docx", "doc"].includes(ext)) kind = "word";
              else if (["yaml", "yml", "json", "txt", "sql", "sh", "env"].includes(ext)) kind = "code";
              else if (["png", "jpg", "jpeg", "webp", "svg"].includes(ext)) kind = "image";
              else if (ext === "pdf") kind = "pdf";

              return {
                id: `upload-${Date.now()}-${i}`,
                name: f.name,
                url: URL.createObjectURL(f),
                size: `${(f.size / 1024).toFixed(1)} KB`,
                type: kind,
              };
            });
            setAttachedFiles((prev) => [...newAttached, ...prev]);
          }}
        />
      </div>

      {/* Manifest Viewer Dialog */}
      {viewingManifest && (
        <Dialog
          open={Boolean(viewingManifest)}
          onOpenChange={(open) => !open && setViewingManifest(null)}
          title={`Manifest: ${viewingManifest.name} (${viewingManifest.version})`}
          description={`Namespace: ${viewingManifest.namespace} • File: ${viewingManifest.manifestName}`}
        >
          <pre
            style={{
              padding: "1rem",
              borderRadius: "var(--ui-radius-md)",
              backgroundColor: "var(--ui-surface-2)",
              color: "var(--ui-fg)",
              fontFamily: "monospace",
              fontSize: "0.8125rem",
              maxHeight: "320px",
              overflowY: "auto",
              marginTop: "1rem",
            }}
          >
{`apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${viewingManifest.name}
  namespace: ${viewingManifest.namespace}
  labels:
    app.kubernetes.io/version: ${viewingManifest.version}
    cloudops.internal/managed-by: helm
spec:
  replicas: 12
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 0
  template:
    spec:
      containers:
      - name: ${viewingManifest.name}
        image: registry.cloudops.internal/${viewingManifest.name}:${viewingManifest.version}
        ports:
        - containerPort: 8080
        resources:
          limits:
            cpu: 2000m
            memory: 4Gi
          requests:
            cpu: 500m
            memory: 1Gi`}
          </pre>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
            <Button size="sm" variant="outline" onClick={() => setViewingManifest(null)}>
              Tutup
            </Button>
          </div>
        </Dialog>
      )}

      {/* Canary Promote Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(promoteTarget)}
        onOpenChange={(open) => !open && setPromoteTarget(null)}
        title={`Konfirmasi Rilis Penuh: ${promoteTarget?.name}`}
        description={`Anda akan mengalihkan 100% traffic produksi ke versi canary (${promoteTarget?.version}). Lanjutkan promosi rilis ini?`}
        confirmLabel="Promote 100% Traffic"
        cancelLabel="Batal"
        confirmColor="blue"
        onConfirm={() => {
          if (promoteTarget) {
            onPromoteCanary(promoteTarget.id);
            setPromoteTarget(null);
          }
        }}
      />

      {/* Rollback Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(rollbackTarget)}
        onOpenChange={(open) => !open && setRollbackTarget(null)}
        title={`Konfirmasi Rollback Deployment: ${rollbackTarget?.name}`}
        description={`Deployment akan dikembalikan ke versi image stabil sebelumnya. Seluruh pod aktif akan di-rolling restart. Lanjutkan?`}
        confirmLabel="Rollback Sekarang"
        cancelLabel="Batal"
        destructive={true}
        onConfirm={() => {
          if (rollbackTarget) {
            onRollback(rollbackTarget.id);
            setRollbackTarget(null);
          }
        }}
      />
    </div>
  );
}
