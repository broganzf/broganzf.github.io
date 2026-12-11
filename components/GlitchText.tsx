import { Fragment, type CSSProperties } from "react";
import styles from "./glitch.module.css";

/**
 * Per-letter "decode" animation: every glyph is a span that flashes a coloured
 * block and settles on its own delay, with a second flash pass on link hover.
 * A screen-reader copy carries the readable string so the split letters are
 * never announced one by one.
 */
export function GlitchText({
  text,
  srOnly = true,
}: {
  text: string;
  /** set false when the surrounding markup already provides the readable text */
  srOnly?: boolean;
}) {
  const words = text.split(" ");
  let index = 0;

  return (
    <>
      {srOnly ? <span className="sr-only select-none">{text}</span> : null}
      <span aria-hidden="true" className={styles.text}>
        {words.map((word, wordIndex) => (
          <Fragment key={wordIndex}>
            {wordIndex > 0 ? " " : null}
            <span className={styles.word} data-glitch-word="">
              {Array.from(word).map((character, characterIndex) => {
                const i = index++;
                // Same cascade as the reference: 1.8ms per letter plus a
                // deterministic 0-30ms jitter, 11 degrees of hue per letter.
                const jitter = ((Math.imul(i + 1, 0x9e3779b1) >>> 0) / 0x100000000) * 30;
                const delay = Math.round(120 + i * 1.8 + jitter);
                const hue = (i * 11) % 360;
                return (
                  <span
                    key={characterIndex}
                    style={
                      {
                        "--d": `${delay}ms`,
                        "--h": `${hue}deg`,
                        "--j": characterIndex,
                        "--r": characterIndex,
                      } as CSSProperties
                    }
                  >
                    {character}
                  </span>
                );
              })}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
