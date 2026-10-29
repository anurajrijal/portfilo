import { useEffect, useRef, useState } from 'react';
import { LABS_REPO, PROJECTS } from '../data';
import { fetchLabs } from '../lib/github';
import { Pre, Tag } from '../components/ui';

const linkCls = 'rounded-md border border-line bg-panel px-2.5 py-1 text-xs text-hi hover:border-hi';

export default function Projects() {
  const [labs, setLabs] = useState([]);
  const [status, setStatus] = useState(LABS_REPO ? 'loading' : 'off');
  const [sel, setSel] = useState(null);
  const detail = useRef(null);

  // A newly picked lab starts at the top of the detail pane.
  useEffect(() => { detail.current?.scrollTo(0, 0); }, [sel]);

  useEffect(() => {
    if (!LABS_REPO) return;
    let alive = true;
    fetchLabs(LABS_REPO)
      .then((l) => alive && (setLabs(l), setStatus('ok')))
      .catch(() => alive && setStatus('error'));
    return () => { alive = false; };
  }, []);

  const all = [...PROJECTS, ...labs];
  const p = all.find((x) => x.id === sel) || all[0]; // undefined until the first lab has loaded

  return (
    <div className="grid h-[max(300px,calc(100dvh-310px))] grid-cols-[210px_1fr] gap-4 max-[700px]:grid-cols-1 max-[700px]:grid-rows-[minmax(0,32%)_minmax(0,1fr)]">
      <ul className="m-0 min-h-0 list-none overflow-y-auto p-0 pr-1" aria-label="Projects">
        {all.map((x) => (
          <li key={x.id} className="mb-1.5">
            <button
              type="button"
              aria-pressed={x.id === p.id}
              onClick={() => setSel(x.id)}
              className="w-full rounded-md border border-line bg-panel px-2.5 py-2 text-left text-[13px] text-ink aria-pressed:border-hi aria-pressed:text-hi"
            >
              <span className="block">{x.title}</span>
              <span className="text-[11px] text-dim">{x.kind}</span>
            </button>
          </li>
        ))}
        {status === 'loading' && <li className="text-xs text-dim">Loading labs from GitHub…</li>}
        {status === 'error' && <li className="text-xs text-warn">Couldn&apos;t load labs from GitHub right now.</li>}
      </ul>

      {!p ? (
        <p className="text-dim">{status === 'error' ? 'No labs to show.' : 'Loading labs…'}</p>
      ) : (
      <article ref={detail} className="min-h-0 overflow-y-auto pr-1">
        <h3 className="mb-1 text-base text-hi">{p.title}</h3>
        <p className="text-dim">{p.summary}</p>
        {p.tags?.map((t) => <Tag key={t}>{t}</Tag>)}
        {p.image && (
          <a href={p.image} target="_blank" rel="noreferrer">
            <img
              src={p.image}
              alt={p.title + ' topology'}
              loading="lazy"
              className="my-3 max-h-72 w-full rounded-md border border-line bg-well object-contain"
            />
          </a>
        )}
        {p.body && (
          <Pre className="mb-3 rounded-md border border-line bg-well p-3 text-xs">{p.body}</Pre>
        )}
        <div className="flex flex-wrap gap-2">
          {p.github && <a className={linkCls} href={p.github} target="_blank" rel="noreferrer">View on GitHub</a>}
          {p.download && <a className={linkCls} href={p.download} download>{p.downloadLabel || 'Download'}</a>}
          {p.pdf && <a className={linkCls} href={p.pdf} target="_blank" rel="noreferrer">Open PDF</a>}
          {p.live && <a className={linkCls} href={p.live} target="_blank" rel="noreferrer">Open site</a>}
        </div>
      </article>
      )}
    </div>
  );
}
