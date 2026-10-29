import { useEffect, useState } from 'react';
import { APP_REPO } from '../data';
import { fetchLatestRelease } from '../lib/github';

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
const btn = 'rounded-md border border-line bg-panel px-2.5 py-1 text-xs text-hi hover:border-hi';

// Which platform is the visitor on? (iPhone/Mac have no build, so they just see the full list.)
function detectPlatform() {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  if (/windows/i.test(ua)) return 'windows';
  if (/linux|x11/i.test(ua)) return 'linux';
  return null;
}

export default function AppDownload() {
  const [rel, setRel] = useState(null);
  const [error, setError] = useState(false);
  const mine = detectPlatform();

  useEffect(() => {
    let alive = true;
    fetchLatestRelease(APP_REPO)
      .then((r) => alive && setRel(r))
      .catch(() => alive && setError(true));
    return () => { alive = false; };
  }, []);

  const releasesUrl = 'https://github.com/' + APP_REPO + '/releases';
  const primary = rel?.downloads.find((p) => p.id === mine)?.files[0];

  return (
    <>
      <p>
        CCNA Practice is an app for practising CCNA questions that a friend and I built. Download it for your device
        below.
      </p>

      {error && (
        <p className="text-warn">
          Couldn&apos;t load the download list right now.{' '}
          <a href={releasesUrl} target="_blank" rel="noreferrer">Get it from GitHub</a>.
        </p>
      )}
      {!rel && !error && <p className="text-dim">Checking the latest version…</p>}

      {rel && (
        <>
          <p className="text-xs text-dim">
            Latest version {rel.tag} &middot; released {new Date(rel.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>

          {primary ? (
            <a
              href={primary.url}
              className="mb-4 inline-block rounded-md bg-hi px-4 py-2.5 text-sm font-bold !text-[#06121b] hover:opacity-90"
            >
              Download for {rel.downloads.find((p) => p.id === mine).label} ({mb(primary.size)})
            </a>
          ) : (
            <p className="text-dim">There is no build for this device yet. Pick one below for another computer or phone.</p>
          )}

          {rel.downloads.map((p) => (
            <section key={p.id} className="mb-3">
              <h3 className="mb-1.5 text-sm text-hi">{p.label}</h3>
              <div className="flex flex-wrap gap-2">
                {p.files.map((f) => (
                  <a key={f.name} className={btn} href={f.url} title={f.name}>
                    {f.kind} &middot; {mb(f.size)}
                  </a>
                ))}
              </div>
            </section>
          ))}

          <p className="mt-4 text-xs text-dim">
            <a href={rel.url} target="_blank" rel="noreferrer">Release notes</a> &middot;{' '}
            <a href={releasesUrl} target="_blank" rel="noreferrer">All versions on GitHub</a>
          </p>
        </>
      )}
    </>
  );
}
