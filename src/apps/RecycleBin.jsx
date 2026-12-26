import { useState } from 'react';
import { Pre, SmallButton } from '../components/ui';

const TRASH = [
  ['subnet_attempt_01.txt', '192.168.1.0/24 split into 300 subnets.\nWhat could go wrong?'],
  ['forgot_no_shutdown.log', 'Spent 2 hours troubleshooting.\nThe interface was administratively down.'],
  ['wr_mem_later.cfg', '"I will save the config later."\nThen the power went out.'],
  ['spanning_tree_off.bak', 'Turned off STP to see what happens.\nThe broadcast storm says hello.'],
];

export default function RecycleBin() {
  const [files, setFiles] = useState(TRASH);
  const [open, setOpen] = useState(null);

  if (!files.length) return <p>The recycle bin is empty.</p>;
  return (
    <>
      {files.map(([name, body]) => (
        <div key={name} className="border-b border-line py-1">
          <button type="button" aria-expanded={open === name} className="p-0 text-ink" onClick={() => setOpen(open === name ? null : name)}>
            {name}
          </button>
          {open === name && <Pre className="mt-1 text-[13px] text-dim">{body}</Pre>}
        </div>
      ))}
      <SmallButton className="mt-3" onClick={() => setFiles([])}>Empty recycle bin</SmallButton>
    </>
  );
}
