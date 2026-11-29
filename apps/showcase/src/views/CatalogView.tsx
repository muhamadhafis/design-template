import * as React from "react";
import { Button, type UiColor, type UiSize } from "../../../../registry/react/button";
import { Badge } from "../../../../registry/react/badge";
import { Switch } from "../../../../registry/react/switch";
import { Card, CardHeader, CardTitle, CardBody } from "../../../../registry/react/card";
import { Field } from "../../../../registry/react/field";
import { Input, InputEmail, InputPassword, InputPhone } from "../../../../registry/react/input";
import { Textarea } from "../../../../registry/react/textarea";
import { Checkbox } from "../../../../registry/react/checkbox";
import { RadioGroup } from "../../../../registry/react/radio";
import { Skeleton } from "../../../../registry/react/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../../../registry/react/tabs";
import { Dialog, DialogClose } from "../../../../registry/react/dialog";
import {
  IconLogo,
  IconDashboard,
  IconServer,
  IconTerminal,
  IconBell,
  IconUser,
  IconLayers,
  IconLogout,
  IconActivity,
  IconCpu,
} from "../components/icons";

interface CatalogViewProps {
  size: UiSize;
}

export function CatalogView({ size }: CatalogViewProps) {
  const [btnLoading, setBtnLoading] = React.useState(false);
  const [catalogSwitch, setCatalogSwitch] = React.useState(true);
  const [catalogAgree, setCatalogAgree] = React.useState(true);
  const [catalogIndeterminate, setCatalogIndeterminate] = React.useState(true);
  const [catalogRadio, setCatalogRadio] = React.useState("email");
  const [dialogOpen, setDialogOpen] = React.useState(false);

  return (
    <div className="sc-view-container">
      <div className="sc-panel">
        <h2 className="sc-panel-title">Component Catalog & Style Guide</h2>
        <p className="sc-panel-subtitle">Atomic reference of all UI primitives across variants, tokens, and interactions</p>
      </div>

      {/* Buttons */}
      <div className="sc-panel">
        <h3 className="sc-panel-title">Buttons (Variants & States)</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          <Button variant="solid" size={size}>Solid</Button>
          <Button variant="outline" size={size}>Outline</Button>
          <Button variant="ghost" size={size}>Ghost</Button>
          <Button variant="soft" size={size}>Soft</Button>
          <Button variant="destructive" size={size}>Destructive</Button>
          <Button
            variant="solid"
            size={size}
            loading={btnLoading}
            onClick={() => {
              setBtnLoading(true);
              setTimeout(() => setBtnLoading(false), 1200);
            }}
          >
            {btnLoading ? "Loading..." : "Test Spinner"}
          </Button>
        </div>
      </div>

      {/* Badges */}
      <div className="sc-panel">
        <h3 className="sc-panel-title">Badges & Status Dots</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          <Badge variant="default" size={size}>Default</Badge>
          <Badge variant="secondary" size={size}>Secondary</Badge>
          <Badge variant="outline" size={size}>Outline</Badge>
          <Badge variant="success" size={size} dot>Online</Badge>
          <Badge variant="warning" size={size} dot>Pending</Badge>
          <Badge variant="destructive" size={size} dot>Failed</Badge>
          <Badge variant="outline" size="sm">Small</Badge>
          <Badge variant="outline" size="lg">Large</Badge>
        </div>
      </div>

      {/* Form Controls */}
      <div className="sc-panel">
        <h3 className="sc-panel-title">Form Controls & Toggles</h3>
        <div className="ui-grid" data-cols="2">
          <Field label="Standard Input">
            <Input size={size} placeholder="Regular text field..." />
          </Field>
          <Field label="Email Input">
            <InputEmail size={size} placeholder="user@domain.com" />
          </Field>
          <Field label="Password Input">
            <InputPassword size={size} placeholder="Enter password..." />
          </Field>
          <Field label="Phone Input">
            <InputPhone size={size} placeholder="+62 812 3456 7890" />
          </Field>
        </div>

        <div style={{ marginTop: "1rem" }}>
          <Field label="Textarea Multi-line">
            <Textarea size={size} placeholder="Type your multi-line notes here..." />
          </Field>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", marginTop: "1.5rem" }}>
          <div>
            <div style={{ fontWeight: 500, fontSize: "var(--ui-text-sm)", marginBottom: "0.5rem" }}>Checkboxes</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <Checkbox
                label="Agree to terms"
                size={size}
                checked={catalogAgree}
                onChange={(e) => setCatalogAgree(e.target.checked)}
              />
              <Checkbox
                label="Indeterminate mode"
                size={size}
                indeterminate={catalogIndeterminate}
                onChange={() => setCatalogIndeterminate((v) => !v)}
              />
              <Checkbox label="Disabled option" size={size} disabled />
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 500, fontSize: "var(--ui-text-sm)", marginBottom: "0.5rem" }}>Radio Group</div>
            <RadioGroup
              size={size}
              value={catalogRadio}
              onValueChange={setCatalogRadio}
              options={[
                { value: "email", label: "Email" },
                { value: "sms", label: "SMS" },
                { value: "webhook", label: "Webhook" },
              ]}
            />
          </div>

          <div>
            <div style={{ fontWeight: 500, fontSize: "var(--ui-text-sm)", marginBottom: "0.5rem" }}>Switch Toggles</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                <Switch size={size} checked={catalogSwitch} onCheckedChange={setCatalogSwitch} />
                <span style={{ fontSize: "var(--ui-text-sm)" }}>{catalogSwitch ? "Active" : "Inactive"}</span>
              </label>
              <label style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", opacity: 0.5 }}>
                <Switch size={size} disabled checked />
                <span style={{ fontSize: "var(--ui-text-sm)" }}>Disabled Active</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Dialog */}
      <div className="sc-panel">
        <h3 className="sc-panel-title">Interactive Tabs & Modals</h3>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginBottom: "1rem" }}>
          <Button size="sm" variant="outline" onClick={() => setDialogOpen(true)}>
            Open Sample Dialog
          </Button>
        </div>

        <Tabs defaultValue="tab-1">
          <TabsList>
            <TabsTrigger value="tab-1">General Architecture</TabsTrigger>
            <TabsTrigger value="tab-2">CSS Token Layers</TabsTrigger>
            <TabsTrigger value="tab-3">Blade & Alpine.js Parity</TabsTrigger>
          </TabsList>
          <TabsContent value="tab-1">
            <p style={{ fontSize: "var(--ui-text-sm)", color: "var(--ui-muted-fg)" }}>
              The copy-owned component architecture ensures maximum customizability with zero package lock-in.
            </p>
          </TabsContent>
          <TabsContent value="tab-2">
            <p style={{ fontSize: "var(--ui-text-sm)", color: "var(--ui-muted-fg)" }}>
              Modern Vanilla CSS layers (@layer tokens, base, components) eliminate style specificity conflicts.
            </p>
          </TabsContent>
          <TabsContent value="tab-3">
            <p style={{ fontSize: "var(--ui-text-sm)", color: "var(--ui-muted-fg)" }}>
              Full accessibility parity across React (Radix UI) and Laravel (Blade + Alpine.js).
            </p>
          </TabsContent>
        </Tabs>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Catalog Modal Dialog" description="Accessible modal with focus trapping and ESC-key support.">
          <p style={{ fontSize: "var(--ui-text-sm)", color: "var(--ui-muted-fg)" }}>
            Dialog rendered with Radix UI headless primitives and Vanilla CSS theme tokens.
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1rem" }}>
            <DialogClose asChild>
              <Button variant="solid">Close</Button>
            </DialogClose>
          </div>
        </Dialog>
      </div>

      {/* Reusable SVG Icon Library */}
      <div className="sc-panel">
        <h3 className="sc-panel-title">Reusable Standalone SVG Icons (React & Blade Ready)</h3>
        <p className="sc-panel-subtitle" style={{ marginBottom: "1rem" }}>
          Lightweight, zero-dependency W3C inline SVG icons for sidebar, actions, and telemetry across your projects
        </p>
        <div className="ui-grid" data-cols="4" style={{ gap: "0.75rem" }}>
          {[
            { name: "IconLogo", comp: <IconLogo size={20} /> },
            { name: "IconDashboard", comp: <IconDashboard size={20} /> },
            { name: "IconServer", comp: <IconServer size={20} /> },
            { name: "IconTerminal", comp: <IconTerminal size={20} /> },
            { name: "IconBell", comp: <IconBell size={20} /> },
            { name: "IconUser", comp: <IconUser size={20} /> },
            { name: "IconLayers", comp: <IconLayers size={20} /> },
            { name: "IconLogout", comp: <IconLogout size={20} /> },
            { name: "IconActivity", comp: <IconActivity size={20} /> },
            { name: "IconCpu", comp: <IconCpu size={20} /> },
          ].map((item) => (
            <div
              key={item.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.75rem 1rem",
                borderRadius: "var(--ui-radius-md)",
                border: "1px solid var(--ui-border)",
                backgroundColor: "var(--ui-surface)",
              }}
            >
              <div style={{ color: "var(--ui-primary)", display: "flex", alignItems: "center" }}>
                {item.comp}
              </div>
              <span style={{ fontSize: "var(--ui-text-xs)", fontFamily: "monospace", fontWeight: 500 }}>
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Skeletons */}
      <div className="sc-panel">
        <h3 className="sc-panel-title">Skeleton Loading Placeholders</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: "480px" }}>
          <Skeleton height="1.25rem" width="60%" />
          <Skeleton height="2.5rem" width="100%" />
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Skeleton height="2rem" width="5rem" />
            <Skeleton height="2rem" width="5rem" />
          </div>
        </div>
      </div>
    </div>
  );
}
export default CatalogView;
