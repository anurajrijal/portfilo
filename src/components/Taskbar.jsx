import { FILE_BY_ID } from '../content';

// One button per open window, above the dock.
export default function Taskbar({ wins, onPick }) {
  if (!wins.length) return null;
  const front = wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];
  return (
    <nav
      aria-label="Open windows"
      style={{ bottom: 'calc(86px + env(safe-area-inset-bottom, 0px))' }}
      className="fixed left-1/2 z-30 flex w-max max-w-[96vw] -translate-x-1/2 gap-1.5 overflow-x-auto rounded-lg border border-line bg-[#0a1320ee] p-1.5"
    >
      {wins.map((w) => (
        <button
          key={w.id}
          type="button"
          aria-pressed={w === front}
          onClick={() => onPick(w, w === front)}
          className={
            'whitespace-nowrap rounded-md border px-2.5 py-1 text-xs ' +
            (w === front ? 'border-hi text-hi' : 'border-line text-ink') +
            (w.min ? ' opacity-50' : '')
          }
        >
          {FILE_BY_ID[w.id].name}
        </button>
      ))}
    </nav>
  );
}
