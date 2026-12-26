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
import Notepad from './apps/Notepad';
import Snake from './apps/Snake';
import Gallery from './apps/Gallery';
import Videos from './apps/Videos';
import RecycleBin from './apps/RecycleBin';
import Quiz from './apps/Quiz';
import Flashcards from './apps/Flashcards';
import Shutdown from './components/Shutdown';
import Taskbar from './components/Taskbar';
import ContextMenu from './components/ContextMenu';
import Screensaver from './components/Screensaver';
import { FILES, FILE_BY_ID } from './content';
import { CV_URL, WX_DEFAULT } from './data';
import TEXT, { TITLES_NE } from './i18n';
import { createSim, runCommand } from './lib/simulator';
import { newNet, sanitize } from './lib/builder';
import { setSound, tick, zzt } from './lib/audio';

// A setting remembered in the browser.
function useStored(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, value); } catch { /* storage blocked */ }
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [theme, setTheme] = useStored('theme', 'blue');
  const [lang, setLang] = useStored('lang', 'en');
  const [effects, setEffects] = useStored('effects', 'on');
  const [wall, setWall] = useStored('wall', 'default');
  const [saver, setSaver] = useState(false);
  const [off, setOff] = useState(false);
  const t = TEXT[lang] || TEXT.en;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang;
    document.documentElement.dataset.wall = wall;
  }, [theme, lang, wall]);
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
    const { url } = FILE_BY_ID[id];
    if (url) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    openers.current[id] = fromEl;
    setWins((prev) => {
      if (prev.some((w) => w.id === id)) return raise(prev.map((w) => (w.id === id ? { ...w, min: false } : w)), id);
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

  const minimize = useCallback((id) => setWins((prev) => prev.map((w) => (w.id === id ? { ...w, min: true } : w))), []);
  const pickTask = (w, isFront) => (isFront ? minimize(w.id) : open(w.id, openers.current[w.id]));

  // Escape closes the front-most window.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || booting) return;
      setWins((prev) => {
        const shown = prev.filter((w) => !w.min);
        if (!shown.length) return prev;
        const top = shown.reduce((a, b) => (b.z > a.z ? b : a));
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

  // Commands the IOS terminal understands on top of the router ones. Returns null for anything else.
  const shell = (line, el) => {
    const [cmd, arg = ''] = line.split(/\s+/);
    if (line === 'help')
      return 'Site commands: ls, open <name>, theme blue|green|amber, momo, youtube, snake, close all';
    if (line === 'ls') return FILES.filter((f) => !f.hide || f.parent).map((f) => (f.parent ? FILE_BY_ID[f.parent].name + '/' : '') + f.name).join('\n');
    if (line === 'close all') {
      setWins([]);
      return 'Closed.';
    }
    if (cmd === 'theme') {
      if (!Object.hasOwn(t.theme, arg)) return 'Usage: theme blue|green|amber';
      setTheme(arg);
      return 'Theme set to ' + arg + '.';
    }
    const want = cmd === 'open' ? arg : ['momo', 'youtube', 'snake'].includes(line) ? line : null;
    if (want == null) return null;
    const file = want && FILES.find((f) => f.id === want || f.name === want || f.name.split('.')[0] === want);
    if (!file) return 'No such app. Type ls to see the list.';
    open(file.id, el);
    return 'Opening ' + file.name + '...';
  };

  const renderBody = (id, w) => {
    switch (id) {
      case 'projects': return <Projects />;
      case 'ccna': return <AppDownload />;
      case 'builder': return <NetworkBuilder net={net} setNet={setNet} />;
      case 'map': return <NetworkMap />;
      case 'cisco': return <CiscoInfo />;
      case 'sim': return <NetworkSim sim={sim} onCommand={onCommand} onReset={resetSim} />;
      case 'weather': return <Weather wx={wx} setWx={setWx} />;
      case 'load': return <Loadout sel={loadout} onSelect={selectPart} />;
      case 'term': return <IosTerminal shell={shell} />;
      case 'notepad': return <Notepad />;
      case 'snake': return <Snake hidden={!!w.min} />;
      case 'gallery': return <Gallery />;
      case 'videos': return <Videos />;
      case 'bin': return <RecycleBin />;
      case 'quiz': return <Quiz />;
      case 'cards': return <Flashcards />;
      case 'subnet': return <SubnetCalc />;
      default: {
        const View = FILE_BY_ID[id].view;
        return <View onOpen={open} lang={lang} />;
      }
    }
  };

  const menus = [
    {
      label: t.file,
      items: [
        ...(CV_URL ? [{ label: t.cv, href: CV_URL, download: true }] : []),
        { label: t.projects, run: (el) => open('projects', el) },
        { label: t.contact, run: (el) => open('contact', el) },
        { label: t.closeAll, run: () => setWins([]) },
      ],
    },
    {
      label: t.edit,
      items: [
        ...Object.entries(t.theme).map(([id, label]) => ({ label, checked: theme === id, run: () => setTheme(id) })),
        { label: t.effects, checked: effects === 'on', run: () => setEffects(effects === 'on' ? 'off' : 'on') },
        { label: t.resetNet, run: () => window.confirm(t.resetAsk) && setNet(newNet()) },
      ],
    },
    {
      label: t.language,
      items: [
        { label: 'English', checked: lang === 'en', run: () => setLang('en') },
        { label: 'नेपाली', checked: lang === 'ne', run: () => setLang('ne') },
      ],
    },
    {
      label: t.info,
      items: [
        { label: t.about, run: (el) => open('about', el) },
        { label: t.certs, run: (el) => open('cisco', el) },
        { label: t.help, run: (el) => open('help', el) },
        { label: 'GitHub', href: 'https://github.com/anurajrijal' },
        { label: 'YouTube', href: 'https://www.youtube.com/@thor.killer' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/anurajrijal/' },
      ],
    },
  ];

  const desktopMenu = [
    ...Object.entries(t.wall).map(([id, label]) => ({ label, checked: wall === id, run: () => setWall(id) })),
    ...Object.entries(t.theme).map(([id, label]) => ({ label, checked: theme === id, run: () => setTheme(id) })),
    { label: t.saver, run: () => setSaver(true) },
    { label: t.closeAll, run: () => setWins([]) },
    { label: t.refresh, run: () => window.location.reload() },
  ];

  return (
    <>
      {/* CRT scanlines + vignette, and the slow moving scan bar */}
      {effects === 'on' && (
        <>
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 bg-crt" />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 -top-40 z-50 h-40 bg-scanbar motion-safe:animate-scan"
          />
        </>
      )}

      <TopBar onLogout={() => setOff(true)} menus={menus} t={t} soundOn={soundOn} onToggleSound={toggleSound} />
      <ProfileCard t={t} onInfo={(el) => open('cisco', el)} />
      <Desktop files={FILES.filter((f) => !f.hide)} onOpen={open} />

      {wins.map((w) => {
        const file = FILE_BY_ID[w.id];
        return (
          <Window
            key={w.id}
            win={w}
            title={file.name + (w.id === 'weather' && !wx.live ? ' (sample data)' : '')}
            heading={(lang === 'ne' && TITLES_NE[w.id]) || file.title}
            width={file.width}
            onFocus={focusWin}
            onMove={moveWin}
            onMinimize={minimize}
            onClose={close}
          >
            {renderBody(w.id, w)}
          </Window>
        );
      })}

      <Taskbar wins={wins} onPick={pickTask} />
      <Dock onOpen={open} />
      <ContextMenu items={desktopMenu} />
      {/* Not while a video may be playing: clicks inside the player are invisible to the page. */}
      <Screensaver active={saver} setActive={setSaver} autoStart={!booting && !wins.some((w) => w.id === 'videos')} />
      {booting && <Boot onDone={bootDone} />}
      {off && <Shutdown />}
    </>
  );
}
