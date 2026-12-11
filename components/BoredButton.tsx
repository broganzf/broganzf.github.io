import type { CSSProperties } from "react";
import { GlitchText } from "./GlitchText";
import styles from "./bored.module.css";

type Cell =
  | { kind: "o" }
  | { kind: "slot"; src: string; alt: string; width: string; rotate: string };

const CELLS: Cell[] = [
  { kind: "o" },
  { kind: "slot", src: "/fun/cherries.png", alt: "", width: "1.45em", rotate: "9deg" },
  { kind: "o" },
  { kind: "o" },
  { kind: "slot", src: "/fun/die.png", alt: "", width: "1.45em", rotate: "-11deg" },
  { kind: "o" },
  { kind: "o" },
  { kind: "slot", src: "/fun/candy.png", alt: "", width: "1.45em", rotate: "9deg" },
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
              <img
                src={cell.src}
                alt={cell.alt}
                width={256}
                height={256}
                draggable={false}
                loading="eager"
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
