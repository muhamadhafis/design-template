import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Button } from "./button";

export interface DialogContextValue {
  isDirty?: boolean;
  requestClose: () => void;
}

export const DialogContext = React.createContext<DialogContextValue | null>(null);

export function useDialog(): DialogContextValue | null {
  return React.useContext(DialogContext);
}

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
  isDirty?: boolean;
  onDiscard?: () => void;
  discardConfirmTitle?: string;
  discardConfirmDescription?: string;
  discardConfirmLabel?: string;
  discardCancelLabel?: string;
}

export const DialogClose = DialogPrimitive.Close;

export function DialogCloseButton({
  children = "Batal",
  variant = "ghost",
  size = "sm",
  className = "",
  onClick,
}: {
  children?: React.ReactNode;
  variant?: "solid" | "outline" | "ghost" | "destructive";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const dialog = useDialog();
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={(e) => {
        onClick?.(e);
        dialog?.requestClose();
      }}
    >
      {children}
    </Button>
  );
}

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
  isDirty = false,
  onDiscard,
  discardConfirmTitle = "Batalkan dan buang perubahan?",
  discardConfirmDescription = "Anda memiliki data yang belum disimpan. Jika membatalkan sekarang, semua input akan hilang.",
  discardConfirmLabel = "Ya, Buang Perubahan",
  discardCancelLabel = "Lanjutkan Mengedit",
}: DialogProps) {
  const [showDiscardConfirm, setShowDiscardConfirm] = React.useState(false);

  const requestClose = React.useCallback(() => {
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      onOpenChange?.(false);
    }
  }, [isDirty, onOpenChange]);

  const contextValue = React.useMemo<DialogContextValue>(
    () => ({ isDirty, requestClose }),
    [isDirty, requestClose]
  );

  return (
    <DialogContext.Provider value={contextValue}>
      <DialogPrimitive.Root
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && isDirty) {
            requestClose();
            return;
          }
          onOpenChange?.(nextOpen);
        }}
      >
        {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="ui-dialog-overlay">
            <DialogPrimitive.Content
              className="ui-dialog-content"
              data-size={size}
              onPointerDownOutside={(e) => {
                if (isDirty) {
                  e.preventDefault();
                  requestClose();
                }
              }}
              onEscapeKeyDown={(e) => {
                if (isDirty) {
                  e.preventDefault();
                  requestClose();
                }
              }}
            >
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
                  <button
                    type="button"
                    className="ui-dialog-close"
                    aria-label="Close dialog"
                    onClick={requestClose}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                ) : null}
              </div>
              <div>{children}</div>
              {footer ? <div className="ui-dialog-footer">{footer}</div> : null}
            </DialogPrimitive.Content>
          </DialogPrimitive.Overlay>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Discard Confirmation Dialog */}
      {isDirty && showDiscardConfirm ? (
        <ConfirmDialog
          open={showDiscardConfirm}
          onOpenChange={setShowDiscardConfirm}
          title={discardConfirmTitle}
          description={discardConfirmDescription}
          confirmLabel={discardConfirmLabel}
          cancelLabel={discardCancelLabel}
          destructive={true}
          onConfirm={() => {
            onDiscard?.();
            setShowDiscardConfirm(false);
            onOpenChange?.(false);
          }}
        />
      ) : null}
    </DialogContext.Provider>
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
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  children?: React.ReactNode;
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
  size = "sm",
  children,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size={size}
      showCloseButton={false}
      isDirty={false}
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
      {children || <></>}
    </Dialog>
  );
}
