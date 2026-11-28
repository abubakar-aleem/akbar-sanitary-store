'use client';
import { useEffect, useRef, useState } from 'react';
import LazyScene from './LazyScene';
import type { ObjectKind } from '@/lib/data';

const KINDS: { k: ObjectKind; label: string; pic: string }[] = [
  { k: 'faucet', label: 'Faucets & mixers', pic: 'hero-faucet' },
  { k: 'valve', label: 'Valves & cocks', pic: 'hero-valve' },
  { k: 'pipe', label: 'PPR-C & PVC pipes', pic: 'hero-pipe' },
  { k: 'tank', label: 'Water tanks', pic: 'hero-tank' },
  { k: 'bowl', label: 'Sanitary ware', pic: 'hero-bowl' },
];

// images = { 'hero-faucet': '/images/site/hero-faucet.jpg', ... } (only the ones that exist).
// A slide with a picture shows the picture; a slide without one shows the 3D stand-in.
export default function HeroScene({ images = {} }: { images?: Record<string, string> }) {
  const [i, setI] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  // The picture moves with the page: as you scroll down it tilts, drifts and settles back; the
  // pointer adds a light tilt on desktop. Values are written straight to CSS variables (no re-render).
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let sp = 0, tsp = 0, mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0;
    const read = () => {
      const r = el.getBoundingClientRect();
      tsp = Math.min(1, Math.max(0, (120 - r.top) / Math.max(1, r.height * 0.9)));
    };
    const onMove = (e: PointerEvent) => {
      tmx = (e.clientX / window.innerWidth - 0.5) * 2;
      tmy = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      read();
      sp += (tsp - sp) * 0.12; mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08;
      el.style.setProperty('--sp', sp.toFixed(4));
      el.style.setProperty('--mx', mx.toFixed(3));
      el.style.setProperty('--my', my.toFixed(3));
    };
    loop();
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, []);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % KINDS.length), 5200);
    return () => clearInterval(t);
  }, []);
  const cur = KINDS[i];
  const src = images[cur.pic];
  return (
    <div className="stage" ref={stage}>
      <div className="stage-fx">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={cur.pic} className="hero-pic" src={src} alt={cur.label} />
      ) : (
        <LazyScene key={cur.k} kind={cur.k} idle scale={1.05} />
      )}
      </div>
      <span className="chip-float a">Authorized dealer</span>
      <span className="chip-float b">Since 1994</span>
      <span className="tag">{cur.label}</span>
      <span className="tag r">{src ? 'Akbar Sanitary Store' : '3D · move your mouse'}</span>
    </div>
  );
}
