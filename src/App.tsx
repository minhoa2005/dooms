import { useMemo, useRef } from 'react';
import { ArrivedOverlay } from './components/ArrivedOverlay';
import { CountdownPlate } from './components/CountdownPlate';
import { FinalOverlay } from './components/FinalOverlay';
import { VolumetricTitleLight } from './components/VolumetricTitleLight';
import { useDoomsdayTimer } from './hooks/useDoomsdayTimer';
import { padTwo } from './utils/countdown';
import styles from './App.module.css';

export default function App() {
  const { parts, phase } = useDoomsdayTimer();
  const avengersRef = useRef<HTMLSpanElement | null>(null);
  const doomsdayRef = useRef<HTMLSpanElement | null>(null);
  const titleRefs = useMemo(() => [avengersRef, doomsdayRef], []);

  return (
    <>
      <VolumetricTitleLight titleRefs={titleRefs} />

      <main className={styles.wrap} inert={phase !== 'counting'}>
        <section className={styles.stage} aria-labelledby="film-title">
          <header className={styles.marquee}>
            <h1 id="film-title" className={styles.title}>
              <span ref={avengersRef} className={styles.avengers} lang="en">
                Avengers
              </span>
              <span ref={doomsdayRef} className={styles.doomsday} lang="en">
                Doomsday
              </span>
            </h1>
          </header>

          <div
            className={styles.clock}
            role="timer"
            aria-label="Thời gian còn lại đến ngày ra rạp"
          >
            <CountdownPlate value={padTwo(parts.d)} label="Ngày" />
            <CountdownPlate value={padTwo(parts.h)} label="Giờ" />
            <CountdownPlate value={padTwo(parts.m)} label="Phút" />
            <CountdownPlate value={padTwo(parts.s)} label="Giây" />
          </div>
        </section>
      </main>

      {phase === 'final' && <FinalOverlay seconds={parts.total} />}
      {phase === 'arrived' && <ArrivedOverlay />}
    </>
  );
}
