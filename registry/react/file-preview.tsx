import * as React from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";

export interface AttachedFile {
  id: string;
  name: string;
  url: string;
  size?: string;
  type?: "image" | "pdf" | "video" | "doc" | "excel" | "word";
}

export interface FilePreviewProps {
  files: AttachedFile[];
  className?: string;
}

export function FilePreview({ files, className = "" }: FilePreviewProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [brokenIds, setBrokenIds] = React.useState<Record<string, boolean>>({});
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

  return (
    <>
      <div className={`ui-file-list ${className}`.trim()}>
        {files.map((file, idx) => {
          const isImage = file.type === "image" && !brokenIds[file.id];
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
            ? `${activeIndex + 1} / ${files.length}${activeFile.size ? ` · ${activeFile.size}` : ""}`
            : undefined
        }
      >
        {activeFile?.type === "image" && !brokenIds[activeFile.id] ? (
          <img
            key={activeFile.id}
            src={activeFile.url}
            alt={activeFile.name}
            className="ui-file-preview-media"
            onError={() => markBroken(activeFile.id)}
          />
        ) : activeFile?.type === "video" ? (
          <video
            key={activeFile.id}
            src={activeFile.url}
            controls
            playsInline
            className="ui-file-preview-media"
          />
        ) : activeFile?.type === "pdf" ? (
          <iframe
            key={activeFile.id}
            src={activeFile.url}
            title={activeFile.name}
            className="ui-file-preview-media"
            style={{ height: "68vh", border: "none" }}
          />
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
              {files.map((file, idx) => (
                <button
                  key={file.id}
                  type="button"
                  className="ui-file-gallery-thumb"
                  data-active={idx === activeIndex ? "true" : "false"}
                  title={file.name}
                  aria-label={`Preview ${file.name}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  {file.type === "image" && !brokenIds[file.id] ? (
                    <img src={file.url} alt={file.name} onError={() => markBroken(file.id)} />
                  ) : (
                    <span>{(file.type ?? "doc").toUpperCase()}</span>
                  )}
                </button>
              ))}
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
