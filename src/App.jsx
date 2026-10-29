import { useCallback, useEffect, useRef, useState } from 'react';
import TopBar from './components/TopBar';
import ProfileCard from './components/ProfileCard';
import Desktop from './components/Desktop';
import Dock from './components/Dock';
import Window from './components/Window';
import Boot from './components/Boot';
import NetworkMap from './apps/NetworkMap';
import IosTerminal from './apps/IosTerminal';
import SubnetCalc from './apps/SubnetCalc';
import NetworkSim from './apps/NetworkSim';
import Weather from './apps/Weather';
import Loadout from './apps/Loadout';
import CiscoInfo from './apps/CiscoInfo';
import Projects from './apps/Projects';
import AppDownload from './apps/AppDownload';
import NetworkBuilder from './apps/NetworkBuilder';
import { FILES, FILE_BY_ID } from './content';
import { WX_DEFAULT } from './data';
import { createSim, labsDone, runCommand } from './lib/simulator';
import { newNet, sanitize } from './lib/builder';
import { setSound, tick, zzt } from './lib/audio';

export default function App() {
  // Open windows: { id, x, y, z, n }. x/y are filled in by <Window> on first paint; z is the stacking rank.
  const [wins, setWins] = useState([]);
  const openers = useRef({}); // id -> element to re-focus when that window closes
  const opened = useRef(0); // counts opens, for the cascade offset

  // State that must survive closing/reopening a window lives here.
  const [sim, setSim] = useState(createSim);
  const [loadout, setLoadout] = useState({ CPU: 0, GPU: 0, RAM: 0, PSU: 0 });
  const [wx, setWx] = useState({ ...WX_DEFAULT, live: false });
  const [soundOn, setSoundOn] = useState(false);
  // The network the visitor builds in network_builder.app; kept in the browser so it survives a reload.
  const [net, setNet] = useState(() => {
    try { return sanitize(JSON.parse(localStorage.getItem('netbuilder'))) || newNet(); } catch { return newNet(); }
  });
  useEffect(() => {
    try { localStorage.setItem('netbuilder', JSON.stringify(net)); } catch { /* storage blocked or full */ }
  }, [net]);
  // Boot screen plays once per browser session.
  const [booting, setBooting] = useState(() => {
    try { return !sessionStorage.getItem('booted'); } catch { return true; }
  });
  const bootDone = useCallback(() => {
    try { sessionStorage.setItem('booted', '1'); } catch { /* storage blocked */ }
    setBooting(false);
  }, []);

  // Bring a window to the front, renumbering ranks so z-indexes stay small (below the CRT overlay).
  const raise = (list, id) => {
    const ranked = [...list].sort((a, b) => a.z - b.z);
    const target = ranked.find((w) => w.id === id);
    if (!target) return list;
    const order = [...ranked.filter((w) => w !== target), target].map((w) => w.id);
    return list.map((w) => ({ ...w, z: order.indexOf(w.id) }));
  };

  const open = useCallback((id, fromEl) => {
    zzt();
    openers.current[id] = fromEl;
    setWins((prev) => {
      if (prev.some((w) => w.id === id)) return raise(prev, id);
      const n = opened.current++ % 6;
      return raise([...prev, { id, x: null, y: null, z: prev.length, n }], id);
    });
  }, []);

  const focusWin = useCallback((id) => setWins((prev) => raise(prev, id)), []);
  const moveWin = useCallback(
    (id, x, y) => setWins((prev) => prev.map((w) => (w.id === id ? { ...w, x, y } : w))),
    []
  );
  const close = useCallback((id) => {
    setWins((prev) => prev.filter((w) => w.id !== id));
    openers.current[id]?.isConnected && openers.current[id].focus();
  }, []);

  // Escape closes the front-most window.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || booting) return;
      setWins((prev) => {
        if (!prev.length) return prev;
        const top = prev.reduce((a, b) => (b.z > a.z ? b : a));
        openers.current[top.id]?.isConnected && openers.current[top.id].focus();
        return prev.filter((w) => w !== top);
      });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [booting]);

  const toggleSound = () => {
    const next = !soundOn;
    setSound(next); // must run inside the click handler (browser audio policy)
    setSoundOn(next);
  };

  const onCommand = useCallback(
    (device, line) =>
      setSim((prev) => {
        const next = structuredClone(prev);
        runCommand(next, device, line);
        return next;
      }),
    []
  );
  const resetSim = useCallback(() => setSim(createSim()), []);
  const selectPart = useCallback((k, i) => setLoadout((s) => ({ ...s, [k]: i })), []);

  // Global UI sounds: click tick on buttons / map nodes, hover tick on icons, dock and map nodes.
  useEffect(() => {
    const onClick = (e) => e.target.closest('button,[data-node]') && e.target.id !== 'snd' && tick(0.08, 1800);
    const onOver = (e) => e.target.closest('[data-hover]') && tick(0.02, 5000);
    document.addEventListener('click', onClick, true);
    document.addEventListener('mouseover', onOver);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('mouseover', onOver);
    };
  }, []);

  const renderBody = (id) => {
    switch (id) {
      case 'projects': return <Projects />;
      case 'ccna': return <AppDownload />;
      case 'builder': return <NetworkBuilder net={net} setNet={setNet} />;
      case 'map': return <NetworkMap />;
      case 'cisco': return <CiscoInfo />;
      case 'sim': return <NetworkSim sim={sim} onCommand={onCommand} onReset={resetSim} />;
      case 'weather': return <Weather wx={wx} setWx={setWx} />;
      case 'load': return <Loadout sel={loadout} onSelect={selectPart} />;
      case 'term': return <IosTerminal />;
      case 'subnet': return <SubnetCalc />;
      default: {
        const View = FILE_BY_ID[id].view;
        return <View onOpen={open} />;
      }
    }
  };

  return (
    <>
      {/* CRT scanlines + vignette, and the slow moving scan bar */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 bg-crt" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 -top-40 z-50 h-40 bg-scanbar motion-safe:animate-scan"
      />

      <TopBar soundOn={soundOn} onToggleSound={toggleSound} />
      <ProfileCard labsDone={labsDone(sim)} onInfo={(el) => open('cisco', el)} />
      <Desktop files={FILES.filter((f) => !f.hide)} onOpen={open} />

      {wins.map((w) => {
        const file = FILE_BY_ID[w.id];
        return (
          <Window
            key={w.id}
            win={w}
            title={file.name + (w.id === 'weather' && !wx.live ? ' (sample data)' : '')}
            heading={file.title}
            width={file.width}
            onFocus={focusWin}
            onMove={moveWin}
            onClose={close}
          >
            {renderBody(w.id)}
          </Window>
        );
      })}

      <Dock onOpen={open} />
      {booting && <Boot onDone={bootDone} />}
    </>
  );
}
