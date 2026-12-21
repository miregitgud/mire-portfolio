"use client";

import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
} from "react";
import { notifyUnavailable } from "./unavailable-toast";
import { prefersReducedMotion } from "@/lib/use-reduced-motion";

// Safety net: if `animationend` never fires, close anyway (longest exit animation is 0.18s).
const CLOSE_FALLBACK_MS = 400;

type RequestExit = (url: string) => void;

const ExitDialogContext = createContext<RequestExit | null>(null);

/** Renders the single shared "you're leaving this site" dialog. Mount once near the root. */
export function ExitDialogProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closingRef = useRef(false);
  const labelId = useId();
  const hostId = useId();

  const requestExit = useCallback<RequestExit>((url) => {
    const el = dialogRef.current;
    if (!el) return;
    setPending(url);
    if (!el.open) el.showModal();
  }, []);

  // Animate out then close. Closes immediately under reduced motion (no animation, so
  // no `animationend`), and a timeout guarantees the dialog can never get stuck open.
  const closeWithAnimation = (afterClose?: () => void) => {
    const el = dialogRef.current;
    if (!el || closingRef.current) return;
    closingRef.current = true;

    const finish = () => {
      clearTimeout(timer);
      el.removeEventListener("animationend", finish);
      el.classList.remove("is-closing");
      if (el.open) el.close();
      closingRef.current = false;
      afterClose?.();
    };

    const reduced = prefersReducedMotion();
    if (!reduced) {
      el.classList.add("is-closing");
      el.addEventListener("animationend", finish);
    }
    const timer = reduced ? undefined : setTimeout(finish, CLOSE_FALLBACK_MS);
    if (reduced) finish();
  };

  const confirm = () => {
    const url = pending;
    closeWithAnimation(() => {
      if (url) window.open(url, "_blank", "noopener,noreferrer");
      setPending(null);
    });
  };

  const cancel = () => {
    closeWithAnimation(() => setPending(null));
  };

  let displayHost = "";
  if (pending) {
    try {
      displayHost = new URL(pending).hostname.replace(/^www\./, "");
    } catch {
      displayHost = pending;
    }
  }

  return (
    <ExitDialogContext.Provider value={requestExit}>
      {children}
      <dialog
        ref={dialogRef}
        className="exit-dialog"
        aria-labelledby={`${labelId} ${hostId}`}
        onClick={(e) => e.target === dialogRef.current && cancel()}
        onCancel={(e) => {
          // native Esc: run it through the same animated close path
          e.preventDefault();
          cancel();
        }}
      >
        <div className="exit-dialog__inner">
          <p id={labelId} className="exit-dialog__label">You&apos;re redirecting to</p>
          <p id={hostId} className="exit-dialog__host">{displayHost}</p>
          <p className="exit-dialog__sub">This link opens in a new tab.</p>
          <div className="exit-dialog__actions">
            <button type="button" className="exit-dialog__cancel" onClick={cancel}>
              Cancel
            </button>
            <button type="button" className="exit-dialog__confirm" onClick={confirm} autoFocus>
              Continue →
            </button>
          </div>
        </div>
      </dialog>
    </ExitDialogContext.Provider>
  );
}

interface ExternalLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

export const ExternalLink = forwardRef<HTMLAnchorElement, ExternalLinkProps>(
  function ExternalLink({ href, children, onClick, ...props }, forwardedRef) {
    const requestExit = useContext(ExitDialogContext);

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (href === "#") {
          e.preventDefault();
          onClick?.(e);
          notifyUnavailable();
          return;
        }
        if (!href.startsWith("http://") && !href.startsWith("https://")) return;

        // Run the consumer's onClick first (e.g. SteamBox first-tap guard).
        // If it called e.preventDefault(), they're handling navigation themselves
        // — bail out and don't show the dialog.
        onClick?.(e);
        if (e.defaultPrevented) return;

        e.preventDefault();
        requestExit?.(href);
      },
      [href, onClick, requestExit],
    );

    const isPlaceholder = href === "#";

    return (
      <a
        ref={forwardedRef}
        href={href}
        onClick={handleClick}
        {...(isPlaceholder ? { "aria-disabled": true, "data-placeholder": "" } : {})}
        {...props}
      >
        {children}
        {isPlaceholder && <span className="sr-only">(coming soon)</span>}
      </a>
    );
  }
);