import { useEffect, useRef } from 'react';

const IDLE = 60000; // ms without input before it starts

export default function Screensaver({ active, setActive, autoStart }) {
  const logo = useRef(null);

  useEffect(() => {
    if (active || !autoStart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setActive(true), IDLE);
    };
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll'];
    events.forEach((n) => window.addEventListener(n, reset, true));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((n) => window.removeEventListener(n, reset, true));
    };
  }, [active, autoStart, setActive]);

  useEffect(() => {
    if (!active) return;
    let x = 40, y = 40, dx = 2, dy = 2, frame, from;
    const move = () => {
      const el = logo.current;
      if (x + dx < 0 || x + dx > window.innerWidth - el.offsetWidth) dx = -dx;
      if (y + dy < 0 || y + dy > window.innerHeight - el.offsetHeight) dy = -dy;
      x += dx;
      y += dy;
      el.style.transform = `translate(${x}px, ${y}px)`;
      frame = requestAnimationFrame(move);
    };
    move();
    const onKey = (e) => {
      e.stopPropagation();
      e.preventDefault();
      setActive(false);
    };
    // Ignore tiny mouse jitter.
    const onMove = (e) => {
      from = from || [e.clientX, e.clientY];
      if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 12) setActive(false);
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointermove', onMove);
    };
  }, [active, setActive]);

  if (!active) return null;
  return (
    <div aria-label="Screensaver" onClick={() => setActive(false)} className="fixed inset-0 z-[55] overflow-hidden bg-[#02050a]">
      <div ref={logo} className="inline-block rounded-[22px] bg-hi px-6 py-2 text-xl font-bold tracking-[.3em] text-[#06121b]">
        ANURAJ RIJAL
      </div>
    </div>
  );
}
