// Loads lab write-ups from a public GitHub repo: every top-level folder that contains a README.md is one lab.
// Uses one tree request plus raw README downloads (raw.githubusercontent.com is not API rate-limited).
const IMG = /\.(png|jpe?g|gif|webp)$/i;

const LAB_FILE = /\.(pkt|unl)$/i;
const NATURAL = (a, b) => a.localeCompare(b, undefined, { numeric: true });

const prettify =(s) => s.replace(/^\d+[-_]?/, '').replace(/[-_]+/g, ' ').trim();

function parseReadme(text, folder) {
  const lines = text.split(/\r?\n/);
  const heading = lines.find((l) => /^#\s+/.test(l));
  const tagLine = lines.find((l) => /^tags:/i.test(l));
  const body = lines.filter((l) => l !== heading && l !== tagLine).join('\n').trim();
  // First real paragraph; skips one-line titles like "Static Routing Lab".
  const summary = body.split(/\n\s*\n/).find((p) => p.trim().length > 40 && !p.startsWith('#')) || '';
  return {
    title: heading ? heading.replace(/^#\s+/, '').trim() : prettify(folder),
    summary: summary.replace(/\n/g, ' ').trim(),
    tags: tagLine ? tagLine.replace(/^tags:/i, '').split(',').map((t) => t.trim()).filter(Boolean) : [],
    body,
  };
}

export async function fetchLabs(repo) {
  const key = 'labs:' + repo;
  try {
    const hit = sessionStorage.getItem(key);
    if (hit) return JSON.parse(hit);
  } catch { /* storage blocked */ }

  const res = await fetch('https://api.github.com/repos/' + repo + '/git/trees/HEAD?recursive=1');
  if (!res.ok) throw new Error('GitHub returned ' + res.status);
  const { tree } = await res.json();

  const dirs = {};
  for (const f of tree) {
    if (f.type !== 'blob') continue;
    const [dir, ...rest] = f.path.split('/');
    if (rest.length) (dirs[dir] ||= []).push(rest.join('/'));
  }
  const raw = (path) =>
    'https://raw.githubusercontent.com/' + repo + '/HEAD/' + path.split('/').map(encodeURIComponent).join('/');

  // A lab = a top-level folder with a readme (any capitalisation) or a Packet Tracer / UNL file.
  const readmeOf = (d) => dirs[d].find((f) => /^readme\.md$/i.test(f));
  const labs = await Promise.all(
    Object.keys(dirs)
      .filter((d) => !d.startsWith('.') && (readmeOf(d) || dirs[d].some((f) => LAB_FILE.test(f))))
      .sort(NATURAL)
      .map(async (d) => {
        const rm = readmeOf(d);
        const text = rm ? await fetch(raw(d + '/' + rm)).then((r) => (r.ok ? r.text() : '')) : '';
        const img = dirs[d].find((f) => IMG.test(f));
        const file = dirs[d].find((f) => LAB_FILE.test(f));
        const pdf = dirs[d].find((f) => /\.pdf$/i.test(f));
        const num = d.match(/^(\d+)/);
        return {
          id: 'gh-' + d,
          ...parseReadme(text, d),
          image: img && raw(d + '/' + img),
          download: file && raw(d + '/' + file),
          downloadLabel: file && 'Download ' + file.split('.').pop().toLowerCase(),
          pdf: pdf && raw(d + '/' + pdf),
          github: 'https://github.com/' + repo + '/tree/HEAD/' + d.split('/').map(encodeURIComponent).join('/'),
          kind: num ? 'Lab ' + num[1] : 'Lab',
        };
      })
  );
  try { sessionStorage.setItem(key, JSON.stringify(labs)); } catch { /* storage blocked */ }
  return labs;
}

// Latest non-prerelease of a repo, with the downloadable files grouped by platform.
const PLATFORMS = [
  ['windows', 'Windows', [[/\.exe$/i, 'Installer (.exe)'], [/\.msi$/i, 'MSI package (.msi)']]],
  ['android', 'Android', [[/\.apk$/i, 'APK']]],
  ['linux', 'Linux', [[/\.appimage$/i, 'AppImage'], [/\.deb$/i, 'Debian/Ubuntu (.deb)'], [/\.rpm$/i, 'Fedora/RHEL (.rpm)']]],
];

export async function fetchLatestRelease(repo) {
  const key = 'release:' + repo;
  try {
    const hit = sessionStorage.getItem(key);
    if (hit) return JSON.parse(hit);
  } catch { /* storage blocked */ }

  const res = await fetch('https://api.github.com/repos/' + repo + '/releases/latest');
  if (!res.ok) throw new Error('GitHub returned ' + res.status);
  const r = await res.json();

  const downloads = PLATFORMS.map(([id, label, kinds]) => ({
    id,
    label,
    files: kinds.flatMap(([re, kind]) =>
      r.assets.filter((a) => re.test(a.name)).map((a) => ({ kind, name: a.name, size: a.size, url: a.browser_download_url }))
    ),
  })).filter((p) => p.files.length);

  const out = { tag: r.tag_name, date: r.published_at, url: r.html_url, downloads };
  try { sessionStorage.setItem(key, JSON.stringify(out)); } catch { /* storage blocked */ }
  return out;
}
