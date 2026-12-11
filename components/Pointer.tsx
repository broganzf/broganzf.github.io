"use client";

import { useEffect, useRef } from "react";

/**
 * Replaces the system cursor with an 18px white dot that trails the pointer,
 * matching the reference site's pointer module. Only mounts on fine pointers,
 * so touch devices keep their native behaviour.
 */
export function Pointer() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const el = ref.current;
    if (!el) return;

    const root = document.documentElement;
    let frame = 0;
    let x = -40;
    let y = -40;
    let targetX = x;
    let targetY = y;

    const write = () => {
      el.style.transform = `translate3d(${x - 9}px, ${y - 9}px, 0)`;
    };

    const tick = () => {
      x += (targetX - x) * 0.55;
      y += (targetY - y) * 0.55;
      write();

      if (Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1) {
        frame = requestAnimationFrame(tick);
      } else {
        x = targetX;
        y = targetY;
        write();
        frame = 0;
      }
    };

    const move = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (x < 0) {
        x = targetX;
        y = targetY;
        write();
      }

      root.classList.add("has-pointer");
      el.style.opacity = "1";
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const leave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      root.classList.remove("has-pointer");
    };
  }, []);

  return <div ref={ref} className="site-pointer" aria-hidden="true" />;
}
