"use client";
import { useEffect, useSyncExternalStore } from "react";

// Single shared toast for placeholder (href="#") links.
type State = { id: number; message: string } | null;

const DISMISS_MS = 2800;
let state: State = null;
let counter = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function dismissUnavailable() {
  clearTimeout(timer);
  if (state === null) return;
  state = null;
  emit();
}

export function notifyUnavailable(message = "Not available yet. Check back soon.") {
  clearTimeout(timer);
  state = { id: ++counter, message };
  emit();
  timer = setTimeout(dismissUnavailable, DISMISS_MS);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function UnavailableToast() {
  const current = useSyncExternalStore(
    subscribe,
    () => state,
    () => null,
  );

  // Esc dismisses the toast.
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissUnavailable();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current]);

  // The live region stays mounted so screen readers announce text changes.
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="unavailable-toast-region">
      {current && (
        <div key={current.id} className="unavailable-toast">
          <span className="unavailable-toast__dot" aria-hidden="true" />
          <span>{current.message}</span>
        </div>
      )}
    </div>
  );
}
