import type { CSSProperties } from "react";
import { GlitchText } from "./GlitchText";
import styles from "./bored.module.css";

type Cell =
  | { kind: "o" }
  | { kind: "slot"; emoji: string; width: string; rotate: string };

const CELLS: Cell[] = [
  { kind: "o" },
  { kind: "slot", emoji: "🍒", width: "1.15em", rotate: "9deg" },
  { kind: "o" },
  { kind: "o" },
  { kind: "slot", emoji: "🎲", width: "1.05em", rotate: "-11deg" },
  { kind: "o" },
  { kind: "o" },
  { kind: "slot", emoji: "🍬", width: "0.95em", rotate: "9deg" },
  { kind: "o" },
];

export function BoredButton({ href, className }: { href: string; className?: string }) {
  return (
    <a href={href} aria-label="bored" className={`${styles.bored} ${className ?? ""}`.trim()}>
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
              <span
                className={styles.emoji}
                style={{ "--k": i, "--r": cell.rotate } as CSSProperties}
              >
                {cell.emoji}
              </span>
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
