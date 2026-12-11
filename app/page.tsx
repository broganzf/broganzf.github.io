import type { ComponentPropsWithoutRef } from "react";
import { site, type ElsewhereIcon as ElsewhereIconName } from "@/content";
import { BoredButton } from "@/components/BoredButton";
import { Clock } from "@/components/Clock";
import { Flower } from "@/components/Flower";
import { GlitchText } from "@/components/GlitchText";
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

function ElsewhereIcon({ name }: { name: ElsewhereIconName }) {
  if (name === "x") {
    return (
      <svg {...iconProps} aria-hidden="true">
        <path d="M3.2 3.2 12.8 12.8M12.8 3.2 3.2 12.8" />
      </svg>
    );
  }
  if (name === "instagram") {
    return (
      <svg {...iconProps} aria-hidden="true">
        <rect x="2.4" y="2.4" width="11.2" height="11.2" rx="3.4" />
        <circle cx="8" cy="8" r="2.9" />
        <circle cx="11.4" cy="4.6" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (name === "linkedin") {
    return (
      <svg {...iconProps} aria-hidden="true">
        <circle cx="4" cy="4.2" r="1.25" />
        <path d="M4 7v6.4" />
        <path d="M7.6 13.4V7m0 2.7c0-1.5 1.2-2.7 2.7-2.7s2.7 1.2 2.7 2.7v3.7" />
      </svg>
    );
  }
  return (
    <svg {...iconProps} aria-hidden="true">
      <rect x="2.2" y="3.8" width="11.6" height="8.4" rx="1.6" />
      <path d="M2.6 4.6 8 8.6l5.4-4" />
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
          <BoredButton href="https://example.com" className={styles.boredInline} />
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
                <a href={item.href} data-sel className={styles.link}>
                  <span className={styles.linkIcon} aria-hidden="true">
                    <ElsewhereIcon name={item.icon} />
                  </span>
                  <span className={styles.linkLabel}>
                    <GlitchText text={item.label} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className={styles.note}>
          <Clock city={site.city} timeZone={site.timeZone} />
        </p>
      </div>

      <Flower />
    </main>
  );
}
