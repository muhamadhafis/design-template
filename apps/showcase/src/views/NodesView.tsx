import * as React from "react";
import { DataTable, type TableVariant } from "../../../../registry/react/table";
import { Button, type UiSize } from "../../../../registry/react/button";
import { Badge } from "../../../../registry/react/badge";
import { Dialog, DialogClose, DialogCloseButton, ConfirmDialog } from "../../../../registry/react/dialog";
import { Field } from "../../../../registry/react/field";
import { Input } from "../../../../registry/react/input";
import { Select } from "../../../../registry/react/select";
import type { ServerNode } from "../data/mockMonitoring";

interface NodesViewProps {
  size: UiSize;
  nodes: ServerNode[];
  onRebootNode: (id: string) => void;
  onAddNode: (newNode: ServerNode) => void;
  onBulkOnline: (ids: string[]) => void;
}

export function NodesView({
  size,
  nodes,
  onRebootNode,
  onAddNode,
  onBulkOnline,
}: NodesViewProps) {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [tableVariant, setTableVariant] = React.useState<TableVariant>("default");
  
  // Reboot confirm modal state
  const [rebootTarget, setRebootTarget] = React.useState<ServerNode | null>(null);

  // Add node modal state
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [newNodeName, setNewNodeName] = React.useState("");
  const [newNodeIp, setNewNodeIp] = React.useState("");
  const [newNodeRegion, setNewNodeRegion] = React.useState("ap-southeast-1");
  const [formErrors, setFormErrors] = React.useState<{ hostname?: string; ip?: string }>({});

  // Confirmation states
  const [isSubmitConfirmOpen, setIsSubmitConfirmOpen] = React.useState(false);
  const [isBulkConfirmOpen, setIsBulkConfirmOpen] = React.useState(false);

  const isFormDirty = Boolean(newNodeName.trim() || newNodeIp.trim());

  const validateInputs = (name: string, ip: string) => {
    const errors: { hostname?: string; ip?: string } = {};
    const trimmedName = name.trim();
    const trimmedIp = ip.trim();

    // Hostname validation
    if (!trimmedName) {
      errors.hostname = "Server hostname wajib diisi.";
    } else if (!/^[a-z0-9-]+$/.test(trimmedName)) {
      errors.hostname = "Hostname hanya boleh berupa huruf kecil, angka, dan tanda hubung (-). Contoh: prod-api-sg-03";
    } else if (nodes.some((n) => n.name.toLowerCase() === trimmedName.toLowerCase())) {
      errors.hostname = `Hostname "${trimmedName}" sudah terdaftar pada kluster. Gunakan nama yang unik.`;
    }

    // IP validation (optional, but must be valid IPv4 if provided)
    if (trimmedIp) {
      const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      if (!ipv4Regex.test(trimmedIp)) {
        errors.ip = "Format IP address tidak valid. Gunakan format IPv4 yang benar (contoh: 10.0.1.25).";
      } else if (nodes.some((n) => n.ip === trimmedIp)) {
        errors.ip = `IP address "${trimmedIp}" sudah dialokasikan untuk node lain.`;
      }
    }

    return errors;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateInputs(newNodeName, newNodeIp);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }
    setFormErrors({});
    setIsSubmitConfirmOpen(true);
  };

  const handleResetForm = () => {
    setNewNodeName("");
    setNewNodeIp("");
    setFormErrors({});
  };

  const handleConfirmedCreate = () => {
    const node: ServerNode = {
      id: `node-${Date.now()}`,
      name: newNodeName.trim(),
      ip: newNodeIp.trim() || `10.0.${Math.floor(Math.random() * 20)}.${Math.floor(Math.random() * 250)}`,
      region: newNodeRegion,
      cpu: Math.floor(Math.random() * 30 + 10),
      memory: Math.floor(Math.random() * 40 + 30),
      latency: Math.floor(Math.random() * 25 + 15),
      cost: 120,
      status: "online",
      uptime: "100.0%",
    };
    onAddNode(node);
    handleResetForm();
    setIsSubmitConfirmOpen(false);
    setIsAddOpen(false);
  };

  return (
    <div className="sc-view-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2 className="sc-panel-title">Cluster Infrastructure Nodes</h2>
          <p className="sc-panel-subtitle">Manage server health, telemetry heartbeats, and cluster maintenance</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          {(["default", "bordered", "plain"] as const).map((v) => (
            <Button
              key={v}
              size="xs"
              variant={tableVariant === v ? "solid" : "outline"}
              onClick={() => setTableVariant(v)}
            >
              {v}
            </Button>
          ))}
          <Button size="sm" variant="solid" onClick={() => setIsAddOpen(true)}>
            + Register Node
          </Button>
        </div>
      </div>

      <DataTable
        size={size}
        variant={tableVariant}
        data={nodes}
        selectable
        selectedIds={selectedIds}
        onSelectedIdsChange={(ids) => setSelectedIds(ids.map(String))}
        searchPlaceholder="Filter node name, IP, region, status..."
        columns={[
          { data: "name", label: "Server Hostname", filterType: "text" },
          { data: "ip", label: "IP Address" },
          {
            data: "region",
            label: "Region",
            filterType: "select",
            filterOptions: [
              { value: "ap-southeast-1", label: "ap-southeast-1" },
              { value: "ap-southeast-3", label: "ap-southeast-3" },
              { value: "us-east-1", label: "us-east-1" },
              { value: "eu-central-1", label: "eu-central-1" },
            ],
          },
          {
            data: "status",
            label: "Health Status",
            filterType: "select",
            filterOptions: [
              { value: "online", label: "Online" },
              { value: "degraded", label: "Degraded" },
              { value: "offline", label: "Offline" },
            ],
            render: (val) => {
              const status = String(val) as "online" | "degraded" | "offline";
              const variant = status === "online" ? "success" : status === "degraded" ? "warning" : "destructive";
              return (
                <Badge variant={variant} size="sm" dot>
                  {status.toUpperCase()}
                </Badge>
              );
            },
          },
          {
            data: "cpu",
            label: "CPU %",
            render: (v) => `${v}%`,
          },
          {
            data: "latency",
            label: "Latency",
            render: (v) => `${v}ms`,
          },
          {
            data: "uptime",
            label: "Uptime SLA",
          },
        ]}
        bulkActions={
          <>
            <Button
              size="sm"
              variant="solid"
              color="blue"
              onClick={() => setIsBulkConfirmOpen(true)}
            >
              Mark Online ({selectedIds.length})
            </Button>
          </>
        }
        renderActions={(node) => (
          <Button
            size="xs"
            variant="outline"
            onClick={() => setRebootTarget(node as unknown as ServerNode)}
          >
            Reboot
          </Button>
        )}
      />

      {/* Multi-Select Bulk Action Confirm Dialog */}
      <ConfirmDialog
        open={isBulkConfirmOpen}
        onOpenChange={setIsBulkConfirmOpen}
        title={`Konfirmasi Aksi Massal: Aktifkan ${selectedIds.length} Node`}
        description={`Anda akan mengubah status ${selectedIds.length} server node terpilih menjadi Online secara bersamaan. Lanjutkan pembaruan status massal ini?`}
        confirmLabel={`Ya, Aktifkan ${selectedIds.length} Node`}
        cancelLabel="Batal"
        confirmColor="green"
        onConfirm={() => {
          onBulkOnline(selectedIds);
          setSelectedIds([]);
          setIsBulkConfirmOpen(false);
        }}
      />

      {/* Reboot Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(rebootTarget)}
        onOpenChange={(open) => !open && setRebootTarget(null)}
        title={`Confirm Node Reboot: ${rebootTarget?.name}`}
        description="Rebooting this node will temporarily drop existing TCP sessions and reroute ingress traffic to standby nodes."
        confirmLabel="Reboot Now"
        destructive={true}
        onConfirm={() => {
          if (rebootTarget) {
            onRebootNode(rebootTarget.id);
            setRebootTarget(null);
          }
        }}
      />

      {/* Register Node Dialog with Dirty Tracking */}
      <Dialog
        open={isAddOpen}
        onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) handleResetForm();
        }}
        title="Register New Cluster Server Node"
        description="Provision and register a new telemetry node into the orchestration cluster."
        isDirty={isFormDirty}
        onDiscard={handleResetForm}
        discardConfirmTitle="Batalkan Pendaftaran Node?"
        discardConfirmDescription="Data hostname dan IP server yang telah Anda ketik akan dibuang dan tidak disimpan."
        discardConfirmLabel="Ya, Buang Perubahan"
        discardCancelLabel="Lanjutkan Mengedit"
      >
        <form onSubmit={handleFormSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Field label="Server Hostname" required error={formErrors.hostname}>
            <Input
              placeholder="e.g. prod-api-sg-03"
              value={newNodeName}
              invalid={Boolean(formErrors.hostname)}
              onChange={(e) => {
                setNewNodeName(e.target.value);
                if (formErrors.hostname) {
                  setFormErrors((prev) => ({ ...prev, hostname: undefined }));
                }
              }}
              required
            />
          </Field>
          <Field label="Private IP" required={false} error={formErrors.ip}>
            <Input
              placeholder="e.g. 10.0.1.25"
              value={newNodeIp}
              required={false}
              invalid={Boolean(formErrors.ip)}
              onChange={(e) => {
                setNewNodeIp(e.target.value);
                if (formErrors.ip) {
                  setFormErrors((prev) => ({ ...prev, ip: undefined }));
                }
              }}
            />
          </Field>
          <Field label="Target Region" required>
            <Select
              value={newNodeRegion}
              onValueChange={setNewNodeRegion}
              options={[
                { value: "ap-southeast-1", label: "Singapore (ap-southeast-1)" },
                { value: "ap-southeast-3", label: "Jakarta (ap-southeast-3)" },
                { value: "us-east-1", label: "N. Virginia (us-east-1)" },
                { value: "eu-central-1", label: "Frankfurt (eu-central-1)" },
              ]}
            />
          </Field>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1rem" }}>
            <DialogCloseButton variant="ghost">Cancel</DialogCloseButton>
            <Button type="submit" variant="solid">Provision Server</Button>
          </div>
        </form>
      </Dialog>

      {/* Submit Confirmation Dialog */}
      <ConfirmDialog
        open={isSubmitConfirmOpen}
        onOpenChange={setIsSubmitConfirmOpen}
        title="Konfirmasi Pendaftaran Server Node"
        description={`Apakah Anda yakin ingin mendaftarkan server node "${newNodeName.trim()}" pada region ${newNodeRegion}? Server akan langsung diprovisioning ke kluster telemetry.`}
        confirmLabel="Daftarkan Sekarang"
        cancelLabel="Periksa Kembali"
        confirmColor="blue"
        onConfirm={handleConfirmedCreate}
      />
    </div>
  );
}
