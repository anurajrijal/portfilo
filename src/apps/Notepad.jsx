import { useEffect, useState } from 'react';
import { inputCls, SmallButton } from '../components/ui';

export default function Notepad() {
  const [text, setText] = useState(() => {
    try { return localStorage.getItem('notepad') || ''; } catch { return ''; }
  });
  useEffect(() => {
    try { localStorage.setItem('notepad', text); } catch { /* storage blocked or full */ }
  }, [text]);

  return (
    <>
      <p className="text-xs text-dim">Your note is saved in this browser only. Nobody else can see it.</p>
      <textarea
        aria-label="Note"
        rows={10}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={inputCls + ' resize-y'}
      />
      <div className="mt-2 flex items-center justify-between text-xs text-dim">
        <span>{text.length} characters</span>
        <SmallButton onClick={() => setText('')}>Clear</SmallButton>
      </div>
    </>
  );
}
