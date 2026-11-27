import * as React from "react";
import { Dialog } from "./dialog";

export type MediaKind = "image" | "video" | "pdf" | "excel" | "word" | "other";

export interface InputMediaProps {
  accept?: string;
  multiple?: boolean;
  maxSizeMb?: number;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "default" | "blue" | "green" | "yellow";
  label?: string;
  onFilesChange?: (files: File[]) => void;
  className?: string;
}

interface MediaPreviewItem {
  id: string;
  file: File;
  url: string;
  kind: MediaKind;
  ext: string;
}

interface SheetData {
  name: string;
  rows: string[][];
  truncated: boolean;
}

const MAX_SHEET_ROWS = 200;
const MAX_SHEET_COLS = 30;

function getExt(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
}

function detectKind(file: File): MediaKind {
  const ext = getExt(file.name);
  const mime = file.type.toLowerCase();
  if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) return "image";
  if (mime.startsWith("video/") || ["mp4", "webm", "mov", "mkv"].includes(ext)) return "video";
  if (mime === "application/pdf" || ext === "pdf") return "pdf";
  if (["xls", "xlsx", "csv"].includes(ext) || mime.includes("spreadsheet") || mime.includes("excel")) return "excel";
  if (["doc", "docx"].includes(ext) || mime.includes("wordprocessing") || mime === "application/msword") return "word";
  return "other";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function matchesAccept(file: File, accept: string): boolean {
  if (!accept || accept.trim() === "*") return true;
  const tokens = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  const ext = `.${getExt(file.name)}`;
  const mime = file.type.toLowerCase();
  return tokens.some((tok) => {
    if (tok.startsWith(".")) {
      if (ext === tok) return true;
      if (tok === ".pdf" && mime === "application/pdf") return true;
      if ((tok === ".xls" || tok === ".xlsx") && (mime.includes("spreadsheet") || mime.includes("excel"))) return true;
      if (tok === ".csv" && (mime === "text/csv" || mime === "application/csv")) return true;
      if ((tok === ".doc" || tok === ".docx") && (mime.includes("wordprocessing") || mime === "application/msword")) return true;
      return false;
    }
    if (tok.endsWith("/*")) return mime.startsWith(tok.slice(0, -1));
    return mime === tok;
  });
}

async function readFileBuffer(file: File): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === "function") {
    try {
      return await file.arrayBuffer();
    } catch {
      // fallback to FileReader for mobile WebViews / content URIs
    }
  }
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error("FileReader failed"));
    reader.readAsArrayBuffer(file);
  });
}

function sanitizeHtml(rawHtml: string): string {
  const doc = new DOMParser().parseFromString(rawHtml, "text/html");
  doc.querySelectorAll("script, iframe, object, embed, style, link").forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith("on") || ((name === "href" || name === "src") && val.startsWith("javascript:"))) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

export function InputMedia({
  accept = "image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.csv",
  multiple = true,
  maxSizeMb = 10,
  size = "md",
  color = "default",
  label = "Drop gambar, video, PDF, Excel, atau Word di sini",
  onFilesChange,
  className = "",
}: InputMediaProps) {
  const [dragging, setDragging] = React.useState(false);
  const [items, setItems] = React.useState<MediaPreviewItem[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [sheets, setSheets] = React.useState<SheetData[]>([]);
  const [activeSheet, setActiveSheet] = React.useState(0);
  const [docxHtml, setDocxHtml] = React.useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = React.useState(false);
  const [previewNote, setPreviewNote] = React.useState<string | null>(null);
  const itemsRef = React.useRef<MediaPreviewItem[]>([]);
  const galleryStripRef = React.useRef<HTMLDivElement | null>(null);
  const active = activeIndex !== null ? items[activeIndex] ?? null : null;

  React.useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  React.useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const maxBytes = maxSizeMb * 1024 * 1024;
    const errors: string[] = [];
    const valid: MediaPreviewItem[] = [];

    Array.from(fileList).forEach((file) => {
      if (!matchesAccept(file, accept)) {
        errors.push(`${file.name}: tipe file tidak didukung.`);
        return;
      }
      if (file.size > maxBytes) {
        errors.push(`${file.name}: melebihi batas ${maxSizeMb} MB.`);
        return;
      }
      valid.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        url: URL.createObjectURL(file),
        kind: detectKind(file),
        ext: getExt(file.name).toUpperCase() || "FILE",
      });
    });

    setError(errors.length > 0 ? errors.join(" ") : null);
    if (valid.length === 0) return;

    if (!multiple) {
      items.forEach((item) => URL.revokeObjectURL(item.url));
    }
    const updated = multiple ? [...items, ...valid] : valid.slice(0, 1);
    setItems(updated);
    onFilesChange?.(updated.map((item) => item.file));
  };

  const removeAt = (index: number) => {
    const target = items[index];
    if (target) {
      URL.revokeObjectURL(target.url);
    }
    if (activeIndex !== null) {
      if (index === activeIndex) setActiveIndex(null);
      else if (index < activeIndex) setActiveIndex(activeIndex - 1);
    }
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
    onFilesChange?.(updated.map((item) => item.file));
  };

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev === null || items.length <= 1 ? prev : (prev - 1 + items.length) % items.length));
  }, [items.length]);

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev === null || items.length <= 1 ? prev : (prev + 1) % items.length));
  }, [items.length]);

  React.useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goPrev, goNext]);

  React.useEffect(() => {
    if (activeIndex === null) return;
    const el = galleryStripRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [activeIndex]);

  React.useEffect(() => {
    let cancelled = false;
    setSheets([]);
    setActiveSheet(0);
    setDocxHtml(null);
    setPreviewNote(null);

    if (!active) {
      setPreviewLoading(false);
      return;
    }

    if (active.kind === "excel") {
      setPreviewLoading(true);
      (async () => {
        try {
          const XLSX = await import("xlsx");
          const buf = await readFileBuffer(active.file);
          const wb = XLSX.read(buf, { type: "array" });
          const parsed: SheetData[] = wb.SheetNames.map((name) => {
            const ws = wb.Sheets[name];
            const rawRows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: "" });
            const truncated = rawRows.length > MAX_SHEET_ROWS;
            const rows = rawRows
              .slice(0, MAX_SHEET_ROWS)
              .map((row) => (Array.isArray(row) ? row.slice(0, MAX_SHEET_COLS).map((c) => String(c ?? "")) : []));
            return { name, rows, truncated };
          });
          if (!cancelled) setSheets(parsed);
        } catch (err) {
          if (!cancelled) setPreviewNote(`Gagal membaca file Excel/CSV${err instanceof Error ? `: ${err.message}` : "."}`);
        } finally {
          if (!cancelled) setPreviewLoading(false);
        }
      })();
    } else if (active.kind === "word") {
      if (active.ext === "DOC") {
        setPreviewNote("Format .doc (Word 97-2003) tidak dapat dirender langsung di browser. Gunakan .docx atau unduh file.");
        return;
      }
      setPreviewLoading(true);
      (async () => {
        try {
          const mammoth = await import("mammoth");
          const buf = await readFileBuffer(active.file);
          const result = await mammoth.convertToHtml({ arrayBuffer: buf });
          if (!cancelled) setDocxHtml(sanitizeHtml(result.value));
        } catch (err) {
          if (!cancelled) setPreviewNote(`Gagal membaca dokumen Word (.docx)${err instanceof Error ? `: ${err.message}` : "."}`);
        } finally {
          if (!cancelled) setPreviewLoading(false);
        }
      })();
    }

    return () => {
      cancelled = true;
    };
  }, [active]);

  const currentSheet = sheets[activeSheet];

  return (
    <>
      <div
        className={`ui-media ${className}`.trim()}
        data-size={size}
        data-color={color === "default" ? undefined : color}
      >
        <div
          className="ui-media-dropzone"
          data-dragging={dragging}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span>{label}</span>
          <input
            type="file"
            className="ui-media-input"
            accept={accept}
            multiple={multiple}
            onChange={(e) => {
              const inputEl = e.currentTarget;
              addFiles(inputEl.files);
              window.setTimeout(() => {
                inputEl.value = "";
              }, 0);
            }}
          />
        </div>

        {error ? <p className="ui-media-error" role="alert">{error}</p> : null}

        {items.length > 0 ? (
          <div className="ui-media-previews">
            {items.map((item, idx) => (
              <div key={item.id} className="ui-media-item">
                <button
                  type="button"
                  className="ui-media-trigger"
                  aria-label={`Preview ${item.file.name}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {item.kind === "image" ? (
                    <img
                      src={item.url}
                      alt={item.file.name}
                      className="ui-media-thumb"
                    />
                  ) : (
                    <div className="ui-media-doc">
                      <span className="ui-media-badge" data-kind={item.kind}>{item.ext}</span>
                      <div className="ui-media-meta">
                        <p className="ui-media-name" title={item.file.name}>{item.file.name}</p>
                        <p className="ui-media-size">{formatBytes(item.file.size)}</p>
                      </div>
                    </div>
                  )}
                </button>
                <div className="ui-media-actions">
                  <button
                    type="button"
                    className="ui-media-action-btn"
                    aria-label={`Preview ${item.file.name}`}
                    title="Preview sebelum kirim"
                    onClick={() => setActiveIndex(idx)}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="ui-media-remove"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => removeAt(idx)}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <Dialog
        open={Boolean(active)}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
        size="xl"
        title={active?.file.name ?? ""}
        description={
          active && activeIndex !== null
            ? `${activeIndex + 1} / ${items.length} · ${active.ext} · ${formatBytes(active.file.size)}`
            : undefined
        }
      >
        {active ? (
          <div className="ui-media-preview-box">
            {active.kind === "image" ? (
              <img key={active.id} src={active.url} alt={active.file.name} className="ui-media-preview-media" />
            ) : active.kind === "video" ? (
              <video key={active.id} src={active.url} controls playsInline className="ui-media-preview-media" />
            ) : active.kind === "pdf" ? (
              <iframe
                key={active.id}
                src={active.url}
                title={active.file.name}
                className="ui-media-preview-media"
                style={{ height: "68vh", border: "none" }}
              />
            ) : previewLoading ? (
              <p className="ui-media-preview-note">Memuat preview dokumen...</p>
            ) : active.kind === "excel" && sheets.length > 0 ? (
              <>
                {sheets.length > 1 ? (
                  <div className="ui-media-sheet-tabs">
                    {sheets.map((sheet, sIdx) => (
                      <button
                        key={sheet.name}
                        type="button"
                        className="ui-media-sheet-tab"
                        data-active={sIdx === activeSheet ? "true" : "false"}
                        onClick={() => setActiveSheet(sIdx)}
                      >
                        {sheet.name}
                      </button>
                    ))}
                  </div>
                ) : null}
                {currentSheet ? (
                  <div className="ui-media-sheet-wrap">
                    <table className="ui-media-sheet-table">
                      {currentSheet.rows.length > 0 ? (
                        <thead>
                          <tr>
                            {currentSheet.rows[0].map((cell, cIdx) => (
                              <th key={cIdx}>{cell || `Kolom ${cIdx + 1}`}</th>
                            ))}
                          </tr>
                        </thead>
                      ) : null}
                      <tbody>
                        {currentSheet.rows.slice(1).map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {currentSheet?.truncated ? (
                  <p className="ui-media-preview-note">Menampilkan {MAX_SHEET_ROWS} baris pertama.</p>
                ) : null}
              </>
            ) : active.kind === "word" && docxHtml !== null ? (
              <div
                className="ui-media-docx-view"
                dangerouslySetInnerHTML={{ __html: docxHtml }}
              />
            ) : (
              <p className="ui-media-preview-note">
                {previewNote ?? "Preview tidak tersedia untuk tipe file ini."}
              </p>
            )}

            {items.length > 0 ? (
              <div className="ui-media-gallery-bar">
                {items.length > 1 ? (
                  <button
                    type="button"
                    className="ui-media-nav-btn"
                    aria-label="File sebelumnya"
                    onClick={goPrev}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                  </button>
                ) : null}
                <div ref={galleryStripRef} className="ui-media-gallery-strip">
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className="ui-media-gallery-thumb"
                      data-active={idx === activeIndex ? "true" : "false"}
                      title={item.file.name}
                      aria-label={`Preview ${item.file.name}`}
                      onClick={() => setActiveIndex(idx)}
                    >
                      {item.kind === "image" ? (
                        <img src={item.url} alt={item.file.name} />
                      ) : (
                        <span className="ui-media-badge" data-kind={item.kind}>{item.ext}</span>
                      )}
                    </button>
                  ))}
                </div>
                {items.length > 1 ? (
                  <button
                    type="button"
                    className="ui-media-nav-btn"
                    aria-label="File berikutnya"
                    onClick={goNext}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
