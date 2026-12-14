"use client";

import { useCallback, useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { Button } from "../Button/Button.js";
import { cx } from "../internal/cx.js";
import styles from "./Dialog.module.css";

export interface DialogProps {
  /** Whether the modal is open. Keep the component mounted while changing this value. */
  open: boolean;
  /** Requests a state change, for example when the user presses Escape or Close. */
  onOpenChange: (open: boolean) => void;
  /** Visible heading and accessible name. */
  title: string;
  /** A short message announced along with the title. */
  description?: string;
  /** Use `alert` for a brief, important confirmation. Default `dialog`. */
  variant?: "dialog" | "alert";
  /** Content such as a form or additional details. */
  children?: ReactNode;
  /** Footer actions. When omitted, the dialog provides a Close button. */
  actions?: ReactNode;
  /** Label of the default Close button. Default `Close`. */
  closeLabel?: string;
  /** Element inside the dialog to focus on open. By default the browser chooses where to begin. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Element to focus on close. Defaults to the element focused before opening. */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** Extra class on the dialog. */
  className?: string;
}

/** A paper modal in the browser's top layer. The browser makes the rest of the page inert. */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  variant = "dialog",
  children,
  actions,
  closeLabel = "Close",
  initialFocusRef,
  returnFocusRef,
  className,
}: DialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const isAlert = variant === "alert";

  const restoreFocus = useCallback(() => {
    const target = returnFocusRef?.current ?? opener.current;
    opener.current = null;
    if (target?.isConnected && target.ownerDocument.activeElement !== target) {
      target.focus({ preventScroll: true });
    }
  }, [returnFocusRef]);

  useLayoutEffect(() => {
    const element = dialog.current;
    return () => {
      if (element?.open) element.close();
    };
  }, []);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || element.open === open) return;
    if (open) {
      const active = element.ownerDocument.activeElement;
      opener.current = active instanceof HTMLElement ? active : null;
      element.showModal();
      const initial = initialFocusRef?.current;
      if (initial && element.contains(initial)) initial.focus();
    } else {
      element.close();
      restoreFocus();
    }
  }, [open, initialFocusRef, restoreFocus]);

  return (
    <dialog
      ref={dialog}
      className={cx("plop-paper", styles.root, className)}
      role={isAlert ? "alertdialog" : undefined}
      aria-modal={isAlert ? true : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={(event) => {
        // Native form submissions can close the element. Ignore a close event
        // queued by our own state update or for an earlier opening.
        if (event.target !== event.currentTarget || !open || event.currentTarget.open) return;
        restoreFocus();
        onOpenChange(false);
      }}
    >
      <h2 id={`${id}-title`} className={styles.title}>{title}</h2>
      {description && <p id={`${id}-description`} className={styles.description}>{description}</p>}
      {children && <div className={styles.body}>{children}</div>}
      <div className={styles.actions}>
        {actions ?? <Button variant="ink" size="sm" onClick={() => onOpenChange(false)}>{closeLabel}</Button>}
      </div>
    </dialog>
  );
}
