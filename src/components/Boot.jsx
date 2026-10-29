import { useEffect, useState } from 'react';

const LINES = [
  ['ANURAJ-OS BIOS v1.0', null],
  ['Memory test: 16384 MB', 'OK'],
  ['Detecting interfaces: Gi0/0 Gi0/1', 'OK'],
  ['Loading VLAN database', 'OK'],
  ['Starting OSPF process 1', 'OK'],
  ['Mounting desktop', 'OK'],
];
const STEP = 260; // ms between lines
const FADE = 500;

// Short startup sequence. Click or press any key to skip.
export default function Boot({ onDone }) {
  const [shown, setShown] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = [];
    const finish = () => {
      setFading(true);
      timers.push(setTimeout(onDone, reduce ? 0 : FADE));
    };
    if (reduce) {
      finish();
    } else {
      LINES.forEach((_, i) => timers.push(setTimeout(() => setShown(i + 1), (i + 1) * STEP)));
      timers.push(setTimeout(finish, (LINES.length + 2) * STEP));
    }
    const skip = () => {
      timers.forEach(clearTimeout);
      setShown(LINES.length);
      finish();
    };
    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('pointerdown', skip, { once: true });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, [onDone]);

  const pct = Math.round((shown / LINES.length) * 100);

  return (
    <div
      role="status"
      aria-label="Starting up"
      className={
        'fixed inset-0 z-[60] flex flex-col justify-center bg-night px-8 text-sm text-ink transition-opacity ' +
        (fading ? 'opacity-0' : 'opacity-100')
      }
      style={{ transitionDuration: FADE + 'ms' }}
    >
      <div className="mx-auto w-full max-w-xl">
        {LINES.slice(0, shown).map(([text, status]) => (
          <div key={text} className="flex justify-between gap-4 py-0.5">
            <span className={status ? '' : 'font-bold text-hi'}>{text}</span>
            {status && <span className="text-ok">[ {status} ]</span>}
          </div>
        ))}
        <div className="mt-6 h-2 border border-line">
          <div
            className="h-full bg-progress transition-[width] duration-200"
            style={{ width: pct + '%' }}
          />
        </div>
        <div className="mt-2 text-dim">{pct}% &mdash; press any key to skip</div>
      </div>
    </div>
  );
}
