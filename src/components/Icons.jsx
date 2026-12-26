// Desktop file icons (46x54) and dock icons (24x24).

const FILE_PATHS = {
  cloud: (
    <>
      <path d="M12 40a9 9 0 0 1 2-17 13 13 0 0 1 25 3 8 8 0 0 1-1 14z" />
      <path d="M16 46l-3 5M24 46l-3 5M32 46l-3 5" />
    </>
  ),
  txt: (
    <>
      <path d="M8 3h22l9 9v39H8z" />
      <path d="M14 22h20M14 30h20M14 38h20" />
    </>
  ),
  pdf: (
    <>
      <path d="M8 3h22l9 9v39H8z" />
      <path d="M30 3v9h9" />
      <path d="M14 30h14M14 38h20" />
    </>
  ),
  net: (
    <>
      <circle cx="23" cy="12" r="5" />
      <circle cx="9" cy="40" r="5" />
      <circle cx="37" cy="40" r="5" />
      <path d="M20 16L11 36M26 16l9 20M14 40h18" />
    </>
  ),
  download: (
    <>
      <rect x="6" y="8" width="34" height="40" rx="3" />
      <path d="M23 16v16M16 26l7 7 7-7M14 41h18" />
    </>
  ),
  dir: (
    <>
      <path d="M4 14V9h13l4 5h21v33H4z" />
      <circle cx="23" cy="26" r="3" />
      <circle cx="14" cy="41" r="3" />
      <circle cx="32" cy="41" r="3" />
      <path d="M21.5 28.5L15.5 38.5M24.5 28.5l6 10M17 41h12" />
    </>
  ),
  folder: (
    <>
      <path d="M4 14h13l4 5h21v28H4z" />
      <path d="M4 14v-4h11l3 4M12 30h22M12 38h22" />
    </>
  ),
  video: (
    <>
      <rect x="4" y="12" width="38" height="28" rx="7" />
      <path d="M19 20v12l10-6z" />
    </>
  ),
  film: (
    <>
      <rect x="5" y="12" width="36" height="30" rx="2" />
      <path d="M5 20h36M12 12l5 8M22 12l5 8M32 12l5 8" />
    </>
  ),
  image: (
    <>
      <rect x="5" y="10" width="36" height="34" rx="2" />
      <circle cx="15" cy="20" r="4" />
      <path d="M5 38l11-11 8 8 7-7 10 10" />
    </>
  ),
  game: (
    <>
      <rect x="4" y="16" width="38" height="24" rx="10" />
      <path d="M14 23v10M9 28h10M30 25h.5M34 31h.5" />
    </>
  ),
  bin: (
    <>
      <path d="M9 14h28M18 14V9h10v5M12 14l2 34h18l2-34M19 21v20M27 21v20" />
    </>
  ),
  momo: (
    <>
      <path d="M5 40c0-13 9-21 18-24 9 3 18 11 18 24-5 5-31 5-36 0z" />
      <path d="M23 16v10M23 16c-2 5-6 8-10 10M23 16c2 5 6 8 10 10" />
    </>
  ),
  cli: (
    <>
      <rect x="5" y="10" width="36" height="32" />
      <path d="M11 20l7 6-7 6M22 33h10" />
    </>
  ),
};

export function FileIcon({ type }) {
  return (
    <svg
      viewBox="0 0 46 54"
      aria-hidden="true"
      className="mx-auto mb-1.5 block h-[54px] w-[46px] fill-none stroke-hi stroke-[1.5]"
    >
      {FILE_PATHS[type] || FILE_PATHS.txt}
    </svg>
  );
}

export const DOCK_ICONS = {
  about: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </>
  ),
  projects: (
    <>
      <path d="M3 7h7l2 2h9v10H3z" />
    </>
  ),
  map: (
    <>
      <circle cx="12" cy="5" r="2.5" />
      <circle cx="5" cy="19" r="2.5" />
      <circle cx="19" cy="19" r="2.5" />
      <path d="M11 7.5L6 16.5M13 7.5l5 9M8 19h8" />
    </>
  ),
  term: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M7 10l3 2-3 2M12 15h5" />
    </>
  ),
  sim: (
    <>
      <rect x="3" y="13" width="18" height="6" rx="1" />
      <path d="M7 16h.01M11 16h.01M7 13V7M17 13V7" />
    </>
  ),
  load: (
    <>
      <rect x="2" y="7" width="17" height="10" rx="1" />
      <circle cx="9" cy="12" r="3" />
      <path d="M19 9h3v6h-3M5 17v3M13 10h4M13 14h4" />
    </>
  ),
  weather: (
    <>
      <circle cx="16" cy="8" r="3" />
      <path d="M16 2v1.5M21.5 8H23M20 4l1-1M7 20a4 4 0 0 1 0-8 5 5 0 0 1 9.5 1.5A3.2 3.2 0 0 1 16 20z" />
    </>
  ),
  contact: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
};
