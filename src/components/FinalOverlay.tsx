import styles from './Overlay.module.css';

interface FinalOverlayProps {
  seconds: number;
}

/** Full-screen final 10-second takeover overlay before Doom arrives. */
export function FinalOverlay({ seconds }: FinalOverlayProps) {
  return (
    <div className={styles.overlay} role="status" aria-live="assertive">
      <div key={seconds} className={`${styles.finalSec} ${styles.pulse}`}>
        {seconds}
      </div>
      <p className={styles.caption} lang="en">
        Doom is coming
      </p>
    </div>
  );
}
