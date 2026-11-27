import styles from './CountdownPlate.module.css';

interface CountdownPlateProps {
  value: string;
  label: string;
}

/** Quiet matte dark-steel countdown unit with zero glowing effects. */
export function CountdownPlate({ value, label }: CountdownPlateProps) {
  return (
    <div className={styles.plate}>
      <span className={styles.num}>{value}</span>
      <span className={styles.lbl}>{label}</span>
    </div>
  );
}
