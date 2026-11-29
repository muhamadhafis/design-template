import * as React from "react";
import { AccountProfile } from "../../../../registry/react/account-profile";
import { AuthCard } from "../../../../registry/react/auth-card";
import { Button, type UiSize } from "../../../../registry/react/button";
import { Badge } from "../../../../registry/react/badge";

interface ProfileViewProps {
  size: UiSize;
  onAuthSuccess: (email: string) => void;
}

export function ProfileView({ size, onAuthSuccess }: ProfileViewProps) {
  return (
    <div className="sc-view-container">
      <div className="sc-panel">
        <h2 className="sc-panel-title">Operator Credentials & Access Control</h2>
        <p className="sc-panel-subtitle">Manage authenticated DevOps sessions, API tokens, and SSO identity</p>

        <div className="ui-grid" data-cols="2" style={{ alignItems: "start", marginTop: "1.5rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <AccountProfile
              variant="card"
              name="Siti Rahma"
              role="Lead DevOps & SRE Engineer"
              email="siti.rahma@cloudops.internal"
              avatarUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%23cc232a'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='22' font-weight='600'%3ESR%3C/text%3E%3C/svg%3E"
              actions={
                <Badge variant="success" size="sm" dot>
                  Active 2FA
                </Badge>
              }
            />

            <AccountProfile
              variant="card"
              name="Budi Santoso"
              role="Cluster Security Auditor"
              email="budi.santoso@cloudops.internal"
              avatarUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%232563eb'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='22' font-weight='600'%3EBS%3C/text%3E%3C/svg%3E"
              actions={
                <Button size="xs" variant="outline">
                  Rotate API Key
                </Button>
              }
            />
          </div>

          <AuthCard
            size={size}
            onLogin={({ email }) => onAuthSuccess(email)}
            onRegister={({ email }) => onAuthSuccess(email)}
          />
        </div>
      </div>
    </div>
  );
}
