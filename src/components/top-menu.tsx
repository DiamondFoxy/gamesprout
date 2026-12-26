import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useLocation } from "react-router-dom";
import { create } from "zustand";
import { twMerge } from "tailwind-merge";

type TopMenuName = "notifications" | "updates" | "account" | "more";
/** One value for the whole bar, so opening one menu closes the other. */
const useOpenMenu = create<{ open?: TopMenuName }>(() => ({}));
export const openTopMenu = (open?: TopMenuName) =>
  useOpenMenu.setState({ open });

/** Closes a menu on a press outside, on Escape and when the focus leaves. */
export function useDismiss(
  open: boolean,
  root: RefObject<HTMLElement | null>,
  close: (byKeyboard: boolean) => void,
) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) latest.current(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      latest.current(true);
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, root]);
}

/** A button of the top bar with a panel under it. */
export function TopMenu({
  name,
  label,
  title = label,
  panelLabel = label,
  icon,
  className,
  panelClass,
  onOpen,
  children,
}: {
  name: TopMenuName;
  label: string;
  title?: string;
  panelLabel?: string;
  icon: ReactNode;
  className?: string;
  panelClass?: string;
  onOpen?: () => void;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const open = useOpenMenu((state) => state.open === name);
  const { key } = useLocation();
  useEffect(() => {
    if (useOpenMenu.getState().open === name) openTopMenu();
  }, [key, name]);
  useDismiss(open, root, (byKeyboard) => {
    openTopMenu();
    if (byKeyboard) trigger.current?.focus();
  });
  function show() {
    onOpen?.();
    openTopMenu(name);
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || (event.target as Element).matches("input,select,textarea"))
      return;
    event.preventDefault();
    if (!open) show();
    // The panel is drawn first when the key opened it.
    requestAnimationFrame(() => {
      const items = [
        ...(root.current?.querySelectorAll<HTMLElement>(
          ".top-panel :is(a, button:not(:disabled))",
        ) ?? []),
      ];
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = at < 0 ? (step > 0 ? 0 : -1) : (at + step) % items.length;
      items.at(next)?.focus();
    });
  }
  return (
    <div
      className={twMerge("top-menu", className)}
      ref={root}
      onKeyDown={keyboard}
    >
      <button
        ref={trigger}
        type="button"
        className="button quiet"
        aria-label={label}
        title={title}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => (open ? openTopMenu() : show())}
      >
        {icon}
      </button>
      {open && (
        <section
          id={id}
          className={twMerge("card stack top-panel", panelClass)}
          aria-label={panelLabel}
        >
          {children}
        </section>
      )}
    </div>
  );
}
