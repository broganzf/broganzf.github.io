import Link from "next/link";
import { Flower } from "@/components/Flower";
import { GlitchText } from "@/components/GlitchText";
import styles from "./page.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <p className={styles.label}>
          <GlitchText text="404" />
        </p>
        <h1 className={styles.name}>
          <GlitchText text="Nothing here" />
        </h1>
        <p className={styles.bio}>
          <GlitchText text="That page doesn't exist, or it moved somewhere else." />
        </p>
        <p className={styles.bio}>
          <Link href="/" className={styles.org}>
            <GlitchText text="Back home →" />
          </Link>
        </p>
      </div>
      <Flower />
    </main>
  );
}
