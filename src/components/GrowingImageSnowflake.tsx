'use client';

import {useEffect, useRef, useState} from 'react';
import {cachedFlake, prepareFlake} from '../images';
import maps from '../growth-maps.json';
import previews from '../previews.json';

const ANALYSIS_SIZE = 256;
const GROWTH_DURATION_MS = 2000;
const MASK_STEPS = 256;
const ALL_HIDDEN = Array.from({length:MASK_STEPS}, () => '0').join(' ');
const ALL_VISIBLE = Array.from({length:MASK_STEPS}, () => '1').join(' ');
const growthMapCache = new Map<string, Promise<string>>();

type HeapEntry = {index:number; distance:number};

class MinHeap {
  private values:HeapEntry[] = [];

  push(entry:HeapEntry) {
    const values = this.values;
    values.push(entry);
    let child = values.length - 1;
    while (child > 0) {
      const parent = (child - 1) >> 1;
      if (values[parent].distance <= entry.distance) break;
      values[child] = values[parent];
      child = parent;
    }
    values[child] = entry;
  }

  pop():HeapEntry | undefined {
    const values = this.values;
    const first = values[0];
    const last = values.pop();
    if (!last || values.length === 0) return first;
    let parent = 0;
    while (true) {
      const left = parent * 2 + 1;
      if (left >= values.length) break;
      const right = left + 1;
      const child = right < values.length && values[right].distance < values[left].distance ? right : left;
      if (values[child].distance >= last.distance) break;
      values[parent] = values[child];
      parent = child;
    }
    values[parent] = last;
    return first;
  }

  get length() { return this.values.length; }
}

function smoothStep(value:number) {
  return value * value * (3 - 2 * value);
}

function maskTable(progress:number) {
  const visibleSteps = Math.max(0, Math.min(MASK_STEPS, Math.floor(progress * MASK_STEPS)));
  if (visibleSteps === 0) return ALL_HIDDEN;
  if (visibleSteps === MASK_STEPS) return ALL_VISIBLE;
  return `${Array.from({length:visibleSteps}, () => '1').join(' ')} ${Array.from({length:MASK_STEPS - visibleSteps}, () => '0').join(' ')}`;
}

function thinMask(source:Uint8Array) {
  const mask = source.slice();
  const removals:number[] = [];
  let changed = true;
  let iteration = 0;
  while (changed && iteration < ANALYSIS_SIZE) {
    changed = false;
    iteration += 1;
    for (let pass = 0; pass < 2; pass += 1) {
      removals.length = 0;
      for (let y = 1; y < ANALYSIS_SIZE - 1; y += 1) {
        for (let x = 1; x < ANALYSIS_SIZE - 1; x += 1) {
          const index = y * ANALYSIS_SIZE + x;
          if (!mask[index]) continue;
          const p2 = mask[index - ANALYSIS_SIZE];
          const p3 = mask[index - ANALYSIS_SIZE + 1];
          const p4 = mask[index + 1];
          const p5 = mask[index + ANALYSIS_SIZE + 1];
          const p6 = mask[index + ANALYSIS_SIZE];
          const p7 = mask[index + ANALYSIS_SIZE - 1];
          const p8 = mask[index - 1];
          const p9 = mask[index - ANALYSIS_SIZE - 1];
          const neighbours = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (neighbours < 2 || neighbours > 6) continue;
          const transitions = Number(!p2 && p3) + Number(!p3 && p4) + Number(!p4 && p5) + Number(!p5 && p6)
            + Number(!p6 && p7) + Number(!p7 && p8) + Number(!p8 && p9) + Number(!p9 && p2);
          if (transitions !== 1) continue;
          const firstGuard = pass === 0 ? p2 * p4 * p6 : p2 * p4 * p8;
          const secondGuard = pass === 0 ? p4 * p6 * p8 : p2 * p6 * p8;
          if (firstGuard || secondGuard) continue;
          removals.push(index);
        }
      }
      if (removals.length) {
        changed = true;
        for (const index of removals) mask[index] = 0;
      }
    }
  }
  return mask;
}

function createGrowthMap(src:string) {
  const cached = growthMapCache.get(src);
  if (cached) return cached;

  const pending = new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      try {
        const sourceCanvas = document.createElement('canvas');
        sourceCanvas.width = ANALYSIS_SIZE;
        sourceCanvas.height = ANALYSIS_SIZE;
        const sourceContext = sourceCanvas.getContext('2d', {willReadFrequently:true});
        if (!sourceContext) throw new Error('Canvas is unavailable');
        sourceContext.clearRect(0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
        sourceContext.drawImage(image, 0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
        const source = sourceContext.getImageData(0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
        const pixelCount = ANALYSIS_SIZE * ANALYSIS_SIZE;
        const alpha = new Uint8Array(pixelCount);
        for (let index = 0; index < pixelCount; index += 1) alpha[index] = source.data[index * 4 + 3];

        const structuralMask = new Uint8Array(pixelCount);
        for (let index = 0; index < pixelCount; index += 1) structuralMask[index] = alpha[index] >= 32 ? 1 : 0;
        const skeleton = thinMask(structuralMask);
        const center = (ANALYSIS_SIZE >> 1) * ANALYSIS_SIZE + (ANALYSIS_SIZE >> 1);
        let seed = center;
        if (!skeleton[seed]) {
          let nearestDistance = Number.POSITIVE_INFINITY;
          for (let index = 0; index < pixelCount; index += 1) {
            if (!skeleton[index]) continue;
            const x = index % ANALYSIS_SIZE;
            const y = Math.floor(index / ANALYSIS_SIZE);
            const dx = x - ANALYSIS_SIZE / 2;
            const dy = y - ANALYSIS_SIZE / 2;
            const distance = dx * dx + dy * dy;
            if (distance < nearestDistance) {
              nearestDistance = distance;
              seed = index;
            }
          }
        }

        const distances = new Float64Array(pixelCount);
        distances.fill(Number.POSITIVE_INFINITY);
        distances[seed] = 0;
        const heap = new MinHeap();
        heap.push({index:seed, distance:0});
        const neighbours = [
          [-1, -1, Math.SQRT2], [0, -1, 1], [1, -1, Math.SQRT2],
          [-1, 0, 1],                         [1, 0, 1],
          [-1, 1, Math.SQRT2],  [0, 1, 1],  [1, 1, Math.SQRT2],
        ] as const;

        while (heap.length) {
          const current = heap.pop();
          if (!current || current.distance !== distances[current.index]) continue;
          const x = current.index % ANALYSIS_SIZE;
          const y = Math.floor(current.index / ANALYSIS_SIZE);
          for (const [dx, dy, step] of neighbours) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= ANALYSIS_SIZE || ny >= ANALYSIS_SIZE) continue;
            const next = ny * ANALYSIS_SIZE + nx;
            if (!skeleton[next]) continue;
            const angle = Math.atan2(ny - ANALYSIS_SIZE / 2, nx - ANALYSIS_SIZE / 2);
            const axisDeviation = Math.sin(3 * (angle + Math.PI / 2)) ** 2;
            const distance = current.distance + step * (1 + axisDeviation * 3.2);
            if (distance >= distances[next]) continue;
            distances[next] = distance;
            heap.push({index:next, distance});
          }
        }

        let maxDistance = 1;
        for (let index = 0; index < pixelCount; index += 1) {
          if (skeleton[index] && Number.isFinite(distances[index])) maxDistance = Math.max(maxDistance, distances[index]);
        }

        const sourceIndex = new Int32Array(pixelCount);
        sourceIndex.fill(-1);
        const sourceSteps = new Uint16Array(pixelCount);
        const queue = new Int32Array(pixelCount);
        let queueStart = 0;
        let queueEnd = 0;
        for (let index = 0; index < pixelCount; index += 1) {
          if (!skeleton[index] || !Number.isFinite(distances[index])) continue;
          sourceIndex[index] = index;
          queue[queueEnd++] = index;
        }
        const propagationNeighbours = [
          [-1,-1], [0,-1], [1,-1], [-1,0], [1,0], [-1,1], [0,1], [1,1],
        ] as const;
        while (queueStart < queueEnd) {
          const current = queue[queueStart++];
          const x = current % ANALYSIS_SIZE;
          const y = Math.floor(current / ANALYSIS_SIZE);
          for (const [dx, dy] of propagationNeighbours) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= ANALYSIS_SIZE || ny >= ANALYSIS_SIZE) continue;
            const next = ny * ANALYSIS_SIZE + nx;
            if (sourceIndex[next] !== -1) continue;
            sourceIndex[next] = sourceIndex[current];
            sourceSteps[next] = sourceSteps[current] + 1;
            queue[queueEnd++] = next;
          }
        }

        const mapCanvas = document.createElement('canvas');
        mapCanvas.width = ANALYSIS_SIZE;
        mapCanvas.height = ANALYSIS_SIZE;
        const mapContext = mapCanvas.getContext('2d');
        if (!mapContext) throw new Error('Canvas is unavailable');
        const map = mapContext.createImageData(ANALYSIS_SIZE, ANALYSIS_SIZE);
        for (let index = 0; index < pixelCount; index += 1) {
          let arrival = 1;
          if (alpha[index] > 0 && sourceIndex[index] !== -1) {
            const source = sourceIndex[index];
            const sourceArrival = distances[source] / maxDistance;
            const spreadDelay = Math.min(0.14, sourceSteps[index] / 72);
            arrival = Math.min(1, sourceArrival * 0.86 + spreadDelay);
          }
          const offset = index * 4;
          map.data[offset] = 255;
          map.data[offset + 1] = 255;
          map.data[offset + 2] = 255;
          map.data[offset + 3] = Math.round(arrival * 255);
        }
        mapContext.putImageData(map, 0, 0);
        resolve(mapCanvas.toDataURL('image/png'));
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error(`Unable to load snowflake image: ${src}`));
    image.src = src;
  });

  growthMapCache.set(src, pending);
  pending.catch(() => growthMapCache.delete(src));
  return pending;
}

export default function GrowingImageSnowflake({src, alt, playKey}: {src:string; alt:string; playKey:number}) {
  const safeId = src.replace(/[^a-z0-9]/gi, '-');
  const maskId = `sf-growth-mask-${safeId}`;
  const legacyMaskId = `sf-legacy-coverage-${safeId}`;
  const enhancedMaskId = `sf-enhanced-growth-${safeId}`;
  const thresholdId = `sf-growth-threshold-${safeId}`;
  const thresholdRef = useRef<SVGFEFuncAElement | null>(null);
  // The six lossless masks were captured from createGrowthMap on the original images.
  const preset = (maps as Record<string,string>)[src];
  const preview = (previews as Record<string,string>)[src];
  const [growthMap, setGrowthMap] = useState<string | null>(preset ?? null);
  const [display, setDisplay] = useState(() => cachedFlake(src) || preview || src);
  const [maskFailed, setMaskFailed] = useState(false);
  const [finished, setFinished] = useState<number|null>(null);

  useEffect(() => {
    let live = true;
    const load = () => { void prepareFlake(src,'high').then(url => {
      if (live && url) setDisplay(url);
    }); };
    // On return to the gallery the home panel is still mounted but offscreen.
    const button = thresholdRef.current?.closest('button');
    if (button && (location.hash === '#observations' || location.search.includes('chapter=observations')) && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load();}
      },{threshold:0.5});
      observer.observe(button);
      return () => {live=false;observer.disconnect();};
    }
    load();
    return () => {live=false;};
  },[src]);

  useEffect(() => {
    if (preset) return;
    let live = true;
    setGrowthMap(null);
    setMaskFailed(false);
    createGrowthMap(src).then(map => {
      if (live) setGrowthMap(map);
    }).catch(() => {
      if (live) setMaskFailed(true);
    });
    return () => { live = false; };
  }, [src,preset]);

  useEffect(() => {
    const threshold = thresholdRef.current;
    if (!threshold || !growthMap) return;
    threshold.setAttribute('tableValues', ALL_HIDDEN);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      threshold.setAttribute('tableValues', ALL_VISIBLE);
      setFinished(playKey);
      return;
    }

    let animationFrame = 0;
    let startTime:number | null = null;
    const update = (time:number) => {
      if (startTime === null) startTime = time;
      const elapsed = Math.min(1, (time - startTime) / GROWTH_DURATION_MS);
      threshold.setAttribute('tableValues', maskTable(smoothStep(elapsed)));
      if (elapsed < 1) animationFrame = window.requestAnimationFrame(update);
      else {
        threshold.setAttribute('tableValues', ALL_VISIBLE);
        setFinished(playKey);
      }
    };
    animationFrame = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [growthMap, playKey]);

  return <svg className="sf-growing-image" viewBox="-500 -500 1000 1000" role="img" aria-label={alt}>
    <defs>
      <mask id={legacyMaskId} maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000">
        <rect x="-500" y="-500" width="1000" height="1000" fill="black" />
        <path d="M0-20 17-10 17 10 0 20-17 10-17-10Z" fill="white" />
        {Array.from({length:6}, (_, branch) => <g key={branch} transform={`rotate(${branch * 60})`}>
          <path d="M-20 0 C-42-105-70-252 0-448 C70-252 42-105 20 0Z" fill="white" />
          {[72,132,196,262,326].map((distance, i) => <g key={distance}>
            {[-1,1].map(side => <path
              key={side}
              d={`M0 ${-distance} C${side * (18 + i * 3)} ${-distance - 10} ${side * (46 + i * 10)} ${-distance - (35 + i * 5)} ${side * (68 + i * 12)} ${-distance - (65 + i * 8)}`}
              fill="none"
              stroke="white"
              strokeLinecap="butt"
              strokeLinejoin="miter"
              strokeWidth={[44,40,35,30,24][i]}
            />)}
          </g>)}
        </g>)}
      </mask>
      {!maskFailed && <>
        <filter id={thresholdId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncA ref={thresholdRef} type="discrete" tableValues={ALL_HIDDEN} />
          </feComponentTransfer>
        </filter>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000" style={{maskType:'alpha'}}>
          {growthMap && <image href={growthMap} x="-500" y="-500" width="1000" height="1000" preserveAspectRatio="none" filter={`url(#${thresholdId})`} />}
        </mask>
        <mask id={enhancedMaskId} maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000" style={{maskType:'alpha'}}>
          {growthMap && <g mask={`url(#${legacyMaskId})`}>
            <image href={growthMap} x="-500" y="-500" width="1000" height="1000" preserveAspectRatio="none" filter={`url(#${thresholdId})`} />
          </g>}
        </mask>
      </>}
    </defs>
    <image href={display} onError={()=>setDisplay(preview || src)} x="-500" y="-500" width="1000" height="1000" preserveAspectRatio="xMidYMid meet" mask={maskFailed || finished === playKey ? undefined : `url(#${maskId})`} />
    <image href={display} x="-500" y="-500" width="1000" height="1000" preserveAspectRatio="xMidYMid meet" mask={`url(#${maskFailed || finished === playKey ? legacyMaskId : enhancedMaskId})`} />
  </svg>;
}
