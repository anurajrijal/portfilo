// Pure logic for the network builder: topology model + a ping that follows the real forwarding rules.
//
// net = { devices: [{ id, type, name, x, y, cfg }], links: [{ a: [devId, port], b: [devId, port] }], seq: { pc, sw, router } }
//   pc     cfg = { ip, mask, gw }
//   router cfg = { ifs: { [port]: { ip, mask } }, routes: [{ net, mask, via }] }   (static routes)
//   sw     cfg = {}   (layer 2 only: everything on its ports is one network)

export const TYPES = {
  pc: { label: 'PC', prefix: 'PC', ports: ['eth0'] },
  sw: { label: 'Switch', prefix: 'SW', ports: Array.from({ length: 8 }, (_, i) => 'Fa0/' + (i + 1)) },
  router: { label: 'Router', prefix: 'R', ports: ['Gi0/0', 'Gi0/1', 'Gi0/2', 'Gi0/3'] },
};

// ---- addresses ----
const toInt = (s) => {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec((s || '').trim());
  if (!m) return null;
  const o = m.slice(1).map(Number);
  return o.some((n) => n > 255) ? null : ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0;
};
const toStr = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
export const validIp = (s) => toInt(s) !== null;

/** '255.255.255.0', '/24' or '24' -> 32-bit mask, or null when invalid / not contiguous. */
export function toMask(s) {
  s = (s || '').trim();
  const m = /^\/?(\d{1,2})$/.exec(s);
  if (m) {
    const n = +m[1];
    return n > 32 ? null : n === 0 ? 0 : (0xffffffff << (32 - n)) >>> 0;
  }
  const v = toInt(s);
  if (v === null) return null;
  const inv = ~v >>> 0;
  return (inv & (inv + 1)) === 0 ? v : null;
}
export const validMask = (s) => toMask(s) !== null;
const prefixLen = (m) => m.toString(2).split('1').length - 1;
const sameNet = (a, b, m) => ((a & m) >>> 0) === ((b & m) >>> 0);
const cidr = (ip, m) => toStr((ip & m) >>> 0) + '/' + prefixLen(m);

// ---- topology ----
export const newNet = () => ({ devices: [], links: [], seq: { pc: 0, sw: 0, router: 0 } });

export const getDev = (net, id) => net.devices.find((d) => d.id === id);

/** Mutates `net`. Returns the new device. */
export function addDevice(net, type, x, y) {
  const n = ++net.seq[type];
  const cfg = type === 'pc' ? { ip: '', mask: '255.255.255.0', gw: '' } : type === 'router' ? { ifs: {}, routes: [] } : {};
  const d = { id: type + n, type, name: TYPES[type].prefix + n, x, y, cfg };
  net.devices.push(d);
  return d;
}

export function removeDevice(net, id) {
  net.devices = net.devices.filter((d) => d.id !== id);
  net.links = net.links.filter((l) => l.a[0] !== id && l.b[0] !== id);
}

const usedPorts = (net, id) =>
  net.links.flatMap((l) => [l.a, l.b]).filter((e) => e[0] === id).map((e) => e[1]);

/** The device and port at the other end of the cable plugged into (id, port), or null. */
export function peerOf(net, id, port) {
  for (const l of net.links) {
    if (l.a[0] === id && l.a[1] === port) return l.b;
    if (l.b[0] === id && l.b[1] === port) return l.a;
  }
  return null;
}

/** Mutates `net`. Plugs a cable into the first free port on each device. */
export function connect(net, aId, bId) {
  if (aId === bId) return { ok: false, msg: 'Pick two different devices.' };
  const a = getDev(net, aId), b = getDev(net, bId);
  if (net.links.some((l) => (l.a[0] === aId && l.b[0] === bId) || (l.a[0] === bId && l.b[0] === aId)))
    return { ok: false, msg: a.name + ' and ' + b.name + ' are already connected.' };
  const free = (d) => TYPES[d.type].ports.find((p) => !usedPorts(net, d.id).includes(p));
  const pa = free(a), pb = free(b);
  if (!pa) return { ok: false, msg: a.name + ' has no free ports.' };
  if (!pb) return { ok: false, msg: b.name + ' has no free ports.' };
  net.links.push({ a: [aId, pa], b: [bId, pb] });
  return { ok: true, msg: 'Connected ' + a.name + ' ' + pa + ' to ' + b.name + ' ' + pb + '.' };
}

export function disconnect(net, linkIndex) {
  net.links.splice(linkIndex, 1);
}

// ---- forwarding ----
/** {ip, mask} as numbers when the interface is configured with valid values, else null. */
function ifaceOf(d, port) {
  const c = d.type === 'pc' ? d.cfg : d.type === 'router' ? d.cfg.ifs[port] : null;
  if (!c) return null;
  const ip = toInt(c.ip), mask = toMask(c.mask);
  return ip === null || mask === null ? null : { ip, mask };
}

const routerIfaces = (d) =>
  TYPES.router.ports.map((port) => ({ port, ...ifaceOf(d, port) })).filter((i) => i.ip != null);

/** Every end-device interface that a frame leaving (id, port) can reach, flooding through switches. */
function segment(net, id, port) {
  const out = [], seen = new Set();
  const follow = (fromId, fromPort) => {
    const p = peerOf(net, fromId, fromPort);
    if (!p) return;
    const pd = getDev(net, p[0]);
    if (pd.type !== 'sw') return out.push({ dev: pd, port: p[1] });
    if (seen.has(pd.id)) return;
    seen.add(pd.id);
    usedPorts(net, pd.id).filter((q) => q !== p[1]).forEach((q) => follow(pd.id, q));
  };
  follow(id, port);
  return out;
}

/** ARP-style lookup: who on this segment owns `ip`? */
const resolve = (net, id, port, ip) => segment(net, id, port).find((e) => ifaceOf(e.dev, e.port)?.ip === ip) || null;

/** Longest-prefix match: connected networks first, then static routes. */
function lookup(net, r, dst) {
  let best = null;
  const take = (len, port, nh) => { if (!best || len > best.len) best = { len, port, nh }; };
  const live = routerIfaces(r).filter((i) => peerOf(net, r.id, i.port));
  live.forEach((i) => sameNet(dst, i.ip, i.mask) && take(prefixLen(i.mask), i.port, null));
  for (const rt of r.cfg.routes) {
    const n = toInt(rt.net), m = toMask(rt.mask), via = toInt(rt.via);
    if (n === null || m === null || via === null || !sameNet(dst, n, m)) continue;
    const out = live.find((i) => sameNet(via, i.ip, i.mask));
    if (out) take(prefixLen(m), out.port, via);
  }
  return best;
}

/** Follow one packet from `srcId` to the device that owns `dst` (a number). */
export function trace(net, srcId, dst) {
  const src = getDev(net, srcId);
  const hops = [src.name];
  const fail = (reason) => ({ ok: false, reason, hops });
  let node, ttl = 16;

  if (src.type === 'pc') {
    const me = ifaceOf(src, 'eth0');
    if (!me) return fail(src.name + ' has no valid IP address / subnet mask.');
    if (me.ip === dst) return { ok: true, hops, at: src };
    if (!peerOf(net, src.id, 'eth0')) return fail(src.name + ' is not connected to anything (no cable).');
    let next = dst;
    if (!sameNet(dst, me.ip, me.mask)) {
      const gw = toInt(src.cfg.gw);
      if (!src.cfg.gw.trim()) return fail(src.name + ' has no default gateway, so it cannot reach other networks.');
      if (gw === null || !sameNet(gw, me.ip, me.mask)) return fail(src.name + "'s default gateway is not in its own subnet.");
      next = gw;
    }
    const hit = resolve(net, src.id, 'eth0', next);
    if (!hit)
      return fail(next === dst ? 'No device with IP ' + toStr(dst) + ' answered on this network.' : 'Nothing answered at the default gateway ' + toStr(next) + ' (wrong IP, not cabled, or not configured).');
    if (next === dst) return { ok: true, hops: [...hops, hit.dev.name], at: hit.dev };
    if (hit.dev.type !== 'router') return fail(hit.dev.name + ' is not a router, so it cannot forward packets.');
    node = hit.dev;
  } else if (src.type === 'router') {
    node = src;
    hops.pop();
  } else return fail('Switches cannot send pings in this lab.');

  while (ttl-- > 0) {
    hops.push(node.name);
    if (routerIfaces(node).some((i) => i.ip === dst)) return { ok: true, hops, at: node };
    const r = lookup(net, node, dst);
    if (!r) return fail(node.name + ' has no route to ' + toStr(dst) + '. Add a static route or connect that network.');
    const target = r.nh ?? dst;
    const hit = resolve(net, node.id, r.port, target);
    if (!hit)
      return fail(r.nh ? node.name + ' cannot reach next hop ' + toStr(r.nh) + ' out of ' + r.port + '.' : node.name + ' sent out ' + r.port + ' but no device has IP ' + toStr(dst) + '.');
    if (!r.nh) {
      hops.push(hit.dev.name);
      return { ok: true, hops, at: hit.dev };
    }
    if (hit.dev.type !== 'router') return fail(hit.dev.name + ' is not a router, so it cannot forward packets.');
    node = hit.dev;
  }
  return fail('Packet looped (TTL expired). Check your routes for a loop.');
}

/** Windows-style ping from a PC. The echo only succeeds if the reply can get back, too. */
export function ping(net, srcId, target) {
  const dst = toInt(target);
  if (dst === null) return { ok: false, lines: ['Ping request could not find host ' + target + '. Enter an IP address like 192.168.1.10.'] };
  const out = trace(net, srcId, dst);
  let reason = out.reason, hops = out.hops;
  if (out.ok) {
    const src = getDev(net, srcId);
    const srcIp = ifaceOf(src, 'eth0').ip;
    const back = trace(net, out.at.id, srcIp);
    if (!back.ok) {
      reason = 'The request arrived, but the reply could not get back. ' + back.reason;
      out.ok = false;
    }
  }
  const lines = ['Pinging ' + target + ' with 32 bytes of data:', ''];
  if (out.ok) {
    const ttl = 128 - Math.max(0, hops.length - 2);
    for (let i = 0; i < 4; i++) lines.push('Reply from ' + target + ': bytes=32 time<1ms TTL=' + ttl);
    lines.push('', 'Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)', 'Path: ' + hops.join(' -> '));
  } else {
    for (let i = 0; i < 4; i++) lines.push('Request timed out.');
    lines.push('', 'Packets: Sent = 4, Received = 0, Lost = 4 (100% loss)', 'Why: ' + reason);
  }
  return { ok: out.ok, lines };
}

/** Plain-language summary of a router's table, for the UI. */
export function routeTable(r) {
  const rows = routerIfaces(r).map((i) => ['C', cidr(i.ip, i.mask), 'directly connected, ' + i.port]);
  for (const rt of r.cfg.routes) {
    const n = toInt(rt.net), m = toMask(rt.mask);
    if (n !== null && m !== null && validIp(rt.via)) rows.push(['S', cidr(n, m), 'via ' + rt.via]);
  }
  return rows;
}

/** A ready-made lab: two LANs joined by a router (the ping works once you finish the addressing). */
export function exampleNet() {
  const net = newNet();
  const pc1 = addDevice(net, 'pc', 70, 90), pc2 = addDevice(net, 'pc', 70, 250);
  const sw1 = addDevice(net, 'sw', 200, 170), r1 = addDevice(net, 'router', 350, 170);
  const sw2 = addDevice(net, 'sw', 500, 170), pc3 = addDevice(net, 'pc', 630, 170);
  [[pc1, sw1], [pc2, sw1], [sw1, r1], [r1, sw2], [sw2, pc3]].forEach(([a, b]) => connect(net, a.id, b.id));
  Object.assign(pc1.cfg, { ip: '192.168.10.11', gw: '192.168.10.1' });
  Object.assign(pc2.cfg, { ip: '192.168.10.12', gw: '192.168.10.1' });
  Object.assign(pc3.cfg, { ip: '192.168.20.11', gw: '192.168.20.1' });
  r1.cfg.ifs['Gi0/0'] = { ip: '192.168.10.1', mask: '255.255.255.0' };
  r1.cfg.ifs['Gi0/1'] = { ip: '192.168.20.1', mask: '255.255.255.0' };
  return net;
}

/** Defensive check for files the user loads (or old saved data). */
export function sanitize(raw) {
  if (!raw || !Array.isArray(raw.devices) || !Array.isArray(raw.links)) return null;
  const ids = new Set();
  const devices = raw.devices.filter((d) => d && TYPES[d.type] && typeof d.id === 'string' && !ids.has(d.id) && ids.add(d.id)).map((d) => ({
    id: d.id, type: d.type, name: String(d.name || d.id).slice(0, 16),
    x: Math.min(Math.max(+d.x || 50, 30), 670), y: Math.min(Math.max(+d.y || 50, 30), 350),
    cfg: d.type === 'pc'
      ? { ip: String(d.cfg?.ip ?? ''), mask: String(d.cfg?.mask ?? '255.255.255.0'), gw: String(d.cfg?.gw ?? '') }
      : d.type === 'router'
        ? { ifs: Object.fromEntries(Object.entries(d.cfg?.ifs || {}).filter(([p]) => TYPES.router.ports.includes(p)).map(([p, v]) => [p, { ip: String(v?.ip ?? ''), mask: String(v?.mask ?? '255.255.255.0') }])),
            routes: (Array.isArray(d.cfg?.routes) ? d.cfg.routes : []).map((r) => ({ net: String(r?.net ?? ''), mask: String(r?.mask ?? ''), via: String(r?.via ?? '') })) }
        : {},
  }));
  const taken = new Set();
  const links = raw.links.filter((l) => {
    const ok = l && Array.isArray(l.a) && Array.isArray(l.b) && ids.has(l.a[0]) && ids.has(l.b[0]) && l.a[0] !== l.b[0];
    if (!ok) return false;
    const ports = [l.a, l.b].map((e) => getDev({ devices }, e[0])).map((d, i) => TYPES[d.type].ports.includes([l.a, l.b][i][1]));
    const keys = [l.a.join('|'), l.b.join('|')];
    if (!ports.every(Boolean) || keys.some((k) => taken.has(k))) return false;
    keys.forEach((k) => taken.add(k));
    return true;
  }).map((l) => ({ a: [l.a[0], String(l.a[1])], b: [l.b[0], String(l.b[1])] }));
  const seq = { pc: 0, sw: 0, router: 0 };
  devices.forEach((d) => { seq[d.type] = Math.max(seq[d.type], parseInt(d.id.slice(d.type.length), 10) || 0); });
  return { devices, links, seq };
}
