import { useEffect, useRef, useState } from "react";

const btnCls =
  "p-0 text-dim hover:text-hi aria-expanded:text-hi after:ml-2 after:inline-block after:border-4 after:border-transparent after:border-t-[5px] after:border-t-current after:align-[-2px] after:content-['']";
const itemCls =
  "block w-full whitespace-nowrap px-3.5 py-1.5 text-left text-[13px] text-ink hover:bg-hi/10 hover:text-hi";

// A top-bar drop-down. items: { label, href } for links, or { label, run(menuButton), checked? } for actions.
export default function Menu({ label, items }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !rootRef.current.contains(e.target) && setOpen(false);
    // Capture phase, so Escape closes the menu without also closing a window.
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      btnRef.current.focus();
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button ref={btnRef} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={btnCls}>
        {label}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-2 rounded-lg border border-hi bg-night2 py-1 shadow-win">
          {items.map((it) =>
            it.href ? (
              <a
                key={it.label}
                href={it.href}
                className={itemCls}
                onClick={() => setOpen(false)}
                {...(it.download ? { download: true } : { target: "_blank", rel: "noreferrer" })}
              >
                {it.label}
              </a>
            ) : (
              <button
                key={it.label}
                type="button"
                className={itemCls}
                aria-pressed={it.checked}
                onClick={() => {
                  setOpen(false);
                  it.run(btnRef.current);
                }}
              >
                {it.label}
                {it.checked ? " ✓" : ""}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
