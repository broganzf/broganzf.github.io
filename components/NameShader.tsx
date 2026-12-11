"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Heading that feeds the pointer position in as --mx (where the highlight sits)
 * and --tilt (its angle), eased so the light feels like it has weight rather
 * than snapping to the cursor.
 */
export function NameShader({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let targetX = 50;
    let targetY = 50;
    let x = 50;
    let y = 50;
    let frame = 0;
    let running = false;

    const write = () => {
      el.style.setProperty("--mx", `${x.toFixed(2)}%`);
      el.style.setProperty("--tilt", `${(78 + y * 0.44).toFixed(1)}deg`);
    };

    const tick = () => {
      const ease = reduced.matches ? 1 : 0.16;
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      write();

      if (Math.abs(targetX - x) > 0.05 || Math.abs(targetY - y) > 0.05) {
        frame = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect();
      if (box.width === 0) return;
      targetX = Math.min(
        100,
        Math.max(0, ((event.clientX - box.left) / box.width) * 100),
      );
      targetY = Math.min(
        100,
        Math.max(0, ((event.clientY - box.top) / box.height) * 100),
      );
      start();
    };

    const leave = () => {
      targetX = 50;
      targetY = 50;
      start();
    };

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <h1 ref={ref} className={className} data-sel>
      {children}
    </h1>
  );
}
