import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Button } from "./button";

export interface DialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: string;
  description?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showCloseButton?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const DialogClose = DialogPrimitive.Close;

export function Dialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  size = "md",
  showCloseButton = true,
  children,
  footer,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="ui-dialog-overlay">
          <DialogPrimitive.Content className="ui-dialog-content" data-size={size}>
            <div className="ui-dialog-header">
              <div>
                <DialogPrimitive.Title className="ui-dialog-title">{title}</DialogPrimitive.Title>
                {description ? (
                  <DialogPrimitive.Description className="ui-dialog-description">
                    {description}
                  </DialogPrimitive.Description>
                ) : null}
              </div>
              {showCloseButton ? (
                <DialogPrimitive.Close className="ui-dialog-close" aria-label="Close dialog">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </DialogPrimitive.Close>
              ) : null}
            </div>
            <div>{children}</div>
            {footer ? <div className="ui-dialog-footer">{footer}</div> : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: "default" | "blue" | "green" | "yellow";
  destructive?: boolean;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Ya, Lanjutkan",
  cancelLabel = "Kembali",
  confirmColor = "default",
  destructive = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size="sm"
      showCloseButton={false}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "solid"}
            color={destructive ? "default" : confirmColor}
            size="sm"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <></>
    </Dialog>
  );
}
