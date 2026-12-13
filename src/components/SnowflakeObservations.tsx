'use client';

import {CSSProperties, PointerEvent, WheelEvent, useEffect, useMemo, useRef, useState} from 'react';
import styles from './SnowflakeObservations.module.css';
import {optimized} from '../images';

const chapters = [
  {title:'SELF', image:'/observations/story-01.jpg', primary:'TRACES & MEMORY', secondary:'LOOKING INWARD', copy:'In layered traces, recognize the weight left by the self.', path:'/branches/01/index.html'},
  {title:'BODY', image:'/observations/story-02.jpg', primary:'SENSES & BOUNDARIES', secondary:'TOUCH IN PROGRESS', copy:'The body is a constantly shifting boundary and a way of sensing the world.', path:'/branches/02/index.html'},
  {title:'NATURE', image:'/observations/story-03.jpg', primary:'CLIMATE & CYCLES', secondary:'READING NATURAL SIGNALS', copy:'Clouds, temperature, and water vapor write an invisible order together.', path:'/branches/03/index.html'},
  {title:'SOCIETY', image:'/observations/story-04.jpg', primary:'INDIVIDUAL & COLLECTIVE', secondary:'MOVING THROUGH RELATIONSHIPS', copy:'Individuals move around one another, forming relational paths through distance.', path:'/branches/04/index.html'},
  {title:'TECHNOLOGY', image:'/observations/story-05.jpg', primary:'CONNECTION & EXTENSION', secondary:'REDEFINING TOUCH', copy:'Connection extends touch, memory, and judgment beyond the body.', path:'/branches/05/index.html'},
  {title:'COSMOS', image:'/observations/story-06.jpg', primary:'GRAVITY & SCALE', secondary:'FALLING INTO THE UNKNOWN', copy:'Every fall and expansion responds to a larger gravity.', path:'/branches/06/index.html'},
];

const modulo = (value:number, divisor:number) => ((value % divisor) + divisor) % divisor;
import {readProgress} from '../progress';

export default function SnowflakeObservations({initialIndex = 0, onReturnHome, inputLocked = false, directEntry = false}:{initialIndex?:number; onReturnHome:()=>void; inputLocked?:boolean; directEntry?:boolean}) {
  const [active, setActive] = useState(Math.max(0, Math.min(chapters.length - 1, initialIndex)));
  const [radius, setRadius] = useState(560);
  const [compact, setCompact] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [completed, setCompleted] = useState<number[]>([]);
  const wheelLocked = useRef(false);
  const hasEnteredChapter = useRef(directEntry);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);
  const data = chapters[active];
  const [imagesReady, setImagesReady] = useState(() => typeof window !== 'undefined' &&
    (window.location.hash === '#observations' || new URLSearchParams(window.location.search).get('chapter') === 'observations'));
  useEffect(() => {
    if (imagesReady) return;
    if (directEntry || inputLocked) {setImagesReady(true);return;}
    const timer = window.setTimeout(() => setImagesReady(true), 1500);
    return () => window.clearTimeout(timer);
  },[directEntry,inputLocked,imagesReady]);

  useEffect(() => {
    const resize = () => {
      setCompact(window.innerWidth < 900);
      setRadius(Math.min(580, window.innerWidth * (window.innerWidth < 900 ? .5 : .42)));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {setActive(Math.max(0, Math.min(chapters.length - 1, initialIndex)));}, [initialIndex]);
  useEffect(() => {if (inputLocked) setActive(0);}, [inputLocked]);
  useEffect(() => {if (directEntry) hasEnteredChapter.current = true;}, [directEntry]);
  useEffect(() => {
    function sync() {
      setLeaving(false);
      setCompleted(readProgress().completed);
    }
    sync();
    window.addEventListener('pageshow', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('pageshow', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const allComplete = [1,2,3,4,5,6].every(id => completed.includes(id));

  const cards = useMemo(() => chapters.map((chapter, index) => {
    const offset = modulo(index - active + chapters.length / 2, chapters.length) - chapters.length / 2;
    const angle = offset * (compact ? 61 : 54);
    const rad = angle * Math.PI / 180;
    const x = Math.sin(rad) * radius;
    const z = (Math.cos(rad) - 1) * radius;
    const proximity = Math.max(0, 1 - Math.abs(offset) / 1.5);
    return {chapter, index, offset, style:{
      transform:`translate3d(${x}px,0,${z}px) rotateY(${-angle}deg) scale(${.5 + proximity * .5})`,
      opacity:Math.max(.06, Math.min(1, 1 - Math.abs(offset) * .84)),
      filter:`blur(${Math.min(6, Math.abs(offset) * 2.8)}px)`,
      pointerEvents:Math.abs(offset) < 1.65 ? 'auto' : 'none',
      zIndex:Math.abs(offset) < .5 ? 20 : 10 - Math.round(Math.abs(offset)),
    } as CSSProperties};
  }), [active, compact, radius]);

  function step(direction:number) {
    setActive(value => modulo(value + direction, chapters.length));
  }

  function enterBranch(index:number) {
    if (leaving) return;
    try { sessionStorage.setItem('observations-index', String(index)); } catch {}
    setActive(index);
    setLeaving(true);
    window.setTimeout(() => window.location.assign(chapters[index].path), 520);
  }

  function onWheel(event:WheelEvent<HTMLElement>) {
    event.preventDefault();
    if (!hasEnteredChapter.current && inputLocked) {
      hasEnteredChapter.current = true;
      setActive(0);
      wheelLocked.current = true;
      window.setTimeout(() => {wheelLocked.current = false;}, 1000);
      return;
    }
    if (inputLocked) return;
    if (wheelLocked.current || leaving || Math.abs(event.deltaY) < 18) return;
    if (active === 0 && event.deltaY < -38) {
      wheelLocked.current = true;
      onReturnHome();
      window.setTimeout(() => {wheelLocked.current = false;}, 850);
      return;
    }
    wheelLocked.current = true;
    step(event.deltaY > 0 ? 1 : -1);
    window.setTimeout(() => {wheelLocked.current = false;}, 520);
  }

  function onPointerDown(event:PointerEvent<HTMLElement>) {
    dragStart.current = event.clientY;
    dragged.current = false;
    setDragging(true);
    const owner = (event.target as Element).closest('button') || event.currentTarget;
    owner.setPointerCapture(event.pointerId);
  }

  function onPointerUp(event:PointerEvent<HTMLElement>) {
    if (dragStart.current !== null) {
      const distance = event.clientY - dragStart.current;
      if (Math.abs(distance) > 46) {
        dragged.current=true;
        step(distance < 0 ? 1 : -1);
      }
    }
    dragStart.current = null;
    setDragging(false);
  }

  return <section id="observations" className={`${styles.chapter} ${leaving ? styles.leaving : ''}`} aria-label="Six snowflake observations">
    <svg className={styles.filterDefs} aria-hidden="true" width="0" height="0">
      <filter id="cloth-warp" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.024" numOctaves="2" seed="7" result="noise"/><feGaussianBlur in="noise" stdDeviation="0.45" result="softNoise"/><feDisplacementMap in="SourceGraphic" in2="softNoise" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    </svg>
    <div className={`${styles.gallery} ${dragging ? styles.dragging : ''}`} onWheel={onWheel} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} tabIndex={0} onKeyDown={event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') step(1);
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowUp' && active === 0) onReturnHome();
      else if (event.key === 'ArrowUp') step(-1);
      if (event.key === 'Enter' && event.target === event.currentTarget) enterBranch(active);
    }}>
      <div className={styles.grain} aria-hidden="true"/>
      <aside className={styles.meta}><div><span>OBSERVATION</span><strong>{data.primary}</strong></div><div><span>PERCEPTUAL PATH</span><strong>{data.secondary}</strong></div></aside>
      <div className={styles.snowflakeScene} aria-hidden="true"><div className={styles.snowflakeRotor}><img src={imagesReady?'/fast/observations/snowflake-ice-v2.avif':undefined} fetchPriority={directEntry?'auto':'low'} onError={e=>{if(e.currentTarget.src.endsWith('.avif')) e.currentTarget.src='/observations/snowflake-ice-v2.webp'}} alt=""/></div><div className={styles.snowShadow}/></div>
      <div className={styles.carouselWrap}><div className={styles.carousel}>
        {cards.map(({chapter, index, offset, style}) => <button key={chapter.title} type="button" className={`${styles.card} ${Math.abs(offset) < .5 ? styles.active : ''}`} style={style} onClick={event => {if (!dragged.current || event.detail===0) enterBranch(index);}} aria-label={`Enter the ${chapter.title} chapter${completed.includes(index+1) ? ', complete' : ''}`}>
          <span className={styles.cloth}><img src={imagesReady?optimized(chapter.image):undefined} fetchPriority={directEntry && !offset?'high':'low'} onError={e=>{if(e.currentTarget.src.endsWith('.avif')) e.currentTarget.src=chapter.image}} alt={`${chapter.title} chapter image`} draggable={false}/></span>
          {completed.includes(index + 1) && <span className={styles.done}>COMPLETE</span>}
        </button>)}
      </div></div>
      <div className={styles.title}><span>CHAPTER</span><div><strong key={data.title}>{data.title}</strong></div><p><b>{String(active + 1).padStart(2,'0')}</b><span>/</span><span>06</span></p></div>
      <div className={styles.caption}><i/><p key={data.copy}>{data.copy}</p></div>
      <div className={styles.progress}><span style={{transform:`scaleX(${(active + 1) / chapters.length})`}}/></div>
      {allComplete
        ? <button type="button" className={styles.generate} onPointerDown={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()} onClick={() => window.location.assign('/result/')}>YOU HAVE COMPLETED ALL SIX EXPLORATIONS · CLICK TO GENERATE YOUR PERSONAL SNOWFLAKE</button>
        : <p className={styles.hint}><span>SCROLL</span> · DRAG · CLICK AN IMAGE TO ENTER</p>}
    </div>
  </section>;
}

