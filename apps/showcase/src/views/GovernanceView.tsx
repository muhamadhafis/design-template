import * as React from "react";
import { AccountProfile } from "../../../../registry/react/account-profile";
import { DataTable } from "../../../../registry/react/table";
import { StatCard } from "../../../../registry/react/stat-card";
import { Alert } from "../../../../registry/react/alert";
import { Badge } from "../../../../registry/react/badge";
import { Button, type UiSize } from "../../../../registry/react/button";
import { Dialog, ConfirmDialog } from "../../../../registry/react/dialog";
import { Field } from "../../../../registry/react/field";
import { Input } from "../../../../registry/react/input";
import type { OperatorProfile, RbacRule } from "../data/mockMonitoring";

interface GovernanceViewProps {
  size: UiSize;
  operators: OperatorProfile[];
  rbacRules: RbacRule[];
  onRotateApiKey: (operatorId: string, newKey: string) => void;
}

export function GovernanceView({
  size,
  operators,
  rbacRules,
  onRotateApiKey,
}: GovernanceViewProps) {
  const [rotatingOperator, setRotatingOperator] = React.useState<OperatorProfile | null>(null);
  const [generatedKey, setGeneratedKey] = React.useState("");
  const [isConfirmRotationOpen, setIsConfirmRotationOpen] = React.useState(false);

  const handleStartRotation = (op: OperatorProfile) => {
    setRotatingOperator(op);
    setGeneratedKey(`live_sec_token_${Math.random().toString(36).substring(2, 12)}_${Date.now().toString(36)}`);
  };

  const handleConfirmRotation = () => {
    if (rotatingOperator && generatedKey) {
      onRotateApiKey(rotatingOperator.id, generatedKey);
      setIsConfirmRotationOpen(false);
      setRotatingOperator(null);
      setGeneratedKey("");
    }
  };

  return (
    <div className="sc-view-container">
      {/* Compliance Advisory Alert Banner */}
      <Alert
        variant="soft"
        title="SOC-2 Type II & ISO-27001 Security Posture: Continuous Compliance Enforced"
        description="All cluster API access is guarded by mutual TLS (mTLS) and mandatory Hardware Key / 2FA. Next external surveillance audit scheduled in 45 days."
      />

      {/* Top StatCards */}
      <div className="ui-grid" data-cols="3" style={{ gap: "1rem" }}>
        <StatCard
          label="SOC-2 Compliance Score"
          value="98.4%"
          delta="49 / 50 controls passing"
          trend="up"
          size={size}
        />
        <StatCard
          label="MFA / WebAuthn Coverage"
          value="100%"
          delta="Enforced on all cluster engineers"
          trend="up"
          size={size}
        />
        <StatCard
          label="Active Service Accounts"
          value="24 Tokens"
          delta="0 expired tokens detected"
          trend="neutral"
          size={size}
        />
      </div>

      {/* Operator Profiles Section */}
      <div className="sc-panel">
        <div className="sc-panel-header">
          <div>
            <h2 className="sc-panel-title">Production Cluster Operators & Identity Cards</h2>
            <p className="sc-panel-subtitle">Authenticated engineers with access to production namespaces and secret management</p>
          </div>
        </div>

        <div className="ui-grid" data-cols="3" style={{ gap: "1rem" }}>
          {operators.map((op) => (
            <AccountProfile
              key={op.id}
              variant="card"
              name={op.name}
              role={op.role}
              email={op.email}
              avatarUrl={`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%23cc232a'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='22' font-weight='600'%3E${op.initials}%3C/text%3E%3C/svg%3E`}
              actions={
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                  <Badge variant={op.twoFactor ? "success" : "warning"} size="sm" dot>
                    {op.twoFactor ? "2FA Active" : "2FA Required"}
                  </Badge>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => handleStartRotation(op)}
                  >
                    Rotate Token
                  </Button>
                </div>
              }
            />
          ))}
        </div>
      </div>

      {/* RBAC Rules Matrix Panel */}
      <div className="sc-panel">
        <div className="sc-panel-header">
          <div>
            <h2 className="sc-panel-title">Role-Based Access Control (RBAC) Namespace Bindings</h2>
            <p className="sc-panel-subtitle">ClusterRoleBindings mapping IAM user identities to Kubernetes resource verbs</p>
          </div>
        </div>

        <DataTable<RbacRule>
          size={size}
          data={rbacRules}
          columns={[
            {
              data: "role",
              label: "Cluster Role",
              render: (r) => (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Badge variant="default" size="sm">
                    {r.role}
                  </Badge>
                </div>
              ),
            },
            {
              data: "namespace",
              label: "Namespace Scope",
              render: (r) => (
                <span style={{ fontFamily: "monospace", fontSize: "var(--ui-text-xs)" }}>
                  {r.namespace}
                </span>
              ),
            },
            {
              data: "resources",
              label: "API Resources",
              render: (r) => (
                <span style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)" }}>
                  {r.resources}
                </span>
              ),
            },
            {
              data: "verbs",
              label: "Permitted Verbs",
              render: (r) => (
                <Badge variant="outline" size="sm">
                  {r.verbs}
                </Badge>
              ),
            },
          ]}
        />
      </div>

      {/* Rotate API Key Dialog */}
      {rotatingOperator && (
        <Dialog
          open={Boolean(rotatingOperator)}
          onOpenChange={(open) => !open && setRotatingOperator(null)}
          title={`Rotate Production API Key: ${rotatingOperator.name}`}
          description={`Revoke existing access token and issue a fresh cryptographically signed cluster token.`}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
            <Field label="Operator Identity" required={false}>
              <Input
                readOnly
                required={false}
                value={`${rotatingOperator.name} (${rotatingOperator.email})`}
              />
            </Field>

            <Field label="Newly Generated Cluster Token" required={false}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <Input
                  readOnly
                  required={false}
                  value={generatedKey}
                  style={{ fontFamily: "monospace", fontSize: "0.8125rem" }}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard?.writeText(generatedKey);
                  }}
                  title="Salin token ke clipboard"
                >
                  Salin
                </Button>
              </div>
            </Field>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1rem" }}>
              <Button size="sm" variant="outline" onClick={() => setRotatingOperator(null)}>
                Batal
              </Button>
              <Button size="sm" variant="solid" onClick={() => setIsConfirmRotationOpen(true)}>
                Rotate & Activate Token
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Confirm Key Rotation Dialog */}
      <ConfirmDialog
        open={isConfirmRotationOpen}
        onOpenChange={setIsConfirmRotationOpen}
        title={`Konfirmasi Rotasi Kunci Akses: ${rotatingOperator?.name}`}
        description={`Kunci API kluster lama untuk operator ini akan segera dicabut secara permanen dan token baru akan langsung diaktifkan. Lanjutkan rotasi?`}
        confirmLabel="Ya, Aktifkan Token Baru"
        cancelLabel="Batal"
        destructive={true}
        onConfirm={handleConfirmRotation}
      />
    </div>
  );
}
