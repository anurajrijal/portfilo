import { useCallback, useEffect, useRef, useState } from 'react';
import { SmallButton } from '../components/ui';

const N = 18; // cells per side
const CELL = 18; // px per cell
const DIRS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};

function food(body) {
  const free = [];
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++) if (!body.some((p) => p[0] === x && p[1] === y)) free.push([x, y]);
  return free[Math.floor(Math.random() * free.length)];
}
const fresh = () => {
  const body = [[8, 9], [7, 9], [6, 9]];
  return { body, dir: [1, 0], next: [1, 0], food: food(body) };
};

export default function Snake({ hidden }) {
  const game = useRef(fresh());
  const canvas = useRef(null);
  const board = useRef(null);
  const [state, setState] = useState('ready'); // ready | playing | paused | over
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem('snakeBest')) || 0; } catch { return 0; }
  });

  const draw = useCallback(() => {
    const c = canvas.current.getContext('2d');
    const hi = getComputedStyle(document.documentElement).getPropertyValue('--hi').trim().split(' ').join(',');
    c.fillStyle = '#050a12';
    c.fillRect(0, 0, N * CELL, N * CELL);
    c.fillStyle = 'rgb(' + hi + ')';
    game.current.body.forEach(([x, y]) => c.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2));
    c.fillStyle = '#f0a23c';
    const [fx, fy] = game.current.food;
    c.fillRect(fx * CELL + 4, fy * CELL + 4, CELL - 8, CELL - 8);
  }, []);
  useEffect(draw);

  useEffect(() => {
    if (hidden) setState((s) => (s === 'playing' ? 'paused' : s));
  }, [hidden]);

  useEffect(() => {
    if (state !== 'playing') return;
    const id = setInterval(() => {
      const g = game.current;
      g.dir = g.next;
      const head = [g.body[0][0] + g.dir[0], g.body[0][1] + g.dir[1]];
      const eats = head[0] === g.food[0] && head[1] === g.food[1];
      const rest = eats ? g.body : g.body.slice(0, -1);
      if (head.some((v) => v < 0 || v >= N) || rest.some((p) => p[0] === head[0] && p[1] === head[1])) {
        setState('over');
        return;
      }
      g.body = [head, ...rest];
      if (eats) {
        g.food = food(g.body) || head;
        setScore(g.body.length - 3);
      }
      draw();
    }, 130);
    return () => clearInterval(id);
  }, [state, draw]);

  useEffect(() => {
    if (score <= best) return;
    setBest(score);
    try { localStorage.setItem('snakeBest', String(score)); } catch { /* storage blocked */ }
  }, [score, best]);

  const turn = (d) => {
    const g = game.current;
    if (d[0] !== -g.dir[0] || d[1] !== -g.dir[1]) g.next = d;
  };
  const start = () => {
    if (state !== 'paused') {
      game.current = fresh();
      setScore(0);
    }
    setState('playing');
    board.current.focus();
  };
  const onKeyDown = (e) => {
    const d = DIRS[e.key];
    if (!d) return;
    e.preventDefault();
    turn(d);
  };

  const pad = (label, d, cls) => (
    <SmallButton aria-label={label} className={'h-10 w-12 ' + cls} onClick={() => { turn(d); board.current.focus(); }}>
      {label === 'Up' ? '▲' : label === 'Down' ? '▼' : label === 'Left' ? '◀' : '▶'}
    </SmallButton>
  );

  return (
    <div className="text-center">
      <p className="mx-auto text-xs text-dim">Arrow keys or WASD. Eat the orange dots.</p>
      <div ref={board} tabIndex={0} onKeyDown={onKeyDown} className="outline-none">
        <canvas ref={canvas} width={N * CELL} height={N * CELL} className="mx-auto max-w-full rounded border border-line" />
      </div>
      <div className="my-2 flex items-center justify-center gap-4 text-[13px]">
        <span>Score: {score}</span>
        <span className="text-dim">Best: {best}</span>
        {state !== 'playing' && (
          <SmallButton onClick={start}>
            {state === 'over' ? 'Play again' : state === 'paused' ? 'Resume' : 'Start'}
          </SmallButton>
        )}
      </div>
      {state === 'over' && <p className="mx-auto text-warn">Game over!</p>}
      <div className="mx-auto grid w-40 grid-cols-3 gap-1 [@media(pointer:fine)]:hidden">
        {pad('Up', [0, -1], 'col-start-2')}
        {pad('Left', [-1, 0], 'col-start-1')}
        {pad('Down', [0, 1], '')}
        {pad('Right', [1, 0], '')}
      </div>
    </div>
  );
}
