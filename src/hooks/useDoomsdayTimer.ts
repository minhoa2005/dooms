import { useEffect, useState } from 'react';
import {
  ANNOUNCED_TIMESTAMP,
  RELEASE_TIMESTAMP,
  getCountdownState,
  type CountdownState,
} from '../utils/countdown';

const TICK_POLL_MS = 250;

/** Subscribe to live countdown and Doom threat state, updating every 250ms. */
export function useDoomsdayTimer(
  targetMs: number = RELEASE_TIMESTAMP,
  announcedMs: number = ANNOUNCED_TIMESTAMP,
): CountdownState {
  const [state, setState] = useState<CountdownState>(() =>
    getCountdownState(Date.now(), targetMs, announcedMs),
  );

  useEffect(() => {
    const update = () => {
      setState(getCountdownState(Date.now(), targetMs, announcedMs));
    };

    update();
    const intervalId = window.setInterval(update, TICK_POLL_MS);
    return () => window.clearInterval(intervalId);
  }, [targetMs, announcedMs]);

  return state;
}
