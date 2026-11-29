import * as React from "react";
import { AuthCard } from "../../../../registry/react/auth-card";
import { Button, type UiSize } from "../../../../registry/react/button";
import { IconLogo } from "../components/icons";

interface AuthViewProps {
  size: UiSize;
  onLoginSuccess: (email: string) => void;
  onToggleTheme: () => void;
  theme: "light" | "dark";
}

export function AuthView({ size, onLoginSuccess, onToggleTheme, theme }: AuthViewProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: "clamp(5rem, 11vh, 8.5rem) 1.5rem 3rem",
        backgroundColor: "var(--ui-bg)",
        color: "var(--ui-fg)",
        position: "relative",
        overflowY: "auto",
      }}
    >
      {/* Top right theme toggle */}
      <div style={{ position: "absolute", top: "1rem", right: "1rem" }}>
        <Button variant="outline" size="sm" onClick={onToggleTheme}>
          {theme === "light" ? "Dark Mode" : "Light Mode"}
        </Button>
      </div>

      {/* Brand Header */}
      <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "3rem",
            height: "3rem",
            borderRadius: "var(--ui-radius-lg)",
            backgroundColor: "var(--ui-primary-soft)",
            color: "var(--ui-primary)",
            marginBottom: "0.75rem",
          }}
        >
          <IconLogo size={28} />
        </div>
        <h1 style={{ margin: "0 0 0.25rem 0", fontSize: "var(--ui-text-xl)", fontWeight: 700 }}>
          CloudOps Telemetry Suite
        </h1>
        <p style={{ margin: 0, fontSize: "var(--ui-text-sm)", color: "var(--ui-muted-fg)" }}>
          Unified Infrastructure Monitoring & Observability Platform
        </p>
      </div>

      {/* Auth Card (Register & Login) */}
      <div style={{ width: "100%", maxWidth: "420px" }}>
        <AuthCard
          size={size}
          onLogin={({ email }) => onLoginSuccess(email)}
          onRegister={({ email }) => onLoginSuccess(email)}
        />

        {/* 1-Click Demo SRE Login Button */}
        <div style={{ marginTop: "1rem", textAlign: "center" }}>
          <Button
            id="demo-login-btn"
            variant="outline"
            size="sm"
            style={{ width: "100%" }}
            onClick={() => onLoginSuccess("siti.rahma@cloudops.internal")}
          >
            Masuk sebagai Demo SRE Operator &rarr;
          </Button>
          <div style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)", marginTop: "0.5rem" }}>
            Akses langsung tanpa perlu mengisi form
          </div>
        </div>
      </div>
    </div>
  );
}
