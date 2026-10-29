import { useRef, useState } from 'react';
import {
  TYPES, addDevice, connect, disconnect, exampleNet, getDev, newNet, ping, removeDevice, routeTable, sanitize,
  validIp, validMask,
} from '../lib/builder';
import { Pre, SmallButton, TabButton, inputCls } from '../components/ui';

const W = 700, H = 380; // canvas coordinates (the SVG scales to fit the window)

const field = (ok) => inputCls + (ok ? '' : ' !border-warn');

// Little device glyphs, drawn around (0,0).
const Glyph = ({ type }) =>
  type === 'pc' ? (
    <>
      <rect x="-17" y="-14" width="34" height="23" rx="2" />
      <path d="M-8 15h16M0 9v6" />
    </>
  ) : type === 'sw' ? (
    <>
      <rect x="-20" y="-10" width="40" height="20" rx="2" />
      <path d="M-12 -2h24M-12 4h24M-6 -6l-4 4 4 4M6 0l4 4-4 4" strokeWidth="1.2" />
    </>
  ) : (
    <>
      <circle r="17" />
      <path d="M-9 -4h18M5 -9l5 5-5 5M9 5H-9M-5 0l-5 5 5 5" strokeWidth="1.2" />
    </>
  );

export default function NetworkBuilder({ net, setNet }) {
  const [sel, setSel] = useState(null);
  const [mode, setMode] = useState('move'); // 'move' | 'cable'
  const [from, setFrom] = useState(null); // first device clicked in cable mode
  const [msg, setMsg] = useState('Add devices, then use Cable to connect them.');
  const [target, setTarget] = useState('');
  const [out, setOut] = useState(null);
  const svg = useRef(null);
  const drag = useRef(null);
  const fileIn = useRef(null);
  const netRef = useRef(net); // latest net, for handlers registered on window
  netRef.current = net;
  const [ghost, setGhost] = useState(null); // device being dragged out of the palette

  const update = (fn) =>
    setNet((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  const d = sel ? getDev(net, sel) : null;
  const clearOut = () => setOut(null);

  // ---- toolbar ----
  // Handlers that need a result back work on a copy of the current net (an updater function may run later).
  // Without x/y the device goes to the next free spot on a grid.
  const add = (type, x, y) => {
    const next = structuredClone(netRef.current);
    const count = next.devices.length;
    const nd = addDevice(
      next,
      type,
      Math.min(Math.max(x ?? 100 + (count % 5) * 125, 30), W - 30),
      Math.min(Math.max(y ?? 90 + (Math.floor(count / 5) % 3) * 110, 30), H - 30)
    );
    setNet(next);
    setSel(nd.id);
    clearOut();
  };

  // Palette buttons: drag one onto the canvas to drop it there, or just tap it to add one automatically.
  const startPalette = (e, type) => {
    if (e.button > 0) return;
    const sx = e.clientX, sy = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      moved = true;
      setGhost({ type, x: ev.clientX, y: ev.clientY });
    };
    const done = (ev, drop) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      setGhost(null);
      if (!drop) return;
      if (!moved) return add(type);
      const r = svg.current.getBoundingClientRect();
      if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
        const p = toSvg(ev);
        add(type, p.x, p.y);
        setMsg('Dropped a ' + TYPES[type].label + '. Use Cable to connect it.');
      }
    };
    const up = (ev) => done(ev, true);
    const cancel = (ev) => done(ev, false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  };
  const remove = () => {
    if (!d) return;
    update((n) => removeDevice(n, d.id));
    setSel(null);
    setFrom(null);
    clearOut();
  };
  const clearAll = () => {
    if (net.devices.length && !window.confirm('Remove every device and cable?')) return;
    setNet(newNet());
    setSel(null);
    setFrom(null);
    clearOut();
    setMsg('Canvas cleared.');
  };
  const loadExample = () => {
    setNet(exampleNet());
    setSel(null);
    setFrom(null);
    clearOut();
    setMsg('Example loaded: 2 LANs joined by R1. Select PC1, then ping 192.168.20.11.');
  };
  const save = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(net, null, 2)], { type: 'application/json' }));
    a.download = 'network-lab.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const load = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const ok = sanitize(JSON.parse(await file.text()));
      if (!ok) throw new Error();
      setNet(ok);
      setSel(null);
      setFrom(null);
      clearOut();
      setMsg('Loaded ' + file.name + '.');
    } catch {
      setMsg("That file isn't a saved network lab.");
    }
  };

  // ---- canvas ----
  const toSvg = (e) => {
    const pt = svg.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.current.getScreenCTM().inverse());
  };

  const onDown = (e, dev) => {
    e.stopPropagation();
    if (mode === 'cable') {
      if (!from) {
        setFrom(dev.id);
        setSel(dev.id);
        setMsg('Now click the device to connect ' + dev.name + ' to.');
      } else {
        const next = structuredClone(net);
        const result = connect(next, from, dev.id);
        if (result.ok) setNet(next);
        setMsg(result.msg);
        setFrom(null);
        setSel(dev.id);
        clearOut();
      }
      return;
    }
    setSel(dev.id);
    clearOut();
    const p = toSvg(e);
    drag.current = { id: dev.id, dx: p.x - dev.x, dy: p.y - dev.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const p = toSvg(e);
    const { id, dx, dy } = drag.current;
    update((n) => {
      const dv = getDev(n, id);
      dv.x = Math.min(Math.max(p.x - dx, 30), W - 30);
      dv.y = Math.min(Math.max(p.y - dy, 30), H - 30);
    });
  };
  const onUp = () => { drag.current = null; };

  // ---- selected device ----
  const setCfg = (fn) => update((n) => fn(getDev(n, sel).cfg));
  const rename = (v) => update((n) => { getDev(n, sel).name = v.slice(0, 16); });
  const doPing = () => setOut(ping(net, d.id, target.trim()).lines.join('\n'));

  const portLabel = (l, end) => {
    const a = getDev(net, l.a[0]), b = getDev(net, l.b[0]);
    const [me, other, port] = end === 0 ? [a, b, l.a[1]] : [b, a, l.b[1]];
    return { x: me.x + (other.x - me.x) * 0.32, y: me.y + (other.y - me.y) * 0.32 - 4, port };
  };

  return (
    <>
      <p className="text-dim">
        Build a network: drag a PC, Switch or Router onto the canvas, cable them, give them IP addresses, then ping to test. Drag devices on the canvas to move them.
      </p>

      <div className="mb-2 flex flex-wrap items-center gap-2">
        {Object.entries(TYPES).map(([k, t]) => (
          <SmallButton
            key={k}
            onPointerDown={(e) => startPalette(e, k)}
            onClick={(e) => e.detail === 0 && add(k)} // keyboard (Enter/Space); mouse and touch go through the pointer handlers
            style={{ touchAction: 'none', cursor: 'grab' }}
            title={'Drag onto the canvas, or tap to add a ' + t.label}
          >
            + {t.label}
          </SmallButton>
        ))}
        <TabButton active={mode === 'cable'} onClick={() => { setMode(mode === 'cable' ? 'move' : 'cable'); setFrom(null); }}>
          Cable
        </TabButton>
        <SmallButton onClick={remove} disabled={!d}>Delete</SmallButton>
        <span className="mx-1 hidden h-4 border-l border-line sm:block" />
        <SmallButton onClick={loadExample}>Example</SmallButton>
        <SmallButton onClick={save}>Save</SmallButton>
        <SmallButton onClick={() => fileIn.current.click()}>Load</SmallButton>
        <SmallButton onClick={clearAll}>Clear</SmallButton>
        <input ref={fileIn} type="file" accept="application/json,.json" onChange={load} className="hidden" tabIndex={-1} aria-hidden="true" />
      </div>

      <div className="mb-2 overflow-x-auto rounded-md border border-line">
      <svg
        ref={svg}
        viewBox={'0 0 ' + W + ' ' + H}
        role="img"
        aria-label="Network canvas"
        onPointerDown={() => { setSel(null); setFrom(null); }}
        className="block w-full min-w-[600px] bg-well"
        style={{ aspectRatio: W + '/' + H, maxHeight: '44dvh', touchAction: 'pan-x pan-y' }}
      >
        <defs>
          <pattern id="grid" width="35" height="35" patternUnits="userSpaceOnUse">
            <path d="M35 0H0V35" fill="none" stroke="#12263a" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />
        {net.devices.length === 0 && (
          <text x={W / 2} y={H / 2} textAnchor="middle" fill="#6a8794" fontSize="16">
            Empty. Add a device above, or load the Example.
          </text>
        )}

        {net.links.map((l, i) => {
          const a = getDev(net, l.a[0]), b = getDev(net, l.b[0]);
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#4f7f92" strokeWidth="2" />
              {[0, 1].map((end) => {
                const p = portLabel(l, end);
                return <text key={end} x={p.x} y={p.y} textAnchor="middle" fill="#6a8794" fontSize="9">{p.port}</text>;
              })}
            </g>
          );
        })}

        {net.devices.map((dv) => (
          <g
            key={dv.id}
            transform={'translate(' + dv.x + ',' + dv.y + ')'}
            onPointerDown={(e) => onDown(e, dv)}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            style={{ cursor: mode === 'cable' ? 'crosshair' : 'grab', touchAction: 'none' }}
          >
            <circle r="30" fill={dv.id === sel ? 'rgba(127,196,214,.15)' : 'transparent'} stroke={dv.id === from ? '#f0a23c' : dv.id === sel ? '#7fc4d6' : 'transparent'} strokeDasharray="4 3" />
            <g fill="#0d1b2b" stroke="#7fc4d6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <Glyph type={dv.type} />
            </g>
            <text y="34" textAnchor="middle" fill="#b9d3dd" fontSize="12">{dv.name}</text>
          </g>
        ))}
      </svg>
      </div>

      <p className="mb-3 min-h-[1.25rem] text-xs text-dim" role="status">
        {mode === 'cable' && !from ? 'Cable mode: click the first device. ' : ''}
        {msg}
      </p>

      {d && (
        <section aria-label={d.name + ' settings'} className="rounded-md border border-line bg-panel p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-xs text-dim">{TYPES[d.type].label}</span>
            <input aria-label="Device name" className={inputCls + ' !w-40'} value={d.name} onChange={(e) => rename(e.target.value)} />
          </div>

          {d.type === 'pc' && (
            <div className="grid gap-2 sm:grid-cols-3">
              {[['ip', 'IP address', validIp], ['mask', 'Subnet mask', validMask], ['gw', 'Default gateway', validIp]].map(([k, label, ok]) => (
                <label key={k} className="text-xs text-dim">
                  {label}
                  <input
                    className={field(!d.cfg[k] || ok(d.cfg[k])) + ' mt-1'}
                    value={d.cfg[k]}
                    placeholder={k === 'mask' ? '255.255.255.0' : '192.168.1.' + (k === 'ip' ? '10' : '1')}
                    onChange={(e) => { setCfg((c) => { c[k] = e.target.value; }); clearOut(); }}
                    inputMode="decimal"
                    autoComplete="off"
                  />
                </label>
              ))}
            </div>
          )}

          {d.type === 'router' && (
            <>
              <p className="mb-1 text-xs text-dim">Interfaces (a cabled interface comes up once it has an IP):</p>
              {TYPES.router.ports.map((port) => {
                const c = d.cfg.ifs[port] || { ip: '', mask: '255.255.255.0' };
                const used = net.links.some((l) => (l.a[0] === d.id && l.a[1] === port) || (l.b[0] === d.id && l.b[1] === port));
                const set = (k, v) => { setCfg((cfg) => { cfg.ifs[port] = { ...c, [k]: v }; }); clearOut(); };
                return (
                  <div key={port} className="mb-2 grid grid-cols-2 items-center gap-2 sm:mb-1.5 sm:grid-cols-[64px_1fr_1fr]">
                    <span className={'col-span-2 text-xs sm:col-span-1 ' + (used ? 'text-ok' : 'text-dim')} title={used ? 'cabled' : 'no cable'}>{port}</span>
                    <input aria-label={port + ' IP address'} className={field(!c.ip || validIp(c.ip))} value={c.ip} placeholder="IP address" onChange={(e) => set('ip', e.target.value)} inputMode="decimal" autoComplete="off" />
                    <input aria-label={port + ' subnet mask'} className={field(validMask(c.mask))} value={c.mask} placeholder="mask" onChange={(e) => set('mask', e.target.value)} inputMode="decimal" autoComplete="off" />
                  </div>
                );
              })}

              <p className="mb-1 mt-3 text-xs text-dim">Static routes (network, mask, next hop):</p>
              {d.cfg.routes.map((rt, i) => (
                <div key={i} className="mb-2 grid grid-cols-2 items-center gap-2 sm:mb-1.5 sm:grid-cols-[1fr_1fr_1fr_auto]">
                  {[['net', validIp], ['mask', validMask], ['via', validIp]].map(([k, ok]) => (
                    <input key={k} aria-label={'route ' + (i + 1) + ' ' + k} className={field(!rt[k] || ok(rt[k]))} value={rt[k]} placeholder={k === 'net' ? '10.3.3.0' : k === 'mask' ? '255.255.255.0' : '10.0.0.2'}
                      onChange={(e) => { setCfg((c) => { c.routes[i][k] = e.target.value; }); clearOut(); }} inputMode="decimal" autoComplete="off" />
                  ))}
                  <SmallButton aria-label={'Remove route ' + (i + 1)} onClick={() => { setCfg((c) => c.routes.splice(i, 1)); clearOut(); }}>×</SmallButton>
                </div>
              ))}
              <SmallButton onClick={() => setCfg((c) => c.routes.push({ net: '', mask: '255.255.255.0', via: '' }))}>+ Add route</SmallButton>

              {routeTable(d).length > 0 && (
                <Pre className="mt-3 rounded-md border border-line bg-well p-2 text-xs text-dim">
                  {routeTable(d).map(([c, n, v]) => c + '  ' + n + '  ' + v).join('\n')}
                </Pre>
              )}
            </>
          )}

          {d.type === 'sw' && (
            <p className="mb-0 text-xs text-dim">
              A switch joins everything plugged into it into one network (layer 2). It needs no settings here. Connected: {net.links.filter((l) => l.a[0] === d.id || l.b[0] === d.id).length} of {TYPES.sw.ports.length} ports.
            </p>
          )}

          {d.type === 'pc' && (
            <div className="mt-3">
              <div className="flex gap-2">
                <input aria-label="Ping target IP" className={inputCls} value={target} placeholder="ping 192.168.20.11" onChange={(e) => setTarget(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && doPing()} inputMode="decimal" autoComplete="off" />
                <SmallButton onClick={doPing} className="shrink-0">Ping</SmallButton>
              </div>
              {out && <Pre className="mt-2 rounded-md border border-line bg-well p-2 text-xs" aria-live="polite">{out}</Pre>}
            </div>
          )}

          {net.links.some((l) => l.a[0] === d.id || l.b[0] === d.id) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {net.links.map((l, i) =>
                l.a[0] === d.id || l.b[0] === d.id ? (
                  <SmallButton key={i} onClick={() => { update((n) => disconnect(n, i)); clearOut(); }}>
                    Unplug {l.a[0] === d.id ? l.a[1] : l.b[1]} to {getDev(net, l.a[0] === d.id ? l.b[0] : l.a[0]).name}
                  </SmallButton>
                ) : null
              )}
            </div>
          )}
        </section>
      )}
      {ghost && (
        <svg
          aria-hidden="true"
          viewBox="-26 -26 52 52"
          className="pointer-events-none fixed z-[55] h-[52px] w-[52px] opacity-80"
          style={{ left: ghost.x - 26, top: ghost.y - 26 }}
        >
          <g fill="#0d1b2b" stroke="#7fc4d6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <Glyph type={ghost.type} />
          </g>
        </svg>
      )}
    </>
  );
}
