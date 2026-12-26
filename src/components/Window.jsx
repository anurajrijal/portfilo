import { useEffect, useLayoutEffect, useRef } from 'react';

const CASCADE = 28; // px each newly opened window is offset from the previous one

// A draggable, non-modal window. Drag it by the title bar; click anywhere on it to bring it to the front.
export default function Window({ win, title, heading, width, onFocus, onMove, onMinimize, onClose, children }) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const closeRef = useRef(null);
  const drag = useRef(null);
  const titleId = 'wt-' + win.id;

  // First paint: centre the window (plus a cascade offset) once we know how wide it is.
  useLayoutEffect(() => {
    if (win.x != null) return;
    const w = rootRef.current.offsetWidth;
    const x = Math.max(8, (window.innerWidth - w) / 2 + win.n * CASCADE - CASCADE);
    const y = Math.max(8, 70 + win.n * CASCADE);
    onMove(win.id, Math.min(x, Math.max(8, window.innerWidth - w - 8)), y);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Focus the first input in the window, otherwise the close button.
  useEffect(() => {
    const input = bodyRef.current.querySelector('input:not([type=file])');
    (input || closeRef.current).focus();
  }, []);

  const clamp = (x, y) => {
    const w = rootRef.current.offsetWidth;
    return [
      Math.min(Math.max(x, 80 - w), window.innerWidth - 80), // keep part of the title bar reachable
      Math.min(Math.max(y, 0), window.innerHeight - 60),
    ];
  };

  const onDown = (e) => {
    if (e.target.closest('button')) return;
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDrag = (e) => {
    if (!drag.current) return;
    const [x, y] = clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy);
    onMove(win.id, x, y);
  };
  const onUp = () => { drag.current = null; };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-labelledby={titleId}
      onPointerDownCapture={() => onFocus(win.id)}
      style={{
        width: width || 'min(620px,94vw)',
        left: win.x ?? 0,
        top: win.y ?? 0,
        zIndex: 10 + win.z,
        visibility: win.x == null ? 'hidden' : 'visible',
        display: win.min ? 'none' : undefined,
        // stop above the dock, wherever the window has been dragged to
        maxHeight: 'max(200px, calc(100dvh - ' + (win.y ?? 0) + 'px - 140px))',
      }}
      className="fixed overflow-auto rounded-[10px] border border-hi bg-night2 shadow-win"
    >
      <div
        onPointerDown={onDown}
        onPointerMove={onDrag}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="sticky top-0 z-[2] flex cursor-move touch-none select-none items-center justify-between border-b border-line bg-night2 px-3.5 py-2.5"
      >
        <span id={titleId}>{title}</span>
        <span className="flex items-center gap-3">
        <button
          type="button"
          aria-label={'Minimize ' + title}
          onClick={() => onMinimize(win.id)}
          className="text-[18px] leading-none text-ink"
        >
          —
        </button>
        <button
          ref={closeRef}
          type="button"
          aria-label={'Close ' + title}
          onClick={() => onClose(win.id)}
          className="text-[22px] leading-none text-ink"
        >
          ×
        </button>
        </span>
      </div>
      <div ref={bodyRef} className="px-[18px] pb-5 pt-4 [&_a]:text-hi [&_p]:mb-3 [&_p]:max-w-[62ch]">
        <h2 className="mb-2 text-xl text-hi">{heading}</h2>
        {children}
      </div>
    </div>
  );
}
