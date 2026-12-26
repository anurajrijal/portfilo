import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Right-click menu for the empty desktop. items: { label, run, checked? }
export default function ContextMenu({ items }) {
  const [at, setAt] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const onContext = (e) => {
      // Keep the browser's own menu on links, text boxes and inside windows.
      if (e.target.closest('[role=dialog],a,input,textarea')) return;
      e.preventDefault();
      setAt({ x: e.clientX, y: e.clientY });
    };
    const onDown = (e) => !ref.current?.contains(e.target) && setAt(null);
    const onKey = (e) => {
      if (e.key !== 'Escape' || !ref.current) return;
      e.stopPropagation();
      setAt(null);
    };
    document.addEventListener('contextmenu', onContext);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('contextmenu', onContext);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey, true);
    };
  }, []);

  // Keep the menu on screen.
  useLayoutEffect(() => {
    if (!at) return;
    const el = ref.current;
    el.style.left = Math.max(4, Math.min(at.x, window.innerWidth - el.offsetWidth - 4)) + 'px';
    el.style.top = Math.max(4, Math.min(at.y, window.innerHeight - el.offsetHeight - 4)) + 'px';
  }, [at]);

  if (!at) return null;
  return (
    <div ref={ref} className="fixed z-40 rounded-lg border border-hi bg-night2 py-1 shadow-win">
      {items.map((it) => (
        <button
          key={it.label}
          type="button"
          className="block w-full whitespace-nowrap px-3.5 py-1.5 text-left text-[13px] text-ink hover:bg-hi/10 hover:text-hi"
          onClick={() => {
            setAt(null);
            it.run();
          }}
        >
          {it.label}
          {it.checked ? ' ✓' : ''}
        </button>
      ))}
    </div>
  );
}
