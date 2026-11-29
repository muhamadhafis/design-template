import * as React from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

export type AttachedFileType = "image" | "pdf" | "video" | "doc" | "excel" | "word" | "code" | "text" | string;

export interface AttachedFile {
  id: string;
  name: string;
  url: string;
  size?: string;
  type?: AttachedFileType;
}

export type FileKind = "image" | "video" | "pdf" | "code" | "excel" | "word" | "archive" | "text" | "other";

export interface FileMeta {
  ext: string;
  kind: FileKind;
  isTextPreviewable: boolean;
}

export function getFileMeta(file: AttachedFile): FileMeta {
  const name = (file.name || "").trim();
  const dot = name.lastIndexOf(".");
  let rawExt = dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";

  if (name.toLowerCase().endsWith(".tar.gz")) rawExt = "tgz";

  let ext = rawExt.toUpperCase();
  let kind: FileKind = "other";

  if (["yaml", "yml"].includes(rawExt)) {
    ext = "YAML";
    kind = "code";
  } else if (["json", "xml", "toml", "sql", "sh", "bash", "zsh", "env", "ts", "tsx", "js", "jsx", "html", "css"].includes(rawExt)) {
    kind = "code";
  } else if (["txt", "log", "md", "markdown", "conf", "ini"].includes(rawExt)) {
    kind = "text";
  } else if (rawExt === "csv") {
    kind = "excel";
  } else if (["xlsx", "xls"].includes(rawExt) || file.type === "excel") {
    ext = "XLSX";
    kind = "excel";
  } else if (["docx", "doc"].includes(rawExt) || file.type === "word") {
    ext = "DOCX";
    kind = "word";
  } else if (rawExt === "pdf" || file.type === "pdf") {
    ext = "PDF";
    kind = "pdf";
  } else if (["png", "jpg", "jpeg", "webp", "svg", "gif"].includes(rawExt) || file.type === "image") {
    ext = rawExt === "jpeg" ? "JPG" : (rawExt.toUpperCase() || "IMG");
    kind = "image";
  } else if (["mp4", "webm", "mov", "mkv"].includes(rawExt) || file.type === "video") {
    ext = rawExt.toUpperCase() || "VIDEO";
    kind = "video";
  } else if (["zip", "tar", "gz", "tgz", "rar", "7z"].includes(rawExt)) {
    kind = "archive";
  } else if (!rawExt) {
    if (name.toLowerCase() === "dockerfile") {
      ext = "DOCKER";
      kind = "code";
    } else if (name.toLowerCase() === "makefile") {
      ext = "MAKE";
      kind = "code";
    } else if (file.type) {
      if (file.type === "excel") ext = "XLSX";
      else if (file.type === "word") ext = "DOCX";
      else ext = file.type.toUpperCase();
    } else {
      ext = "FILE";
    }
  }

  if (ext.length > 5) {
    ext = ext.slice(0, 4);
  }

  const isTextPreviewable = kind === "code" || kind === "text" || rawExt === "csv";

  return { ext, kind, isTextPreviewable };
}

function decodeFileContent(url: string): string | null {
  if (!url) return null;
  if (
    url.startsWith("data:text/") ||
    url.startsWith("data:application/json") ||
    url.startsWith("data:application/xml") ||
    url.startsWith("data:application/javascript")
  ) {
    const comma = url.indexOf(",");
    if (comma >= 0) {
      const meta = url.slice(0, comma);
      const data = url.slice(comma + 1);
      if (meta.includes(";base64")) {
        try {
          return atob(data);
        } catch {
          return null;
        }
      }
      try {
        return decodeURIComponent(data);
      } catch {
        return data;
      }
    }
  }
  return null;
}

export interface FilePreviewProps {
  files: AttachedFile[];
  className?: string;
}

export function FilePreview({ files, className = "" }: FilePreviewProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [brokenIds, setBrokenIds] = React.useState<Record<string, boolean>>({});
  const [textContent, setTextContent] = React.useState<string | null>(null);
  const [copyDone, setCopyDone] = React.useState(false);
  const galleryStripRef = React.useRef<HTMLDivElement | null>(null);
  const activeFile = activeIndex !== null ? files[activeIndex] ?? null : null;

  const markBroken = (id: string) => setBrokenIds((prev) => ({ ...prev, [id]: true }));

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev === null || files.length <= 1 ? prev : (prev - 1 + files.length) % files.length));
  }, [files.length]);

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev === null || files.length <= 1 ? prev : (prev + 1) % files.length));
  }, [files.length]);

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
    if (!activeFile) {
      setTextContent(null);
      setCopyDone(false);
      return;
    }
    const meta = getFileMeta(activeFile);
    if (!meta.isTextPreviewable) {
      setTextContent(null);
      return;
    }

    const decoded = decodeFileContent(activeFile.url);
    if (decoded !== null) {
      setTextContent(decoded);
      return;
    }

    if (
      activeFile.url.startsWith("blob:") ||
      activeFile.url.startsWith("http:") ||
      activeFile.url.startsWith("https:") ||
      activeFile.url.startsWith("/")
    ) {
      let cancelled = false;
      fetch(activeFile.url)
        .then((res) => (res.ok ? res.text() : Promise.reject(new Error(res.statusText))))
        .then((text) => {
          if (!cancelled) setTextContent(text);
        })
        .catch(() => {
          if (!cancelled) setTextContent(null);
        });
      return () => {
        cancelled = true;
      };
    }
    setTextContent(null);
  }, [activeFile]);

  const handleCopy = () => {
    if (!textContent) return;
    navigator.clipboard?.writeText(textContent).then(() => {
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 2000);
    });
  };

  return (
    <>
      <div className={`ui-file-list ${className}`.trim()}>
        {files.map((file, idx) => {
          const meta = getFileMeta(file);
          const isImage = meta.kind === "image" && !brokenIds[file.id];
          return (
            <div key={file.id} className="ui-file-item">
              <div className="ui-file-thumb">
                {isImage ? (
                  <img src={file.url} alt={file.name} onError={() => markBroken(file.id)} />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                )}
              </div>
              <div className="ui-file-meta">
                <p className="ui-file-name" title={file.name}>{file.name}</p>
                {file.size ? <p className="ui-file-size">{file.size}</p> : null}
              </div>
              <div className="ui-file-actions">
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  aria-label={`Preview ${file.name}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </Button>
                <a
                  href={file.url}
                  download={file.name}
                  className="ui-file-icon-btn"
                  aria-label={`Download ${file.name}`}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog
        open={Boolean(activeFile)}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
        size="xl"
        title={activeFile?.name ?? ""}
        description={
          activeFile && activeIndex !== null
            ? `${activeIndex + 1} / ${files.length}${activeFile.size ? ` - ${activeFile.size}` : ""}`
            : undefined
        }
      >
        {activeFile && getFileMeta(activeFile).kind === "image" && !brokenIds[activeFile.id] ? (
          <img
            key={activeFile.id}
            src={activeFile.url}
            alt={activeFile.name}
            className="ui-file-preview-media"
            onError={() => markBroken(activeFile.id)}
          />
        ) : activeFile && getFileMeta(activeFile).kind === "video" ? (
          <video
            key={activeFile.id}
            src={activeFile.url}
            controls
            playsInline
            className="ui-file-preview-media"
          />
        ) : activeFile && getFileMeta(activeFile).kind === "pdf" ? (
          <iframe
            key={activeFile.id}
            src={activeFile.url}
            title={activeFile.name}
            className="ui-file-preview-media"
            style={{ height: "68vh", border: "none" }}
          />
        ) : activeFile && getFileMeta(activeFile).isTextPreviewable && textContent !== null ? (
          <div className="ui-file-code-container">
            <div className="ui-file-code-header">
              <span className="ui-file-code-badge" data-kind={getFileMeta(activeFile).kind}>
                {getFileMeta(activeFile).ext}
              </span>
              <span className="ui-file-code-name">{activeFile.name}</span>
              <Button
                variant="ghost"
                size="xs"
                onClick={handleCopy}
                aria-label="Salin isi file"
              >
                {copyDone ? "Tersalin" : "Salin"}
              </Button>
            </div>
            <pre className="ui-file-preview-code">
              <code>{textContent}</code>
            </pre>
          </div>
        ) : (
          <p className="ui-field-hint">Preview tidak tersedia untuk tipe file ini. Gunakan tombol Download.</p>
        )}

        {files.length > 0 ? (
          <div className="ui-file-gallery-bar">
            {files.length > 1 ? (
              <button
                type="button"
                className="ui-file-nav-btn"
                aria-label="File sebelumnya"
                onClick={goPrev}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            ) : null}
            <div ref={galleryStripRef} className="ui-file-gallery-strip">
              {files.map((file, idx) => {
                const meta = getFileMeta(file);
                const isImage = meta.kind === "image" && !brokenIds[file.id];
                return (
                  <button
                    key={file.id}
                    type="button"
                    className="ui-file-gallery-thumb"
                    data-kind={meta.kind}
                    data-active={idx === activeIndex ? "true" : "false"}
                    title={file.name}
                    aria-label={`Preview ${file.name}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    {isImage ? (
                      <img src={file.url} alt={file.name} onError={() => markBroken(file.id)} />
                    ) : (
                      <span>{meta.ext}</span>
                    )}
                  </button>
                );
              })}
            </div>
            {files.length > 1 ? (
              <button
                type="button"
                className="ui-file-nav-btn"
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
      </Dialog>
    </>
  );
}
