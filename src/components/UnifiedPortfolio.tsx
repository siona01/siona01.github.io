'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import SnowflakeObservations from './SnowflakeObservations';
import {SnowflakeSwitcher} from './SnowflakeSwitcher';

export default function UnifiedPortfolio() {
  const home = useRef<HTMLElement>(null);
  const observations = useRef<HTMLElement>(null);
  const observationUnlockTimer = useRef<number | null>(null);
  const [initialObservation, setInitialObservation] = useState(0);
  const [observationInputLocked, setObservationInputLocked] = useState(false);
  const [directObservationEntry, setDirectObservationEntry] = useState(false);
  const [homeCanScroll, setHomeCanScroll] = useState(false);
  const reportEntryState = useCallback((ready:boolean) => setHomeCanScroll(ready), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let stored = 0;
    try { stored = Number(sessionStorage.getItem('observations-index')); } catch {}
    const requested = Number(params.get('index') ?? stored);
    const index = Number.isFinite(requested) ? requested : (Number.isFinite(stored) ? stored : 0);
    setInitialObservation(Math.max(0, Math.min(5, index)));
    if (params.get('chapter') === 'observations' || window.location.hash === '#observations') {
      setDirectObservationEntry(true);
      setHomeCanScroll(true);
      requestAnimationFrame(() => observations.current?.scrollIntoView({block:'start'}));
    }
  }, []);

  const goObservations = () => {
    setObservationInputLocked(true);
    if (observationUnlockTimer.current !== null) window.clearTimeout(observationUnlockTimer.current);
    requestAnimationFrame(() => observations.current?.scrollIntoView({behavior:'smooth', block:'start'}));
    observationUnlockTimer.current = window.setTimeout(() => setObservationInputLocked(false), 1250);
  };
  const goHome = () => home.current?.scrollIntoView({behavior:'smooth', block:'start'});

  return <main className="portfolio-scroll" data-home-can-scroll={homeCanScroll ? 'true' : 'false'}>
    <section ref={home} className="portfolio-chapter"><SnowflakeSwitcher onEnterNextPage={goObservations} onEntryChange={reportEntryState}/></section>
    <section ref={observations} className="portfolio-chapter"><SnowflakeObservations initialIndex={initialObservation} onReturnHome={goHome} inputLocked={observationInputLocked} directEntry={directObservationEntry}/></section>
  </main>;
}
