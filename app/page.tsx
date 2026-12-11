import type { ComponentPropsWithoutRef } from "react";
import { site } from "@/content";
import { BoredButton } from "@/components/BoredButton";
import { Clock } from "@/components/Clock";
import { Flower } from "@/components/Flower";
import { GlitchText } from "@/components/GlitchText";
import { Pointer } from "@/components/Pointer";
import { Selection } from "@/components/Selection";
import styles from "./page.module.css";

type IconName = "sparkle" | "frame" | "doc";

const iconProps: ComponentPropsWithoutRef<"svg"> = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function RowIcon({ name }: { name: IconName }) {
  if (name === "sparkle") {
    return (
      <svg {...iconProps} className={styles.icon} aria-hidden="true">
        <path d="M8 1.8c.5 3.3 2.4 5.2 5.7 5.7-3.3.5-5.2 2.4-5.7 5.7-.5-3.3-2.4-5.2-5.7-5.7C5.6 7 7.5 5.1 8 1.8Z" />
      </svg>
    );
  }
  if (name === "frame") {
    return (
      <svg {...iconProps} className={styles.icon} aria-hidden="true">
        <path d="M3.4 2v12M12.6 2v12M2 3.4h12M2 12.6h12" />
      </svg>
    );
  }
  return (
    <svg {...iconProps} className={styles.icon} aria-hidden="true">
      <path d="M3.2 2.6h9.6v10.8H3.2z" />
      <path d="M5.4 5.6h5.2M5.4 8h5.2M5.4 10.4h3" />
    </svg>
  );
}

function OrgLogo({ kind }: { kind: "triangle" | "mark" }) {
  if (kind === "triangle") {
    return (
      <svg viewBox="0 0 20 18" aria-hidden="true" style={{ width: "1.05em", height: "0.95em" }}>
        <path d="M10 1.4 19 16.6H1z" fill="currentColor" />
        <path d="M10 6.3 13.9 13H6.1z" fill="#1e1e1e" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 12" aria-hidden="true" style={{ width: "1.35em", height: "0.62em" }}>
      <path
        d="M1.6 9.9c1.8-3.6 3.1-5.6 4.6-5.6 2.1 0 2.3 3.6 4.3 3.6 1.8 0 2.2-3.9 4.2-3.9 1.9 0 2.6 2.9 4 2.9 1.3 0 2.2-1.1 3.7-2.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <Selection />

        <h1 className={styles.name} data-sel>
          <GlitchText text={site.name} />
        </h1>

        <p className={styles.bio} data-sel>
          {site.bio.map((segment, i) =>
            segment.type === "link" ? (
              <a key={i} href={segment.href} className={styles.org}>
                {segment.logo ? (
                  <span className={styles.logo}>
                    <OrgLogo kind={segment.logo} />
                  </span>
                ) : null}
                <GlitchText text={segment.text} />
              </a>
            ) : (
              <GlitchText key={i} text={segment.text} />
            ),
          )}
          <br />
          <BoredButton href="/fun" className={styles.boredInline} />
        </p>

        <section className={styles.section} data-sel>
          <h2 className={styles.label}>
            <GlitchText text="Work" />
          </h2>
          <ul>
            {site.work.map((item) => (
              <li key={item.title}>
                <a href={item.href} className={styles.row} data-sel>
                  <span className={styles.title}>
                    <GlitchText text={item.title} />
                  </span>
                  {item.what ? (
                    <span className={styles.what}>
                      <GlitchText text={item.what} />
                    </span>
                  ) : null}
                  {item.when ? (
                    <span className={styles.when}>
                      <GlitchText text={item.when} />
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} data-sel>
          <h2 className={styles.label}>
            <GlitchText text="Products" />
          </h2>
          <ul>
            {site.products.map((item) => (
              <li key={item.title}>
                <a href={item.href} className={styles.row} data-sel>
                  <span className={styles.title}>
                    <GlitchText text={item.title} />
                  </span>
                  {item.what ? (
                    <span className={styles.what}>
                      <GlitchText text={item.what} />
                    </span>
                  ) : null}
                  {item.icon ? <RowIcon name={item.icon} /> : null}
                  {!item.icon && item.when ? (
                    <span className={styles.when}>
                      <GlitchText text={item.when} />
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} data-sel>
          <h2 className={styles.label}>
            <GlitchText text="Elsewhere" />
          </h2>
          <ul className={styles.links}>
            {site.elsewhere.map((item) => (
              <li key={item.label}>
                <a href={item.href} data-sel>
                  <GlitchText text={item.label} />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className={styles.note}>
          <Clock timeZone={site.timeZone} place={site.place} />
        </p>
      </div>

      <Flower />
      <Pointer />
    </main>
  );
}
