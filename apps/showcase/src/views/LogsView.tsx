import * as React from "react";
import { Search } from "../../../../registry/react/search";
import { Select } from "../../../../registry/react/select";
import { Calendar, type DateRange } from "../../../../registry/react/calendar";
import { TimePicker } from "../../../../registry/react/time-picker";
import { Badge } from "../../../../registry/react/badge";
import { EmptyState } from "../../../../registry/react/empty-state";
import { FilePreview, type AttachedFile } from "../../../../registry/react/file-preview";
import { Button, type UiSize } from "../../../../registry/react/button";
import type { SystemLog } from "../data/mockMonitoring";

interface LogsViewProps {
  size: UiSize;
  logs: SystemLog[];
}

export function LogsView({ size, logs }: LogsViewProps) {
  const [query, setQuery] = React.useState("");
  const [levelFilter, setLevelFilter] = React.useState("ALL");
  const [selectedTime, setSelectedTime] = React.useState("10:00");
  const [dateRange, setDateRange] = React.useState<DateRange>({
    start: "2026-11-28",
    end: "2026-11-29",
  });
  const [showCalendar, setShowCalendar] = React.useState(false);

  // Mock crash report file
  const sampleLogFiles: AttachedFile[] = [
    {
      id: "dump-1",
      name: "crash-dump-kernel-5.15.log",
      size: "45 KB",
      type: "doc",
      url: "https://example.com/mock.txt",
    },
    {
      id: "dump-2",
      name: "cluster-audit-report.json",
      size: "128 KB",
      type: "doc",
      url: "https://example.com/mock.json",
    },
  ];

  const filteredLogs = logs.filter((log) => {
    const matchesLevel = levelFilter === "ALL" || log.level === levelFilter;
    const matchesQuery =
      !query.trim() ||
      log.message.toLowerCase().includes(query.toLowerCase()) ||
      log.service.toLowerCase().includes(query.toLowerCase());
    return matchesLevel && matchesQuery;
  });

  return (
    <div className="sc-view-container">
      <div className="sc-panel">
        <h2 className="sc-panel-title">Telemetry & System Event Logs</h2>
        <p className="sc-panel-subtitle">Stream, search, and audit system-wide event payloads with debounced indexing</p>

        {/* Filter Controls Bar */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center", marginTop: "1rem" }}>
          <div style={{ flex: "1 1 240px" }}>
            <Search
              size={size}
              placeholder="Search logs by keyword, endpoint, status..."
              value={query}
              onChange={setQuery}
              debounceMs={250}
            />
          </div>
          <div style={{ width: "160px" }}>
            <Select
              size={size}
              value={levelFilter}
              onValueChange={setLevelFilter}
              options={[
                { value: "ALL", label: "All Severities" },
                { value: "INFO", label: "INFO Only" },
                { value: "WARN", label: "WARN Only" },
                { value: "ERROR", label: "ERROR Only" },
              ]}
            />
          </div>
          <div style={{ flex: "0 0 auto" }}>
            <TimePicker
              size={size}
              value={selectedTime}
              onValueChange={setSelectedTime}
            />
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowCalendar((v) => !v)}
          >
            {showCalendar ? "Hide Calendar" : "Select Date Range"}
          </Button>
        </div>

        {/* Expandable Calendar Range */}
        {showCalendar && (
          <div style={{ marginTop: "1rem", padding: "1rem", border: "1px solid var(--ui-border)", borderRadius: "var(--ui-radius-md)" }}>
            <div style={{ fontSize: "var(--ui-text-xs)", color: "var(--ui-muted-fg)", marginBottom: "0.5rem" }}>
              Active Query Range: <strong>{dateRange.start}</strong> to <strong>{dateRange.end}</strong>
            </div>
            <Calendar
              mode="range"
              months={2}
              range={dateRange}
              onRangeChange={setDateRange}
            />
          </div>
        )}
      </div>

      {/* Logs Table / List */}
      <div className="sc-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <span style={{ fontSize: "var(--ui-text-sm)", color: "var(--ui-muted-fg)" }}>
            Showing <strong>{filteredLogs.length}</strong> matching event log entries
          </span>
          <Badge variant="outline" size="sm">Live Buffer</Badge>
        </div>

        {filteredLogs.length === 0 ? (
          <EmptyState
            title="No Matching Logs Found"
            description={`No events found matching "${query}" with severity "${levelFilter}". Try broadening your search filters.`}
            actions={
              <Button size="sm" variant="outline" onClick={() => { setQuery(""); setLevelFilter("ALL"); }}>
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {filteredLogs.map((log) => {
              const badgeVariant =
                log.level === "ERROR" ? "destructive" : log.level === "WARN" ? "warning" : "secondary";
              return (
                <div
                  key={log.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.625rem 0.875rem",
                    borderRadius: "var(--ui-radius-sm)",
                    backgroundColor: "var(--ui-muted)",
                    fontSize: "var(--ui-text-sm)",
                    fontFamily: "monospace",
                  }}
                >
                  <span style={{ color: "var(--ui-muted-fg)", flexShrink: 0 }}>{log.timestamp}</span>
                  <Badge variant={badgeVariant} size="xs" dot>
                    {log.level}
                  </Badge>
                  <span style={{ color: "var(--ui-primary)", fontWeight: 600, flexShrink: 0 }}>
                    [{log.service}]
                  </span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {log.message}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Attached Incident Evidence Files */}
      <div className="sc-panel">
        <h3 className="sc-panel-title">Attached Audit Artifacts & Crash Dumps</h3>
        <p className="sc-panel-subtitle" style={{ marginBottom: "1rem" }}>
          Inspect forensic crash dumps and system diagnostic archives
        </p>
        <FilePreview files={sampleLogFiles} />
      </div>
    </div>
  );
}
