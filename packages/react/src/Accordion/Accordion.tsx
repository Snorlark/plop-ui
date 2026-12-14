"use client";

import { createContext, useContext, useId, useLayoutEffect, useReducer, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cx } from "../internal/cx.js";
import styles from "./Accordion.module.css";

export interface AccordionProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "ref"> {
  /** Disclosure items, each with a unique value in this group. */
  children: ReactNode;
  /** How many panels can be open at once. Default `single`. */
  type?: "single" | "multiple";
  /** Controlled open item values. In single mode, only the first value is used. */
  value?: readonly string[];
  /** Initially open item values in uncontrolled mode. In single mode, only the first value is used. Default `[]`. */
  defaultValue?: readonly string[];
  /** Called with the proposed open item values in document order. An empty array means all panels are closed. */
  onValueChange?: (value: string[]) => void;
}

interface AccordionContext {
  name?: string;
  openValues: readonly string[];
  onToggle: (item: HTMLDetailsElement) => void;
}

const Context = createContext<AccordionContext | null>(null);

function getItems(root: HTMLDivElement) {
  return Array.from(root.querySelectorAll<HTMLDetailsElement>("details[data-plop-accordion-item]"))
    .filter((item) => item.closest("[data-plop-accordion]") === root);
}

function getOpenValues(items: HTMLDetailsElement[]) {
  return items.filter((item) => item.open).map((item) => item.dataset.plopAccordionItem!);
}

/** Native disclosures that keep their content in the page, even when folded shut. */
export function Accordion({ type = "single", value, defaultValue = [], onValueChange, children, className, ...props }: AccordionProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [initialValues] = useState(() => defaultValue.slice(0, type === "single" ? 1 : undefined));
  const [, reconcile] = useReducer((revision: number) => revision + 1, 0);
  const reported = useRef<string[] | null>(null);
  const openValues = value === undefined ? initialValues : value.slice(0, type === "single" ? 1 : undefined);

  useLayoutEffect(() => {
    if (!root.current || (value === undefined && reported.current !== null)) return;
    const items = getItems(root.current);
    if (value !== undefined) {
      // Restore the controlled selection if the parent declines a native toggle.
      for (const item of items) {
        const open = openValues.includes(item.dataset.plopAccordionItem!);
        if (item.open !== open) item.open = open;
      }
    }
    reported.current = getOpenValues(items);
  });

  function onToggle(item: HTMLDetailsElement) {
    if (!root.current) return;
    const items = getItems(root.current);
    // Older browsers may support details without supporting exclusive name groups.
    if (type === "single" && item.open) {
      for (const other of items) {
        if (other !== item && other.open) other.open = false;
      }
    }
    const next = getOpenValues(items);
    // A named group dispatches a toggle for both the opening and closing items.
    const previous = reported.current;
    if (previous?.length === next.length && previous.every((entry, index) => entry === next[index])) return;
    reported.current = next;
    if (value !== undefined) reconcile();
    onValueChange?.(next);
  }

  return (
    <Context.Provider value={{ name: type === "single" ? id : undefined, openValues, onToggle }}>
      <div {...props} ref={root} className={cx(styles.root, className)} data-plop-accordion="">
        {children}
      </div>
    </Context.Provider>
  );
}

export interface AccordionItemProps extends Omit<ComponentProps<"details">, "children" | "name" | "open" | "onToggle" | "ref"> {
  /** Unique value within the accordion. */
  value: string;
  /** Visible label for the disclosure. Use text or inline markup without interactive elements. */
  summary: ReactNode;
  /** Content revealed when the item opens. */
  children: ReactNode;
}

export function AccordionItem({ value, summary, children, className, ...props }: AccordionItemProps) {
  const accordion = useContext(Context);
  if (!accordion) throw new Error("<AccordionItem> must be inside <Accordion>.");

  return (
    <details
      {...props}
      name={accordion.name}
      open={accordion.openValues.includes(value)}
      className={cx("plop-paper", styles.item, className)}
      data-plop-accordion-item={value}
      onToggle={(event) => {
        if (event.target === event.currentTarget) accordion.onToggle(event.currentTarget);
      }}
    >
      <summary className={styles.summary}>
        <span>{summary}</span>
        <svg className={styles.chevron} viewBox="0 0 18 18" aria-hidden="true" focusable="false">
          <path d="M3 6.5 Q6.1 9 8.8 12.2 Q11.4 9.4 15 6.2" />
        </svg>
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
