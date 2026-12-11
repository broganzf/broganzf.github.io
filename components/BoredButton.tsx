"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import type { StickerId } from "@/app/fun/poster";
import { goBored, prepareTakeover } from "./bored-takeover";
import { GlitchText } from "./GlitchText";
import styles from "./bored.module.css";

type Cell =
  | { kind: "o" }
  | { kind: "slot"; src: string; alt: string; width: string; rotate: string };

const CELLS: Cell[] = [
  { kind: "o" },
  { kind: "slot", src: "/fun/cherry.webp", alt: "", width: "1.45em", rotate: "9deg" },
  { kind: "o" },
  { kind: "o" },
  { kind: "slot", src: "/fun/dice.webp", alt: "", width: "1.45em", rotate: "-11deg" },
  { kind: "o" },
  { kind: "o" },
  { kind: "slot", src: "/fun/gummy.webp", alt: "", width: "1.45em", rotate: "9deg" },
  { kind: "o" },
];

export function BoredButton({ href, className }: { href: string; className?: string }) {
  const names = useRef<StickerId[] | null>(null);

  const load = () => {
    names.current ??= prepareTakeover();
  };

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const keyboard = event.detail === 0;
    goBored({
      x: keyboard ? rect.left + rect.width / 2 : event.clientX,
      y: keyboard ? rect.top + rect.height / 2 : event.clientY,
      names: names.current ?? prepareTakeover(),
    });
  };

  return (
    <a
      href={href}
      aria-label="bored"
      className={`${styles.bored} ${className ?? ""}`.trim()}
      onPointerEnter={load}
      onFocus={load}
      onTouchStart={load}
      onClick={onClick}
    >
      <span>
        <GlitchText text="I'm bo" />
      </span>
      <span aria-hidden="true">
        {CELLS.map((cell, i) =>
          cell.kind === "o" ? (
            <span key={i} className={styles.o} style={{ "--k": i } as CSSProperties}>
              o
            </span>
          ) : (
            <span
              key={i}
              className={styles.slot}
              style={{ "--k": i, "--w": cell.width } as CSSProperties}
            >
              <img
                src={cell.src}
                alt={cell.alt}
                width={96}
                height={96}
                draggable={false}
                loading="eager"
                fetchPriority="low"
                style={{ "--r": cell.rotate } as CSSProperties}
              />
            </span>
          ),
        )}
      </span>
      <span>
        <GlitchText text="red →" />
      </span>
    </a>
  );
}
