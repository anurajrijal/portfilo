import { useState } from 'react';
import { SmallButton, TabButton, Tabs } from '../components/ui';

// [front, back] – add your own cards here.
const CARDS = [
  ['Which command saves the running config?', 'copy running-config startup-config'],
  ['Which command shows a summary of interfaces and IP addresses?', 'show ip interface brief'],
  ['Administrative distance of OSPF?', '110'],
  ['Administrative distance of a static route?', '1'],
  ['Which protocol prevents Layer 2 loops?', 'Spanning Tree Protocol (STP)'],
  ['Which command puts a port in VLAN 10?', 'switchport access vlan 10'],
  ['What does ARP do?', 'Finds the MAC address that belongs to an IPv4 address.'],
  ['What is at the end of every ACL?', 'An implicit deny.'],
  ['IPv6 link-local prefix?', 'FE80::/10'],
  ['OSPF multicast addresses?', '224.0.0.5 (all OSPF routers) and 224.0.0.6 (DR and BDR)'],
  ['Which OSI layer does a router work at?', 'Layer 3, the network layer.'],
  ['What does NAT overload (PAT) do?', 'Lets many private hosts share one public IP by using port numbers.'],
];

const PORTS = [
  ['FTP (control)', 21], ['SSH', 22], ['Telnet', 23], ['SMTP', 25], ['DNS', 53], ['DHCP server', 67],
  ['TFTP', 69], ['HTTP', 80], ['POP3', 110], ['NTP', 123], ['IMAP', 143], ['SNMP', 161], ['HTTPS', 443], ['Syslog', 514],
];

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function Cards() {
  const [deck, setDeck] = useState(() => shuffle(CARDS));
  const [i, setI] = useState(0);
  const [back, setBack] = useState(false);
  const next = () => {
    setBack(false);
    if (i + 1 < deck.length) return setI(i + 1);
    setDeck(shuffle(CARDS));
    setI(0);
  };

  return (
    <>
      <p className="text-xs text-dim">Card {i + 1} of {deck.length}. Click the card to flip it.</p>
      <button
        type="button"
        onClick={() => setBack(!back)}
        className={'min-h-[130px] w-full rounded-lg border bg-well p-4 ' + (back ? 'border-ok text-ok' : 'border-line text-ink')}
      >
        {deck[i][back ? 1 : 0]}
      </button>
      <SmallButton className="mt-2" onClick={next}>Next card</SmallButton>
    </>
  );
}

function newPortQuestion(last) {
  let right;
  do right = PORTS[Math.floor(Math.random() * PORTS.length)];
  while (right[0] === last);
  const others = shuffle(PORTS.filter((p) => p !== right)).slice(0, 3);
  return { name: right[0], port: right[1], options: shuffle([right, ...others].map((p) => p[1])) };
}

function PortQuiz() {
  const [q, setQ] = useState(() => newPortQuestion());
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const pick = (port) => {
    setPicked(port);
    setScore((s) => ({ right: s.right + (port === q.port), total: s.total + 1 }));
  };

  return (
    <>
      <p className="text-xs text-dim">Score: {score.right}/{score.total}</p>
      <p>Which port does <b className="text-hi">{q.name}</b> use?</p>
      <div className="grid grid-cols-2 gap-2">
        {q.options.map((port) => (
          <SmallButton
            key={port}
            disabled={picked !== null}
            onClick={() => pick(port)}
            className={'py-2 ' + (picked !== null && port === q.port ? '!border-ok !text-ok !opacity-100' : port === picked ? '!border-warn !text-warn !opacity-100' : '')}
          >
            {port}
          </SmallButton>
        ))}
      </div>
      {picked !== null && (
        <SmallButton
          className="mt-3"
          onClick={() => {
            setQ(newPortQuestion(q.name));
            setPicked(null);
          }}
        >
          Next question
        </SmallButton>
      )}
    </>
  );
}

export default function Flashcards() {
  const [tab, setTab] = useState('cards');
  return (
    <>
      <Tabs>
        <TabButton active={tab === 'cards'} onClick={() => setTab('cards')}>Flashcards</TabButton>
        <TabButton active={tab === 'ports'} onClick={() => setTab('ports')}>Port quiz</TabButton>
      </Tabs>
      {tab === 'cards' ? <Cards /> : <PortQuiz />}
    </>
  );
}
