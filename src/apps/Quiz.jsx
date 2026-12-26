import { useState } from 'react';
import { calcSubnet } from '../lib/subnet';
import { inputCls, Rows, SmallButton } from '../components/ui';

const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

const KINDS = [
  ['Network', 'What is the network address of'],
  ['Broadcast', 'What is the broadcast address of'],
  ['Mask', 'What is the subnet mask of'],
  ['First host', 'What is the first usable host of'],
  ['Last host', 'What is the last usable host of'],
  ['Usable hosts', 'How many usable hosts are in the subnet of'],
];

function newQuestion() {
  const prefix = rand(16, 30);
  const start = [`10.${rand(0, 255)}`, `172.${rand(16, 31)}`, '192.168'][rand(0, 2)];
  const address = `${start}.${rand(0, 255)}.${rand(1, 254)}/${prefix}`;
  const { rows } = calcSubnet(address);
  const [label, text] = KINDS[rand(0, KINDS.length - 1)];
  // The network row carries "/prefix", which the player does not need to type.
  const answer = String(rows.find((r) => r[0] === label)[1]).split('/')[0];
  return { address, rows, answer, text };
}

export default function Quiz() {
  const [q, setQ] = useState(newQuestion);
  const [value, setValue] = useState('');
  const [result, setResult] = useState(null); // null until answered, then true or false
  const [score, setScore] = useState({ right: 0, total: 0, streak: 0 });

  const submit = (e) => {
    e.preventDefault();
    if (result !== null) {
      setQ(newQuestion());
      setValue('');
      setResult(null);
      return;
    }
    const typed = value.trim().replace(/,/g, '').split('/')[0];
    if (!typed) return;
    const ok = typed === q.answer;
    setResult(ok);
    setScore((s) => ({ right: s.right + ok, total: s.total + 1, streak: ok ? s.streak + 1 : 0 }));
  };

  return (
    <form onSubmit={submit}>
      <p className="text-xs text-dim">
        Score: {score.right}/{score.total} &nbsp; Streak: {score.streak}
      </p>
      <p>
        {q.text} <b className="text-hi">{q.address}</b>?
      </p>
      <input
        aria-label="Your answer"
        autoComplete="off"
        placeholder="Type your answer and press Enter"
        value={value}
        readOnly={result !== null}
        onChange={(e) => setValue(e.target.value)}
        className={inputCls}
      />
      <SmallButton type="submit" className="mt-2">
        {result === null ? 'Check' : 'Next question'}
      </SmallButton>
      {result !== null && (
        <div role="status" className="mt-3">
          <p className={result ? 'text-ok' : 'text-warn'}>{result ? 'Correct!' : 'Not quite. Answer: ' + q.answer}</p>
          <Rows rows={q.rows} />
        </div>
      )}
    </form>
  );
}
