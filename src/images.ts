// Keep the originals as fallbacks for browsers that cannot decode AVIF.
export function optimized(src:string) {
  return '/fast' + src.replace(/\.(jpg|webp)$/, '.avif');
}

const ready = new Map<string,string>();
const pending = new Map<string,Promise<string>>();
export function cachedFlake(src:string) { return ready.get(src); }

export function prepareFlake(src:string, priority:'high'|'low') {
  const existing = pending.get(src);
  if (existing) return existing;
  const request = new Promise<string>(resolve => {
    const img = new Image();
    img.fetchPriority = priority;
    img.decoding = 'async';
    const fallback = () => {
      if (img.getAttribute('src') !== src) img.src = src;
      else { pending.delete(src); resolve(''); }
    };
    img.onerror = fallback;
    img.onload = async () => {
      try { await img.decode?.(); }
      catch { fallback(); return; }
      ready.set(src,img.src);
      resolve(img.src);
    };
    img.src = optimized(src);
  });
  pending.set(src,request);
  return request;
}
