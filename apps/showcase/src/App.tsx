import * as React from "react";
import { Button, type UiColor, type UiSize } from "../../../registry/react/button";
import { Checkbox } from "../../../registry/react/checkbox";
import { Field } from "../../../registry/react/field";
import { Input, InputEmail, InputPassword, InputPhone } from "../../../registry/react/input";
import { Textarea } from "../../../registry/react/textarea";
import { Search } from "../../../registry/react/search";
import { InputMedia } from "../../../registry/react/input-media";
import { Select, CascadingSelect } from "../../../registry/react/select";
import { RadioGroup } from "../../../registry/react/radio";
import { TimePicker } from "../../../registry/react/time-picker";
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from "../../../registry/react/card";
import { StatCard } from "../../../registry/react/stat-card";
import { DataTable, type TableVariant } from "../../../registry/react/table";
import { Progress } from "../../../registry/react/progress";
import { Skeleton } from "../../../registry/react/skeleton";
import { EmptyState } from "../../../registry/react/empty-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../registry/react/tabs";
import { UiChart } from "../../../registry/react/chart";
import { Alert } from "../../../registry/react/alert";
import { Dialog, DialogClose, ConfirmDialog } from "../../../registry/react/dialog";
import { Toast, ToastProvider, type ToastItem } from "../../../registry/react/toast";
import { FilePreview, type AttachedFile } from "../../../registry/react/file-preview";
import { Calendar, type DateRange } from "../../../registry/react/calendar";
import {
  AppShell,
  SidebarFooter,
  SidebarGroup,
  SidebarLink,
  SidebarSublink,
  SidebarSubmenu,
} from "../../../registry/react/app-shell";
import { Navbar } from "../../../registry/react/navbar";
import { AuthCard } from "../../../registry/react/auth-card";
import { AccountProfile } from "../../../registry/react/account-profile";

const ACCENTS: UiColor[] = ["default", "blue", "green", "yellow"];
const SIZES: UiSize[] = ["xs", "sm", "md", "lg", "xl"];
const FOOD_OPTIONS = [
  { value: "apel", label: "Apel Fuji", category: "Buah" },
  { value: "mangga", label: "Mangga Harum Manis", category: "Buah" },
  { value: "alpukat", label: "Alpukat Mentega", category: "Buah" },
  { value: "bayam", label: "Bayam Organik", category: "Sayuran" },
  { value: "brokoli", label: "Brokoli Hijau", category: "Sayuran" },
  { value: "burger", label: "Cheese Burger", category: "Fast Food" },
  { value: "fried-chicken", label: "Crispy Chicken", category: "Fast Food" },
  { value: "sushi", label: "Salmon Sushi", category: "Japanese" },
  { value: "ramen", label: "Tonkotsu Ramen", category: "Japanese" },
  { value: "nasi-goreng", label: "Nasi Goreng Spesial", category: "Asian" },
  { value: "pad-thai", label: "Pad Thai", category: "Asian" },
];

const WILAYAH_DATA: Record<
  string,
  { label: string; cities: Record<string, { label: string; districts: Array<{ value: string; label: string }> }> }
> = {
  "dki-jakarta": {
    label: "DKI Jakarta",
    cities: {
      "jakarta-selatan": {
        label: "Jakarta Selatan",
        districts: [
          { value: "kebayoran-baru", label: "Kebayoran Baru" },
          { value: "tebet", label: "Tebet" },
          { value: "cilandak", label: "Cilandak" },
        ],
      },
      "jakarta-pusat": {
        label: "Jakarta Pusat",
        districts: [
          { value: "menteng", label: "Menteng" },
          { value: "gambir", label: "Gambir" },
        ],
      },
    },
  },
  "jawa-barat": {
    label: "Jawa Barat",
    cities: {
      "bandung": {
        label: "Kota Bandung",
        districts: [
          { value: "coblong", label: "Coblong" },
          { value: "sukajadi", label: "Sukajadi" },
        ],
      },
      "bekasi": {
        label: "Kota Bekasi",
        districts: [
          { value: "bekasi-barat", label: "Bekasi Barat" },
          { value: "bekasi-selatan", label: "Bekasi Selatan" },
        ],
      },
    },
  },
  "jawa-timur": {
    label: "Jawa Timur",
    cities: {
      "surabaya": {
        label: "Kota Surabaya",
        districts: [
          { value: "gubeng", label: "Gubeng" },
          { value: "wonokromo", label: "Wonokromo" },
        ],
      },
      "malang": {
        label: "Kota Malang",
        districts: [
          { value: "klojen", label: "Klojen" },
          { value: "lowokwaru", label: "Lowokwaru" },
        ],
      },
    },
  },
};

const formatRupiah = (amount: number) =>
  `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;

const INITIAL_NODES = Array.from({ length: 125 }, (_, idx) => {
  const num = idx + 1;
  const states = ["online", "warning", "critical", "offline"] as const;
  const regions = ["ap-southeast-3", "ap-southeast-1", "us-east-1"] as const;
  const costAmount = 850_000 + ((idx * 375_000) % 6_500_000);
  const day = String(1 + (idx % 27)).padStart(2, "0");
  const hour = String(8 + (idx % 14)).padStart(2, "0");
  const min = String((idx * 7) % 60).padStart(2, "0");
  return {
    id: `node-${num}`,
    name: `node-jkt-${String(num).padStart(3, "0")}`,
    region: regions[idx % regions.length],
    status: states[idx % 4 === 3 ? 1 : idx % 11 === 0 ? 2 : 0],
    cpu: `${18 + ((idx * 17) % 75)}%`,
    latency: `${14 + ((idx * 13) % 140)} ms`,
    cost: formatRupiah(costAmount),
    updatedAt: `2026-11-${day} ${hour}:${min}`,
  };
});

const SAMPLE_ATTACHMENTS: AttachedFile[] = [
  {
    id: "att-1",
    name: "architecture-diagram.svg",
    size: "420 KB",
    type: "image",
    url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='240' viewBox='0 0 400 240'%3E%3Crect width='400' height='240' fill='%23161920'/%3E%3Crect x='40' y='80' width='120' height='80' rx='10' fill='%23cc232a'/%3E%3Crect x='240' y='80' width='120' height='80' rx='10' fill='%232563eb'/%3E%3Cpath d='M160 120h80' stroke='%23ffffff' stroke-width='4'/%3E%3C/svg%3E",
  },
  {
    id: "att-2",
    name: "incident-report-nov.pdf",
    size: "1.8 MB",
    type: "pdf",
    url: "data:text/html;charset=utf-8,%3Chtml%3E%3Cbody%20style%3D'font-family%3Asans-serif%3Bpadding%3A24px%3Bcolor%3A%2318181b%3Bbackground%3A%23fff'%3E%3Ch2%3EIncident%20Report%20-%20November%3C%2Fh2%3E%3Cp%3ESummary%3A%20API%20Gateway%2099.92%25%20uptime.%20Zero%20critical%20data%20loss.%3C%2Fp%3E%3C%2Fbody%3E%3C%2Fhtml%3E",
  },
  {
    id: "att-3",
    name: "server-checklist.docx",
    size: "310 KB",
    type: "doc",
    url: "data:text/plain;charset=utf-8,Checklist%20Server",
  },
];

export function App() {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [accent, setAccent] = React.useState<UiColor>("default");
  const [size, setSize] = React.useState<UiSize>("md");
  const [query, setQuery] = React.useState("");
  const [logSearchHits, setLogSearchHits] = React.useState(0);
  const [region, setRegion] = React.useState("ap-southeast-1");
  const [services, setServices] = React.useState<string[]>(["api", "worker"]);
  const [favoriteFoods, setFavoriteFoods] = React.useState<string[]>(["sushi", "mangga"]);
  const [foodSearchHits, setFoodSearchHits] = React.useState(0);
  const [lastFoodQuery, setLastFoodQuery] = React.useState("");
  const [agree, setAgree] = React.useState(true);
  const [indeterminate, setIndeterminate] = React.useState(true);
  const [notifyChannel, setNotifyChannel] = React.useState("email");
  const [scheduleTime, setScheduleTime] = React.useState("09:30");
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const [nodes, setNodes] = React.useState(INITIAL_NODES);
  const [tableVariant, setTableVariant] = React.useState<TableVariant>("default");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [singleDate, setSingleDate] = React.useState<string | null>("2026-11-27");
  const [dateRange, setDateRange] = React.useState<DateRange>({ start: "2026-11-24", end: "2026-12-03" });
  const [emailTouched, setEmailTouched] = React.useState(false);
  const [emailValid, setEmailValid] = React.useState(false);
  const [wilayah, setWilayah] = React.useState<Record<string, string>>({});

  const [createOpen, setCreateOpen] = React.useState(false);
  const [createDraft, setCreateDraft] = React.useState({ name: "", region: "ap-southeast-3", cost: "" });
  const [createDiscardOpen, setCreateDiscardOpen] = React.useState(false);
  const [createSubmitOpen, setCreateSubmitOpen] = React.useState(false);

  const [editingNodeId, setEditingNodeId] = React.useState<string | null>(null);
  const [editDraft, setEditDraft] = React.useState({ name: "", region: "", cost: "" });
  const [editInitial, setEditInitial] = React.useState({ name: "", region: "", cost: "" });
  const [editDiscardOpen, setEditDiscardOpen] = React.useState(false);
  const [editSubmitOpen, setEditSubmitOpen] = React.useState(false);

  const [deployOpen, setDeployOpen] = React.useState(false);
  const [deployAction, setDeployAction] = React.useState<"deploy" | "reject" | null>(null);

  const isCreateDirty = Boolean(createDraft.name.trim() || createDraft.cost.trim());
  const isEditDirty =
    editDraft.name !== editInitial.name ||
    editDraft.region !== editInitial.region ||
    editDraft.cost !== editInitial.cost;

  const openEditModal = (node: (typeof INITIAL_NODES)[number]) => {
    const initial = { name: node.name, region: node.region, cost: node.cost };
    setEditingNodeId(node.id);
    setEditInitial(initial);
    setEditDraft(initial);
  };

  const pushMultiToasts = () => {
    const now = Date.now();
    setToasts([
      {
        id: `${now}-1`,
        open: true,
        variant: "success",
        title: "Pengajuan Baru #104",
        description: "Permintaan akses server produksi menunggu persetujuan.",
        href: "#pengajuan-104",
        actionLabel: "Lihat pengajuan",
      },
      {
        id: `${now}-2`,
        open: true,
        variant: "default",
        title: "Sync Cluster Selesai",
        description: "6 node di ap-southeast-3 berhasil diperbarui.",
        href: "#cluster-status",
        actionLabel: "Cek node",
      },
      {
        id: `${now}-3`,
        open: true,
        variant: "destructive",
        title: "Threshold CPU 92%",
        description: "worker-sg-02 melewati batas peringatan.",
        href: "#alert-worker-sg-02",
        actionLabel: "Investigasi",
      },
    ]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.map((item) => (item.id === id ? { ...item, open: false } : item)));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 170);
  };

  const [submitting, setSubmitting] = React.useState(false);

  const deleteWithUndo = (idsToDelete: string[]) => {
    const snapshot = nodes
      .map((item, index) => ({ item, index }))
      .filter((entry) => idsToDelete.includes(entry.item.id));
    if (snapshot.length === 0) return;

    setNodes((prev) => prev.filter((n) => !idsToDelete.includes(n.id)));
    setSelectedIds((prev) => prev.filter((id) => !idsToDelete.includes(id)));

    const toastId = `undo-${Date.now()}`;
    setToasts((prev) => [
      ...prev,
      {
        id: toastId,
        open: true,
        duration: 5000,
        variant: "destructive",
        title: `${snapshot.length} node dihapus`,
        description: "Klik Undo dalam 5 detik untuk mengembalikan.",
        actionButtonLabel: "Undo",
        onAction: () => {
          setNodes((curr) => {
            const copy = [...curr];
            for (const entry of snapshot) {
              copy.splice(Math.min(entry.index, copy.length), 0, entry.item);
            }
            return copy;
          });
          dismissToast(toastId);
        },
      },
    ]);
  };

  const bulkSetOnline = () => {
    setNodes((prev) => prev.map((n) => (selectedIds.includes(n.id) ? { ...n, status: "online" } : n)));
    setSelectedIds([]);
  };

  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  React.useEffect(() => {
    if (accent === "default") {
      document.documentElement.removeAttribute("data-accent");
    } else {
      document.documentElement.setAttribute("data-accent", accent);
    }
  }, [accent]);

  return (
    <ToastProvider>
      <main className="sc-shell">
        <header className="sc-topbar">
          <div>
            <strong>Design Template Showcase</strong>
            <div style={{ fontSize: "0.75rem", color: "var(--ui-muted-fg)" }}>
              Vanilla CSS + React + Laravel/Blade
            </div>
          </div>

          <div className="sc-controls">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            >
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </Button>

            {ACCENTS.map((c) => (
              <Button
                key={c}
                size="xs"
                variant={accent === c ? "solid" : "outline"}
                color={c}
                onClick={() => setAccent(c)}
              >
                {c}
              </Button>
            ))}

            <Select
              className="sc-size-select"
              size="sm"
              value={size}
              onValueChange={(v) => setSize(v as UiSize)}
              options={SIZES.map((s) => ({ value: s, label: `Size: ${s}` }))}
            />
          </div>
        </header>

        <section className="sc-section">
          <h2 className="sc-section-title">Buttons (Variants & Icons)</h2>
          <div className="sc-row">
            <Button
              size={size}
              leftIcon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              }
            >
              Buat Pengajuan
            </Button>
            <Button
              variant="outline"
              size={size}
              rightIcon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              }
            >
              Lanjutkan
            </Button>
            <Button variant="soft" size={size}>Soft</Button>
            <Button variant="ghost" size={size}>Ghost</Button>
            <Button variant="destructive" size={size}>Hapus</Button>
            <Button
              size={size}
              loading={submitting}
              onClick={() => {
                setSubmitting(true);
                window.setTimeout(() => setSubmitting(false), 1500);
              }}
            >
              {submitting ? "Menyimpan..." : "Test Loading"}
            </Button>
            <Button
              variant="outline"
              size={size}
              iconOnly
              aria-label="Refresh data"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
            </Button>
          </div>
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">Monitoring Overview</h2>
          <div className="ui-grid" data-cols="4">
            <StatCard label="Requests / min" value="48,290,999,222,000,888,123,828" delta="+12.4%" trend="up" size={size} />
            <StatCard label="Total Revenue" value={48290000} compact delta="+8.2%" trend="up" color="green" size={size} />
            <StatCard label="Error Rate" value="0.18%" delta="-0.04%" trend="down" sentiment="positive" color="yellow" size={size} />
            <StatCard label="Active Nodes" value="24 / 24" color="blue" size={size} />
          </div>

          <div className="ui-grid" data-cols="3">
            <Progress label="CPU Usage" value={46} status="success" size={size} />
            <Progress label="Memory Usage" value={74} status="warning" size={size} />
            <Progress label="Disk IOPS" value={91} status="critical" size={size} />
          </div>
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">Charts (Curve/Sharp Line, Combo Bar+Line, Multi-Layer Donut, Value/%)</h2>
          <div className="ui-grid" data-cols="2">
            <UiChart
              title="Traffic 24H (Line Curve)"
              type="line"
              lineStyle="curve"
              size={size}
              labels={["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"]}
              datasets={[
                { label: "HTTP 2xx", data: [140, 95, 110, 260, 410, 350, 520, 470, 310, 590, 480, 230] },
                { label: "HTTP 4xx", data: [12, 48, 19, 32, 85, 44, 62, 110, 38, 74, 29, 16] },
              ]}
            />
            <UiChart
              title="Latency Spike ms (Line Sharp / Patah)"
              type="line"
              lineStyle="sharp"
              size={size}
              labels={["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"]}
              datasets={[
                { label: "P95 ms", data: [42, 118, 55, 89, 195, 72, 64, 240, 91, 134, 68, 49] },
              ]}
            />
            <UiChart
              title="Request & Target (Combo Bar + Line)"
              type="combo"
              lineStyle="curve"
              size={size}
              labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]}
              datasets={[
                { label: "Throughput (k)", type: "bar", data: [120, 165, 140, 210, 190, 250, 230, 280] },
                { label: "SLA Target", type: "line", data: [130, 145, 160, 175, 190, 205, 220, 240] },
              ]}
            />
            <UiChart
              title="Conversion & SLA % by Region (Vertical Bar)"
              type="bar"
              orientation="vertical"
              valueFormat="percent"
              yMin={50}
              size={size}
              labels={["SG", "JKT", "TYO", "SYD", "IAD", "FRA", "LON", "BOM"]}
              datasets={[{ label: "Score %", data: [98, 74, 91, 63, 88, 95, 57, 81] }]}
            />
            <UiChart
              title="CPU Utilization % (Horizontal Bar)"
              type="bar"
              orientation="horizontal"
              valueFormat="percent"
              size={size}
              labels={["Auth", "Billing", "Search", "Media", "Notify", "Gateway"]}
              datasets={[{ label: "CPU %", data: [22, 79, 93, 41, 15, 66] }]}
            />
            <UiChart
              title="Cluster Load % (Stacked Bar Vertical)"
              type="stacked-bar"
              orientation="vertical"
              valueFormat="percent"
              size={size}
              labels={["Node A", "Node B", "Node C", "Node D", "Node E", "Node F"]}
              datasets={[
                { label: "CPU %", data: [18, 55, 12, 72, 34, 48] },
                { label: "RAM %", data: [62, 25, 48, 18, 51, 22] },
                { label: "I/O %", data: [10, 15, 32, 6, 9, 25] },
              ]}
            />
            <UiChart
              title="Queue Breakdown % (Stacked Bar Horizontal)"
              type="stacked-bar"
              orientation="horizontal"
              valueFormat="percent"
              size={size}
              labels={["Emails", "Webhooks", "Exports", "Reports", "Sync"]}
              datasets={[
                { label: "Success %", data: [92, 61, 84, 97, 48] },
                { label: "Retried %", data: [6, 24, 11, 2, 33] },
                { label: "Failed %", data: [2, 15, 5, 1, 19] },
              ]}
            />
            <UiChart
              title="Status Share % (Pie)"
              type="pie"
              valueFormat="percent"
              size={size}
              labels={["2xx", "3xx", "4xx", "5xx", "Timeout", "Blocked"]}
              datasets={[{ label: "Share", data: [48, 16, 14, 9, 7, 6] }]}
            />
            <UiChart
              title="Pengeluaran Tahunan — 2020 vs 2026 (Multi-Layer Donut)"
              type="donut"
              valueFormat="number"
              valueSuffix=" jt"
              size={size}
              labels={["Operasional", "Infrastruktur", "SDM", "Marketing", "R&D", "Keamanan", "Lainnya"]}
              datasets={[
                { label: "2026", data: [145, 110, 85, 52, 38, 29, 18] },
                { label: "2020", data: [95, 72, 60, 34, 24, 19, 12] },
              ]}
            />
          </div>
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">Forms, Multi-Select, Checkbox & Media Input</h2>
          <Card variant="accent">
            <CardHeader>
              <CardTitle>Alert Rule Configuration</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="ui-grid" data-cols="2">
                <Field
                  label="Search Logs (Debounce 300ms)"
                  htmlFor="sc-search"
                  hint={`API search hits: ${logSearchHits}${query ? ` (query: "${query}")` : ""}`}
                >
                  <Search
                    id="sc-search"
                    value={query}
                    onChange={setQuery}
                    debounceMs={300}
                    onDebouncedChange={() => setLogSearchHits((c) => c + 1)}
                    size={size}
                  />
                </Field>
                <Field label="Target Region (Single Select)">
                  <Select
                    size={size}
                    value={region}
                    onValueChange={setRegion}
                    options={[
                      { value: "ap-southeast-1", label: "Singapore (ap-southeast-1)" },
                      { value: "ap-southeast-3", label: "Jakarta (ap-southeast-3)" },
                      { value: "us-east-1", label: "N. Virginia (us-east-1)" },
                    ]}
                  />
                </Field>
                <Field label="Monitored Services (Multi-Select)">
                  <Select
                    multiple
                    size={size}
                    value={services}
                    onValueChange={setServices}
                    placeholder="Select services..."
                    options={[
                      { value: "api", label: "API Gateway" },
                      { value: "worker", label: "Queue Worker" },
                      { value: "db", label: "Primary DB" },
                      { value: "cache", label: "Redis Cache" },
                    ]}
                  />
                </Field>
                <Field
                  label="Makanan Favorit (Search + Kategori + Debounce 300ms)"
                  hint={`API search hits: ${foodSearchHits}${lastFoodQuery ? ` (query: "${lastFoodQuery}")` : ""}`}
                >
                  <Select
                    multiple
                    searchable
                    debounceMs={300}
                    size={size}
                    value={favoriteFoods}
                    onValueChange={setFavoriteFoods}
                    onSearchChange={(q) => {
                      setLastFoodQuery(q);
                      setFoodSearchHits((c) => c + 1);
                    }}
                    placeholder="Cari makanan atau kategori..."
                    searchPlaceholder="Ketik buah, sushi, asian..."
                    options={FOOD_OPTIONS}
                  />
                </Field>
                <Field label="Rule Name" htmlFor="rule-name" hint="Gunakan nama unik per service.">
                  <Input
                    id="rule-name"
                    placeholder="high-cpu-alert"
                    size={size}
                    icon={
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                      </svg>
                    }
                  />
                </Field>
                <Field
                  label="Email Notifikasi"
                  htmlFor="rule-email"
                  error={emailTouched && !emailValid ? "Format email tidak valid (contoh: ops@domain.com)." : undefined}
                >
                  <InputEmail
                    id="rule-email"
                    placeholder="ops@example.com"
                    size={size}
                    onBlur={() => setEmailTouched(true)}
                    onValidChange={(valid) => setEmailValid(valid)}
                  />
                </Field>
                <Field label="No. Telepon (Angka Saja)" htmlFor="rule-phone" hint="Mendukung nomor dalam & luar negeri.">
                  <InputPhone id="rule-phone" placeholder="6281234567890" size={size} />
                </Field>
                <Field label="Webhook Secret / Password" htmlFor="rule-pass">
                  <InputPassword id="rule-pass" placeholder="Masukkan password..." size={size} />
                </Field>
                <Field label="Pilih Jam Jadwal (1 Menit)" hint={`Terpilih: ${scheduleTime}`}>
                  <TimePicker value={scheduleTime} onValueChange={setScheduleTime} size={size} />
                </Field>
              </div>

              <div style={{ marginTop: "1rem" }} className="ui-grid" data-cols="2">
                <Field label="Channel Prioritas (Radio)">
                  <RadioGroup
                    orientation="horizontal"
                    size={size}
                    value={notifyChannel}
                    onValueChange={setNotifyChannel}
                    options={[
                      { value: "email", label: "Email" },
                      { value: "whatsapp", label: "WhatsApp" },
                      { value: "webhook", label: "Webhook" },
                    ]}
                  />
                </Field>
                <Field label="Opsi Tambahan (Checkbox)" required={false}>
                  <div className="sc-row">
                    <Checkbox
                      label="Enable real-time alert"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      size={size}
                    />
                    <Checkbox
                      label="Partial nodes selected"
                      indeterminate={indeterminate}
                      onChange={() => setIndeterminate((v) => !v)}
                      color="blue"
                      size={size}
                    />
                    <Checkbox label="Disabled option" disabled size={size} />
                  </div>
                </Field>
              </div>

              <div style={{ marginTop: "1rem" }}>
                <CascadingSelect
                  size={size}
                  value={wilayah}
                  onValueChange={setWilayah}
                  levels={[
                    {
                      key: "provinsi",
                      label: "Provinsi",
                      getOptions: () =>
                        Object.entries(WILAYAH_DATA).map(([value, item]) => ({
                          value,
                          label: item.label,
                        })),
                    },
                    {
                      key: "kota",
                      label: "Kab/Kota",
                      getOptions: (vals) => {
                        const prov = WILAYAH_DATA[vals.provinsi];
                        if (!prov) return [];
                        return Object.entries(prov.cities).map(([value, item]) => ({
                          value,
                          label: item.label,
                        }));
                      },
                    },
                    {
                      key: "kelurahan",
                      label: "Kelurahan",
                      getOptions: (vals) =>
                        WILAYAH_DATA[vals.provinsi]?.cities[vals.kota]?.districts ?? [],
                    },
                  ]}
                />
              </div>

              <div style={{ marginTop: "1rem" }} className="ui-grid" data-cols="2">
                <Field label="Incident Notes (Opsional)" htmlFor="notes" required={false}>
                  <Textarea id="notes" placeholder="Catatan eskalasi..." size={size} required={false} />
                </Field>
                <Field
                  label="Upload & Preview File (Gambar, Video, PDF, Excel, Word)"
                  hint="Maks 10 MB per file. Klik item atau ikon mata untuk preview sebelum kirim."
                >
                  <InputMedia size={size} maxSizeMb={10} />
                </Field>
              </div>
            </CardBody>
            <CardFooter>
              <Button variant="outline" size={size} onClick={pushMultiToasts}>
                Trigger Multi Toast
              </Button>
              <Button size={size} onClick={() => setCreateOpen(true)}>
                Input Node Baru
              </Button>
              <Button
                variant="outline"
                size={size}
                onClick={() => nodes[0] && openEditModal(nodes[0])}
              >
                Edit Node #1
              </Button>
              <Button variant="outline" size={size} onClick={() => setDeployOpen(true)}>
                Modal Deploy / Tolak
              </Button>

              <Dialog
                open={createOpen}
                onOpenChange={(next) => {
                  if (!next && isCreateDirty) {
                    setCreateDiscardOpen(true);
                    return;
                  }
                  setCreateOpen(next);
                }}
                size={size}
                title="Tambah Node Baru"
                description="Isi data node. Menutup modal saat sudah terisi akan meminta konfirmasi."
                footer={
                  <>
                    <Button
                      variant="ghost"
                      size={size}
                      onClick={() => {
                        if (isCreateDirty) setCreateDiscardOpen(true);
                        else setCreateOpen(false);
                      }}
                    >
                      Batal
                    </Button>
                    <Button
                      size={size}
                      disabled={!createDraft.name.trim()}
                      onClick={() => setCreateSubmitOpen(true)}
                    >
                      Simpan
                    </Button>
                  </>
                }
              >
                <div className="ui-grid" data-cols="1">
                  <Field label="Nama Node" htmlFor="new-node-name">
                    <Input
                      id="new-node-name"
                      size={size}
                      placeholder="node-jkt-999"
                      value={createDraft.name}
                      onChange={(e) => setCreateDraft((d) => ({ ...d, name: e.target.value }))}
                    />
                  </Field>
                  <Field label="Region">
                    <Select
                      size={size}
                      value={createDraft.region}
                      onValueChange={(v) => setCreateDraft((d) => ({ ...d, region: v }))}
                      options={[
                        { value: "ap-southeast-3", label: "Jakarta (ap-southeast-3)" },
                        { value: "ap-southeast-1", label: "Singapore (ap-southeast-1)" },
                        { value: "us-east-1", label: "N. Virginia (us-east-1)" },
                      ]}
                    />
                  </Field>
                  <Field label="Biaya Bulanan (Rp)" htmlFor="new-node-cost" required={false}>
                    <Input
                      id="new-node-cost"
                      size={size}
                      placeholder="1500000"
                      value={createDraft.cost}
                      onChange={(e) =>
                        setCreateDraft((d) => ({ ...d, cost: e.target.value.replace(/\D/g, "") }))
                      }
                    />
                  </Field>
                </div>
              </Dialog>

              <ConfirmDialog
                open={createDiscardOpen}
                onOpenChange={setCreateDiscardOpen}
                destructive
                title="Batalkan Input?"
                description="Sudah ada data yang diisi. Yakin ingin membatalkan dan menghapus isian?"
                confirmLabel="Ya, Batalkan"
                onConfirm={() => {
                  setCreateDraft({ name: "", region: "ap-southeast-3", cost: "" });
                  setCreateOpen(false);
                }}
              />

              <ConfirmDialog
                open={createSubmitOpen}
                onOpenChange={setCreateSubmitOpen}
                title="Simpan Node Baru?"
                description={`Node "${createDraft.name}" akan ditambahkan ke daftar cluster.`}
                confirmLabel="Ya, Simpan"
                onConfirm={() => {
                  const costNum = Number(createDraft.cost || "1250000");
                  setNodes((prev) => [
                    {
                      id: `node-${Date.now()}`,
                      name: createDraft.name.trim(),
                      region: createDraft.region as "ap-southeast-3" | "ap-southeast-1" | "us-east-1",
                      status: "online",
                      cpu: "22%",
                      latency: "18 ms",
                      cost: formatRupiah(costNum),
                      updatedAt: "2026-11-27 16:20",
                    },
                    ...prev,
                  ]);
                  setToasts((prev) => [
                    ...prev,
                    {
                      id: `add-${Date.now()}`,
                      open: true,
                      duration: 3000,
                      variant: "success",
                      title: "Node ditambahkan",
                      description: `${createDraft.name.trim()} berhasil disimpan.`,
                    },
                  ]);
                  setCreateDraft({ name: "", region: "ap-southeast-3", cost: "" });
                  setCreateOpen(false);
                }}
              />

              <Dialog
                open={Boolean(editingNodeId)}
                onOpenChange={(next) => {
                  if (!next) {
                    if (isEditDirty) {
                      setEditDiscardOpen(true);
                      return;
                    }
                    setEditingNodeId(null);
                  }
                }}
                size={size}
                title="Edit Node"
                description="Perubahan data akan memicu konfirmasi saat dibatalkan atau disimpan."
                footer={
                  <>
                    <Button
                      variant="ghost"
                      size={size}
                      onClick={() => {
                        if (isEditDirty) setEditDiscardOpen(true);
                        else setEditingNodeId(null);
                      }}
                    >
                      Batal
                    </Button>
                    <Button
                      size={size}
                      disabled={!isEditDirty || !editDraft.name.trim()}
                      onClick={() => setEditSubmitOpen(true)}
                    >
                      Simpan Perubahan
                    </Button>
                  </>
                }
              >
                <div className="ui-grid" data-cols="1">
                  <Field label="Nama Node" htmlFor="edit-node-name">
                    <Input
                      id="edit-node-name"
                      size={size}
                      value={editDraft.name}
                      onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
                    />
                  </Field>
                  <Field label="Region">
                    <Select
                      size={size}
                      value={editDraft.region}
                      onValueChange={(v) => setEditDraft((d) => ({ ...d, region: v }))}
                      options={[
                        { value: "ap-southeast-3", label: "Jakarta (ap-southeast-3)" },
                        { value: "ap-southeast-1", label: "Singapore (ap-southeast-1)" },
                        { value: "us-east-1", label: "N. Virginia (us-east-1)" },
                      ]}
                    />
                  </Field>
                  <Field label="Biaya Bulanan" htmlFor="edit-node-cost">
                    <Input
                      id="edit-node-cost"
                      size={size}
                      value={editDraft.cost}
                      onChange={(e) => setEditDraft((d) => ({ ...d, cost: e.target.value }))}
                    />
                  </Field>
                </div>
              </Dialog>

              <ConfirmDialog
                open={editDiscardOpen}
                onOpenChange={setEditDiscardOpen}
                destructive
                title="Batalkan Perubahan?"
                description="Ada perubahan data yang belum disimpan. Yakin ingin keluar?"
                confirmLabel="Ya, Buang Perubahan"
                onConfirm={() => setEditingNodeId(null)}
              />

              <ConfirmDialog
                open={editSubmitOpen}
                onOpenChange={setEditSubmitOpen}
                title="Simpan Perubahan Node?"
                description={`Perubahan pada "${editDraft.name}" akan diterapkan.`}
                confirmLabel="Ya, Perbarui"
                onConfirm={() => {
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === editingNodeId
                        ? {
                            ...n,
                            name: editDraft.name.trim(),
                            region: editDraft.region as "ap-southeast-3" | "ap-southeast-1" | "us-east-1",
                            cost: editDraft.cost,
                            updatedAt: "2026-11-27 16:22",
                          }
                        : n
                    )
                  );
                  setToasts((prev) => [
                    ...prev,
                    {
                      id: `edit-${Date.now()}`,
                      open: true,
                      duration: 3000,
                      variant: "success",
                      title: "Node diperbarui",
                      description: `${editDraft.name.trim()} berhasil diperbarui.`,
                    },
                  ]);
                  setEditingNodeId(null);
                }}
              />

              <Dialog
                open={deployOpen}
                onOpenChange={setDeployOpen}
                size={size}
                showCloseButton={false}
                title="Confirm Rule Deployment"
                description="Aturan monitoring akan aktif di semua node produksi."
                footer={
                  <>
                    <DialogClose asChild>
                      <Button variant="ghost" size={size}>Tutup</Button>
                    </DialogClose>
                    <Button
                      variant="destructive"
                      size={size}
                      onClick={() => setDeployAction("reject")}
                    >
                      Tolak Deploy
                    </Button>
                    <Button size={size} onClick={() => setDeployAction("deploy")}>
                      Deploy
                    </Button>
                  </>
                }
              >
                <Alert
                  variant="soft"
                  title="Perhatian"
                  description="Threshold CPU > 90% akan mengirim notifikasi ke channel #ops-alerts."
                />
              </Dialog>

              <ConfirmDialog
                open={deployAction !== null}
                onOpenChange={(next) => {
                  if (!next) setDeployAction(null);
                }}
                destructive={deployAction === "reject"}
                title={
                  deployAction === "reject"
                    ? "Konfirmasi Penolakan Deploy"
                    : "Konfirmasi Deploy Rule"
                }
                description={
                  deployAction === "reject"
                    ? "Yakin menolak pengajuan deploy ini? Status akan dikembalikan ke pengaju."
                    : "Yakin ingin mengirim dan mengaktifkan rule deployment sekarang?"
                }
                confirmLabel={deployAction === "reject" ? "Ya, Tolak" : "Ya, Kirim Deploy"}
                onConfirm={() => {
                  const isReject = deployAction === "reject";
                  setToasts((prev) => [
                    ...prev,
                    {
                      id: `deploy-${Date.now()}`,
                      open: true,
                      duration: 3500,
                      variant: isReject ? "destructive" : "success",
                      title: isReject ? "Deploy Ditolak" : "Rule Di-deploy",
                      description: isReject
                        ? "Pengajuan deploy ditolak dan catatan dikirim."
                        : "Rule monitoring aktif di cluster produksi.",
                    },
                  ]);
                  setDeployOpen(false);
                }}
              />
            </CardFooter>
          </Card>
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">File Preview & Calendar (Single, Berderet, Disabled)</h2>
          <Card>
            <CardHeader>
              <CardTitle>Attached Files</CardTitle>
            </CardHeader>
            <CardBody>
              <FilePreview files={SAMPLE_ATTACHMENTS} />
            </CardBody>
          </Card>

          <div className="ui-grid" data-cols="2">
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <span style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)" }}>
                Kalender Range Berderet (2 Bulan): {dateRange.start ?? "-"} s/d {dateRange.end ?? "-"}
              </span>
              <Calendar
                mode="range"
                months={2}
                range={dateRange}
                onRangeChange={setDateRange}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <span style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)" }}>
                Kalender Single + Disabled Weekends & Tanggal Tertentu: {singleDate ?? "-"}
              </span>
              <Calendar
                mode="single"
                months={1}
                value={singleDate}
                onValueChange={setSingleDate}
                disabledWeekends
                disabledDates={["2026-11-25", "2026-11-26"]}
              />
            </div>
          </div>
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">DataTable (Yajra-Style: Search, Filter Kolom, Sort, Bulk Action & Pagination)</h2>
          <div className="sc-row" style={{ marginBottom: "0.75rem" }}>
            {(["default", "bordered", "plain"] as const).map((v) => (
              <Button
                key={v}
                size="xs"
                variant={tableVariant === v ? "solid" : "outline"}
                onClick={() => setTableVariant(v)}
              >
                Table: {v}
              </Button>
            ))}
          </div>
          <DataTable
            size={size}
            variant={tableVariant}
            data={nodes}
            selectable
            selectedIds={selectedIds}
            onSelectedIdsChange={(ids) => setSelectedIds(ids.map(String))}
            searchPlaceholder="Cari node, region, status, biaya, tanggal..."
            columns={[
              { data: "name", label: "Node", filterType: "text" },
              {
                data: "region",
                label: "Region",
                filterType: "select",
                filterOptions: [
                  { value: "ap-southeast-3", label: "ap-southeast-3" },
                  { value: "ap-southeast-1", label: "ap-southeast-1" },
                  { value: "us-east-1", label: "us-east-1" },
                ],
              },
              {
                data: "status",
                label: "Status",
                filterType: "select",
                filterOptions: [
                  { value: "online", label: "online" },
                  { value: "warning", label: "warning" },
                  { value: "critical", label: "critical" },
                ],
              },
              { data: "cpu", label: "CPU" },
              { data: "latency", label: "Latency" },
              { data: "cost", label: "Biaya/Bulan" },
              { data: "updatedAt", label: "Update Terakhir" },
            ]}
            bulkActions={
              <>
                <Button size="sm" variant="outline" onClick={bulkSetOnline}>
                  Set Online
                </Button>
                <Button size="sm" variant="destructive" onClick={() => deleteWithUndo(selectedIds)}>
                  Hapus Terpilih
                </Button>
              </>
            }
            renderActions={(node) => (
              <>
                <Button
                  size="xs"
                  variant="outline"
                  iconOnly
                  aria-label={`Detail ${node.name}`}
                  title="Detail"
                  onClick={() =>
                    setToasts((prev) => [
                      ...prev,
                      {
                        id: `detail-${Date.now()}`,
                        open: true,
                        duration: 3000,
                        variant: "default",
                        title: `Detail ${node.name}`,
                        description: `Status: ${node.status} · CPU: ${node.cpu} · Latency: ${node.latency}`,
                      },
                    ])
                  }
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  iconOnly
                  aria-label={`Edit ${node.name}`}
                  title="Edit"
                  onClick={() => openEditModal(node)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  iconOnly
                  aria-label={`Set Online ${node.name}`}
                  title="Set Online"
                  onClick={() => {
                    setNodes((prev) =>
                      prev.map((n) => (n.id === node.id ? { ...n, status: "online" } : n))
                    );
                    setToasts((prev) => [
                      ...prev,
                      {
                        id: `online-${Date.now()}`,
                        open: true,
                        duration: 3000,
                        variant: "success",
                        title: `${node.name} aktif`,
                        description: "Status node diperbarui menjadi online.",
                      },
                    ]);
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </Button>
                <Button
                  size="xs"
                  variant="destructive"
                  iconOnly
                  aria-label={`Hapus ${node.name}`}
                  title="Hapus"
                  onClick={() => deleteWithUndo([node.id])}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                  </svg>
                </Button>
              </>
            )}
            emptyTitle="Tidak ada node ditemukan"
            emptyDescription="Reset data atau ubah filter pencarian untuk melihat daftar node."
            emptyActions={
              <Button size="md" onClick={() => setNodes(INITIAL_NODES)}>
                Reset Data Node
              </Button>
            }
          />

          <div className="ui-grid" data-cols="2">
            <Card>
              <CardHeader><CardTitle>Loading Skeleton</CardTitle></CardHeader>
              <CardBody>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <Skeleton height="1.25rem" width="60%" />
                  <Skeleton height="0.875rem" width="90%" />
                  <Skeleton height="0.875rem" width="75%" />
                </div>
              </CardBody>
            </Card>
            <EmptyState
              title="No active incidents"
              description="Semua service berjalan normal dalam 24 jam terakhir."
            />
            <EmptyState
              variant="error"
              title="Gagal memuat metrik server"
              description="Koneksi ke telemetry endpoint terputus."
              actions={
                <Button size="md" variant="outline" onClick={() => setNodes(INITIAL_NODES)}>
                  Retry
                </Button>
              }
            />
          </div>

          <Tabs defaultValue="react" size={size}>
            <TabsList>
              <TabsTrigger value="react">React (TSX)</TabsTrigger>
              <TabsTrigger value="blade">Laravel (Blade)</TabsTrigger>
              <TabsTrigger value="cli">CLI</TabsTrigger>
            </TabsList>
            <TabsContent value="react">
              <pre className="sc-code">{`<Select multiple value={services} onValueChange={setServices} options={...} />`}</pre>
            </TabsContent>
            <TabsContent value="blade">
              <pre className="sc-code">{`<x-ui.select multiple name="services" :options="$services" />`}</pre>
            </TabsContent>
            <TabsContent value="cli">
              <pre className="sc-code">{`npx ui-template add checkbox select dialog chart`}</pre>
            </TabsContent>
          </Tabs>
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">Template 1: Navbar Simple (Terpisah)</h2>
          <Navbar
            brand={<span>OpsConsole</span>}
            links={[
              { label: "Ringkasan", href: "#overview", active: true },
              { label: "Cluster", href: "#cluster" },
              { label: "Billing", href: "#billing" },
            ]}
            actions={
              <>
                <AccountProfile
                  name="Budi Santoso"
                  role="Super Admin"
                  avatarUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%232563eb'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='22' font-weight='600'%3EBS%3C/text%3E%3C/svg%3E"
                />
                <Button size="xs" variant="outline">
                  Keluar
                </Button>
              </>
            }
            onNavigate={(_, e) => e.preventDefault()}
          />
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">Template 2: Sidebar Toggle + Sub-Fitur (Terpisah)</h2>
          <div className="sc-shell-preview">
            <AppShell
              topbar={
                <span style={{ fontSize: "var(--ui-text-sm)", fontWeight: 600 }}>
                  Workspace Produksi — Klik ikon menu untuk hide/show sidebar
                </span>
              }
              sidebar={
                <>
                  <SidebarGroup label="Menu Utama">
                    <SidebarLink href="#dashboard" active onClick={(e) => e.preventDefault()}>
                      Dashboard
                    </SidebarLink>
                    <SidebarSubmenu label="Monitoring" defaultOpen>
                      <SidebarSublink href="#nodes" active onClick={(e) => e.preventDefault()}>
                        Daftar Node
                      </SidebarSublink>
                      <SidebarSublink href="#alerts" onClick={(e) => e.preventDefault()}>
                        Alert Rules
                      </SidebarSublink>
                      <SidebarSublink href="#logs" onClick={(e) => e.preventDefault()}>
                        Log Aktivitas
                      </SidebarSublink>
                    </SidebarSubmenu>
                    <SidebarSubmenu label="Manajemen Akses">
                      <SidebarSublink href="#users" onClick={(e) => e.preventDefault()}>
                        Daftar Pengguna
                      </SidebarSublink>
                      <SidebarSublink href="#roles" onClick={(e) => e.preventDefault()}>
                        Role & Permission
                      </SidebarSublink>
                    </SidebarSubmenu>
                  </SidebarGroup>
                  <SidebarFooter>
                    <AccountProfile
                      name="Siti Rahma"
                      role="DevOps Lead"
                      email="siti@ops.id"
                    />
                  </SidebarFooter>
                </>
              }
            >
              <Card>
                <CardHeader>
                  <CardTitle>Area Konten Utama</CardTitle>
                </CardHeader>
                <CardBody>
                  <p style={{ margin: 0, color: "var(--ui-muted-fg)", fontSize: "var(--ui-text-sm)" }}>
                    Sidebar mendukung menu bertingkat (sub-fitur), footer profil akun, serta toggle hide/show untuk desktop dan mobile.
                  </p>
                </CardBody>
              </Card>
            </AppShell>
          </div>
        </section>

        <section className="sc-section">
          <h2 className="sc-section-title">Template 3 & 4: Profil Akun & Login / Register</h2>
          <div className="ui-grid" data-cols="2" style={{ alignItems: "start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <AccountProfile
                variant="card"
                name="Budi Santoso"
                role="Super Admin"
                email="budi.santoso@perusahaan.id"
                avatarUrl="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%232563eb'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%23ffffff' font-family='sans-serif' font-size='22' font-weight='600'%3EBS%3C/text%3E%3C/svg%3E"
                actions={
                  <Button size="xs" variant="outline">
                    Edit Profil
                  </Button>
                }
              />
              <AccountProfile
                variant="card"
                name="Siti Rahma"
                role="DevOps Lead"
                email="siti.rahma@perusahaan.id"
                actions={
                  <Button size="xs" variant="ghost">
                    Pengaturan
                  </Button>
                }
              />
            </div>

            <AuthCard
              size={size}
              onLogin={({ email }) =>
                setToasts((prev) => [
                  ...prev,
                  {
                    id: `login-${Date.now()}`,
                    open: true,
                    duration: 3000,
                    variant: "success",
                    title: "Login Berhasil",
                    description: `Masuk sebagai ${email}`,
                  },
                ])
              }
              onRegister={({ name, email }) =>
                setToasts((prev) => [
                  ...prev,
                  {
                    id: `reg-${Date.now()}`,
                    open: true,
                    duration: 3000,
                    variant: "success",
                    title: "Akun Terdaftar",
                    description: `${name} (${email}) siap digunakan.`,
                  },
                ])
              }
            />
          </div>
        </section>

        {toasts.map((t) => (
          <Toast
            key={t.id}
            open={t.open !== false}
            duration={t.duration}
            onOpenChange={(open) => {
              if (!open) dismissToast(t.id);
            }}
            variant={t.variant}
            title={t.title}
            description={t.description}
            href={t.href}
            actionLabel={t.actionLabel}
            actionButtonLabel={t.actionButtonLabel}
            onAction={t.onAction}
          />
        ))}
      </main>
    </ToastProvider>
  );
}
