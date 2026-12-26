import { useEffect, useState } from 'react';

const LINES = ['Saving configuration', 'Closing windows', 'Stopping OSPF process 1', 'Shutting down interfaces'];
const STEP = 350; // ms between lines

// Shown after "Log Out": a short shutdown, then a power button that starts the site again.
export default function Shutdown() {
  const [shown, setShown] = useState(0);
  const done = shown > LINES.length;

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setShown((n) => n + 1), STEP);
    return () => clearTimeout(id);
  }, [shown, done]);

  const powerOn = () => {
    try { sessionStorage.removeItem('booted'); } catch { /* storage blocked */ }
    window.location.reload();
  };

  return (
    <div role="status" className="fixed inset-0 z-[60] grid place-items-center bg-[#02050a] px-6 text-sm text-ink">
      {done ? (
        <div className="text-center">
          <p className="mb-4">It is now safe to close this tab.</p>
          <button autoFocus type="button" onClick={powerOn} className="rounded-md border border-hi bg-panel px-4 py-2 text-hi">
            ⏻ Power on
          </button>
        </div>
      ) : (
        <div className="w-full max-w-md">
          {LINES.slice(0, shown).map((line) => (
            <div key={line} className="flex justify-between gap-4 py-0.5">
              <span>{line}</span>
              <span className="text-ok">[ OK ]</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
