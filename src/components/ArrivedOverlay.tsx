import styles from './Overlay.module.css';

/** Full-screen zero-state overlay celebrating Avengers: Doomsday arrival. */
export function ArrivedOverlay() {
  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <h2 className={styles.arrivedTitle} lang="en">
        Doom has arrived
      </h2>
      <p className={styles.caption}>
        <span lang="en">Avengers: Doomsday</span> đã ra rạp
      </p>
    </div>
  );
}
