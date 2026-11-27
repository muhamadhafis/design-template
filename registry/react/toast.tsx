import * as React from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { Button } from "./button";

export interface ToastItem {
  id: string;
  open?: boolean;
  title: string;
  description?: string;
  href?: string;
  actionLabel?: string;
  actionButtonLabel?: string;
  onAction?: () => void;
  duration?: number;
  variant?: "default" | "success" | "destructive";
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <ToastPrimitive.Provider swipeDirection="right" duration={4000}>
      {children}
      <ToastPrimitive.Viewport className="ui-toast-viewport" />
    </ToastPrimitive.Provider>
  );
}

export function Toast({
  open,
  onOpenChange,
  title,
  description,
  href,
  actionLabel,
  actionButtonLabel,
  onAction,
  onNavigate,
  duration,
  variant = "default",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  href?: string;
  actionLabel?: string;
  actionButtonLabel?: string;
  onAction?: () => void;
  onNavigate?: () => void;
  duration?: number;
  variant?: "default" | "success" | "destructive";
}) {
  const body = (
    <>
      <ToastPrimitive.Title className="ui-toast-title">{title}</ToastPrimitive.Title>
      {description ? (
        <ToastPrimitive.Description className="ui-toast-description">
          {description}
        </ToastPrimitive.Description>
      ) : null}
      {(href || onNavigate) && actionLabel ? (
        <span className="ui-toast-action">
          <span>{actionLabel}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </span>
      ) : null}
    </>
  );

  return (
    <ToastPrimitive.Root
      forceMount
      open={open}
      duration={duration}
      onOpenChange={onOpenChange}
      className="ui-toast"
      data-variant={variant}
    >
      {href ? (
        <a href={href} className="ui-toast-link" onClick={onNavigate}>
          {body}
        </a>
      ) : onNavigate ? (
        <div role="button" tabIndex={0} className="ui-toast-link" onClick={onNavigate}>
          {body}
        </div>
      ) : (
        <div style={{ flex: 1 }}>{body}</div>
      )}

      {actionButtonLabel && onAction ? (
        <Button variant="outline" size="xs" onClick={onAction}>
          {actionButtonLabel}
        </Button>
      ) : null}

      <ToastPrimitive.Close className="ui-dialog-close" aria-label="Close notification">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}
