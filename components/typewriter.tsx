"use client";

import { useEffect, useState } from "react";
import { roles } from "@/lib/content";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function Typewriter() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const start = window.setTimeout(() => setArmed(true), reduced ? 0 : 1680);
    return () => window.clearTimeout(start);
  }, [reduced]);

  useEffect(() => {
    if (!armed) return;

    if (reduced) {
      const hold = window.setTimeout(
        () => setIndex((i) => (i + 1) % roles.length),
        index === roles.length - 1 ? 4200 : 2400,
      );
      return () => window.clearTimeout(hold);
    }

    const full = roles[index];
    const atEnd = !deleting && text === full;

    if (atEnd) {
      const isLast = index === roles.length - 1;
      const hold = window.setTimeout(
        () => setDeleting(true),
        isLast ? 4200 : 1700,
      );
      return () => window.clearTimeout(hold);
    }

    const delay = deleting ? 26 : 54;
    const tick = window.setTimeout(() => {
      if (deleting && text.length <= 1) {
        // fully erased: move on to the next role
        setText("");
        setDeleting(false);
        setIndex((i) => (i + 1) % roles.length);
        return;
      }
      setText(
        deleting
          ? full.slice(0, text.length - 1)
          : full.slice(0, text.length + 1),
      );
    }, delay);
    return () => window.clearTimeout(tick);
  }, [armed, reduced, deleting, index, text]);

  const shown = armed && reduced ? roles[index] : text;

  return (
    <p
      className="mt-5 min-h-[1.6em] max-w-[42rem] text-[clamp(1rem,2.4vw,1.45rem)] font-normal tracking-[-0.01em] text-paper/72"
      aria-live="polite"
    >
      <span>{shown}</span>
      {armed ? <span className="type-cursor" aria-hidden="true" /> : null}
    </p>
  );
}