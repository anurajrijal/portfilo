import { useState } from 'react';
import { SmallButton } from '../components/ui';

// Every picture saved in src/gallery/ shows up here. The file name becomes the caption.
const PHOTOS = Object.entries(
  import.meta.glob('../gallery/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, query: '?url', import: 'default' })
).map(([path, url]) => ({ url, name: path.split('/').pop().replace(/\.\w+$/, '') }));

export default function Gallery() {
  const [open, setOpen] = useState(null);

  if (!PHOTOS.length) return <p>No pictures yet. Certificates and lab screenshots are coming soon.</p>;
  if (open)
    return (
      <>
        <SmallButton className="mb-2" onClick={() => setOpen(null)}>← All pictures</SmallButton>
        <img src={open.url} alt={open.name} className="w-full rounded border border-line" />
        <p className="mt-1 text-dim">{open.name}</p>
      </>
    );
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2">
      {PHOTOS.map((p) => (
        <button key={p.url} type="button" onClick={() => setOpen(p)} className="p-0 text-xs text-ink">
          <img src={p.url} alt="" className="h-28 w-full rounded border border-line object-cover" />
          {p.name}
        </button>
      ))}
    </div>
  );
}
