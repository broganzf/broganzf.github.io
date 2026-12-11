import styles from "./flower.module.css";

/**
 * The cropped blue plastic flower pinned to the bottom-right corner.
 * A masked, slowly rotating shape whose gradients stand in for the original's
 * WebGL plastic shading.
 */
export function Flower() {
  return (
    <div aria-hidden="true" className={styles.clip}>
      <div className={styles.flower} />
    </div>
  );
}
