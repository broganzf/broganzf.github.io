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
            <span className={styles.word}>
              {Array.from(word).map((character, characterIndex) => {
                const i = index++;
                const delay = 120 + ((i * 11) % 80);
                const hue = (i * 37) % 360;
                return (
                  <span
                    key={characterIndex}
                    style={
                      {
                        "--d": `${delay}ms`,
                        "--h": `${hue}deg`,
                        "--j": characterIndex,
                        "--r": i,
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
