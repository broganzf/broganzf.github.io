import type { ComponentPropsWithoutRef, CSSProperties } from "react";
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

/* Brand marks, drawn in their own colours rather than inheriting the text. */
function ElsewhereIcon({ name }: { name: ElsewhereIconName }) {
  if (name === "x") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#fafafa"
          d="M17.6 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.6 21H2.5l7.3-8.3L2.4 3h6.3l4.4 5.8L17.6 3Zm-1.1 16.2h1.7L7.6 4.7H5.8L16.5 19.2Z"
        />
      </svg>
    );
  }

  if (name === "instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
        <defs>
          <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#fed373" />
            <stop offset="35%" stopColor="#f15245" />
            <stop offset="65%" stopColor="#d92e7f" />
            <stop offset="100%" stopColor="#9b36b7" />
          </linearGradient>
        </defs>
        <rect
          x="2.8"
          y="2.8"
          width="18.4"
          height="18.4"
          rx="5.2"
          stroke="url(#ig-grad)"
          strokeWidth="2.1"
        />
        <circle cx="12" cy="12" r="4.4" stroke="url(#ig-grad)" strokeWidth="2.1" />
        <circle cx="17.4" cy="6.6" r="1.25" fill="url(#ig-grad)" />
      </svg>
    );
  }

  if (name === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="#0a66c2">
        <circle cx="5.6" cy="6.2" r="1.9" />
        <rect x="4" y="9.4" width="3.2" height="10.2" rx="0.4" />
        <path d="M9.6 9.4h3.1v1.6c.6-1.1 1.9-1.9 3.5-1.9 2.8 0 4.2 1.7 4.2 4.9v5.6h-3.2v-5c0-1.5-.6-2.3-1.9-2.3-1.4 0-2.2 1-2.2 2.5v4.8H9.6z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#ea4335" strokeWidth="2">
      <rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3" />
      <path d="M3.6 6.6 12 13l8.4-6.4" />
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
          <span className="sr-only">{site.name}</span>
          <span aria-hidden="true" className={styles.nameSplit}>
            <span className={styles.nameLead}>
              <GlitchText text={site.name.slice(0, 3)} srOnly={false} />
            </span>
            <span className={styles.nameTail}>
              <GlitchText text={site.name.slice(3)} srOnly={false} />
            </span>
          </span>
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
                  <span
                    className={styles.linkIcon}
                    style={{ "--tilt": `${item.tilt}deg` } as CSSProperties}
                    aria-hidden="true"
                  >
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
          <Clock timeZone={site.timeZone} />
        </p>
      </div>

      <Flower />
    </main>
  );
}
