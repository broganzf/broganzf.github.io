"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./selection.module.css";

type Box = { top: number; left: number; width: number; height: number; key: number };

/**
 * Draws the design-tool selection chrome (band + start/end handles) around
 * whichever text block is hovered or focused. Purely decorative.
 */
export function Selection() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    const layer = hostRef.current;
    const column = layer?.parentElement;
    if (!layer || !column) return;

    let frame = 0;

    const measure = (el: Element) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const host = column.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        if (rect.width === 0) return;
        setBox({
          top: rect.top - host.top,
          left: rect.left - host.left,
          width: rect.width,
          height: rect.height,
          key: Math.round(performance.now()),
        });
      });
    };

    const onOver = (event: Event) => {
      const target = event.target as Element | null;
      const el = target?.closest("[data-sel]");
      if (el && column.contains(el)) measure(el);
      else setBox(null);
    };

    const onLeave = () => setBox(null);

    column.addEventListener("pointerover", onOver);
    column.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      column.removeEventListener("pointerover", onOver);
      column.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className={styles.layer}>
      {box ? (
        <div key={box.key}>
          <span
            className={styles.band}
            style={{
              top: box.top,
              left: box.left,
              width: box.width,
              height: box.height,
            }}
          />
          <span
            className={`${styles.handle} ${styles.start}`}
            style={{ top: box.top, left: box.left, height: box.height }}
          />
          <span
            className={`${styles.handle} ${styles.end}`}
            style={{ top: box.top, left: box.left + box.width, height: box.height }}
          />
        </div>
      ) : null}
    </div>
  );
}
