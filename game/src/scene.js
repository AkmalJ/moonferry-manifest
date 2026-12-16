// MOONFERRY MANIFEST — scene generation and panel painting.
// Every panel is a dense night-ferry manifest plate: 60+ drawn objects,
// a cast of passengers, cargo, lanterns, buoys and a route landmark.
import { FERRYMEN, ROUTES, TELLS, rng, pick } from './data.js';

export const PW = 600, PH = 520;
const COATS = ['#e4572e', '#2e86ab', '#f2c14e', '#7fb069', '#bc4b8c', '#5e60ce', '#e07a5f', '#3d8bfd', '#9b5de5', '#00a896'];
const SKINS = ['#f2c79b', '#e8b08a', '#c98a5e', '#f6d7b0', '#a96b42', '#d99e73'];
const ALT = { '#e4572e': '#2e86ab', '#2e86ab': '#e4572e', '#f2c14e': '#bc4b8c', '#7fb069': '#f2c14e', '#bc4b8c': '#00a896', '#5e60ce': '#e07a5f', '#e07a5f': '#5e60ce', '#3d8bfd': '#9b5de5', '#9b5de5': '#3d8bfd', '#00a896': '#e4572e' };
const altOf = c => ALT[c] || '#ff5d8f';

function buildItems(crossing) {
  const r = rng(crossing.seed);
  const route = ROUTES[crossing.route];
  const items = [];
  const add = (type, x, y, o = {}) => items.push({ id: items.length, type, x, y, s: o.s || 1, c1: o.c1 || '#fff', c2: o.c2 || '#333', label: o.label || type, n: o.n || 0, flip: 1, rot: 0, hidden: false, dx: 0, dy: 0, sx: 1, sy: 1, alpha: 1, grey: false, double: false, variant: o.variant || 0, slot: o.slot !== false });
  const J = a => (r() - 0.5) * a;

  // Sky cast — composition genuinely changes per route: moon bank,
  // landmark bank and cloud field alternate, not a recolour.
  const flipBank = crossing.route % 2 === 1;
  add('moon', (flipBank ? 512 : 78) + J(18), 70 + (crossing.route % 3) * 9 + J(10), { s: 1, label: 'moon', c1: '#ffedb3', variant: crossing.leg % 4 });
  add('cloud', (flipBank ? 120 : 210) + J(28), 54 + (crossing.route % 3) * 8, { s: 1.1, label: 'cloud', c1: '#f4f8ff' });
  add('cloud', (flipBank ? 300 : 420) + J(28), 42, { s: 0.85, label: 'cloud', c1: '#f4f8ff' });
  add('cloud', (flipBank ? 64 : 520) + J(20), 116, { s: 0.68, label: 'cloud', c1: '#f4f8ff' });
  for (let i = 0; i < 3; i++) add('bird', 220 + i * 92 + J(26), 112 + ((i + crossing.route) % 2) * 36 + J(10), { label: 'gull', c1: '#dfe9ff' });
  add('landmark', flipBank ? 82 : 516, 300, { label: route.landmark + ' lamp', variant: crossing.route, c1: '#ffe95e',});
  add('shooting', 330 + J(60), 86, { label: 'shooting star', c1: '#fff6c9' });

  // Ferry structure
  add('mast', 300, 128, { label: 'mast', c1: '#4a2f1d',});
  add('flag', 300, 96, { c1: route.accent, label: 'ferry flag' });
  add('chimney', 402, 196, { label: 'chimney', c1: '#37415e',});
  add('smoke', 402, 158, { label: 'smoke rings', n: 3, c1: '#eef3ff',});
  add('wheel', 452, 238, { label: 'ship wheel', c1: '#8a5a34',});
  add('sign', 300, 174, { c1: route.trim, label: 'name board' }); // v15: raised clear of cast ears/hats
  add('bulbs', 300, 162, { label: 'lantern string', n: 9, c1: '#ffd23f',});
  add('portholes', 300, 306, { label: 'portholes', n: 5, c1: '#ffd98a',});
  add('lifering', 158, 300, { c1: '#ff6b5e', label: 'life ring' });
  add('anchor', 478, 348, { label: 'anchor', c1: '#cfd8ea',});
  add('rope', 128, 344, { label: 'rope coil', c1: '#c9a86a',});

  // Passenger cast on deck (8), BIG like the winners' casts — hats, ears,
  // scarves, species variety, shoulders nearly touching.
  const species = ['human', 'owl', 'fox', 'human', 'cat', 'human', 'frog', 'bear'];
  for (let i = 0; i < 8; i++) {
    const v = (i + crossing.route * 3) % 8; // cast order rotates per route
    add('passenger', 150 + i * 43 + J(3), 330, {
      c1: COATS[(i * 3 + crossing.leg + crossing.route) % COATS.length],
      c2: SKINS[(i + crossing.route) % SKINS.length],
      label: species[v] + ' passenger', variant: v,
      // v13: cast ~17% larger than v12 (avg s 1.25 -> 1.46), shoulders
      // overlapping like the winners' casts; heads read at 640px.
      s: 1.36 + ((i * 7 + crossing.leg) % 5) * 0.09, // v24 cast bigger vs clean houses
    });
  }
  add('cat', flipBank ? 112 : 486, 330, { c1: '#f4a259', label: 'ship cat' });
  add('umbrella', flipBank ? 438 : 206, 268, { c1: route.accent, label: 'umbrella' });
  add('telescope', flipBank ? 146 : 470, 268, { label: 'telescope', c1: '#c9973f',});

  // Cargo
  for (let i = 0; i < 4; i++) add('crate', 92 + (i % 2) * 44, 330 - Math.floor(i / 2) * 40, { c1: ['#b07d4f', '#96683e', '#c08d57', '#8a5a34'][i], label: 'cargo crate' });
  for (let i = 0; i < 3; i++) add('barrel', 500 + i * 34, 330, { c1: ['#8a5a34', '#a06a3c', '#7c4f2c'][i], label: 'barrel' });
  add('sack', 140, 330, { c1: '#c9b18c', label: 'mail sack' });
  add('sack', 462, 330, { c1: '#a8b58a', label: 'grain sack' });
  add('lampPost', 52, 330, { label: 'dock lantern', c1: '#ffd98a',});
  add('dockCrate', 548, 452, { c1: '#96683e', label: 'dock crate' });

  // Water cast
  for (let i = 0; i < 3; i++) add('buoy', 110 + i * 190 + J(24), 428 + (i % 2) * 36, { c1: ['#ff6b5e', '#ffd23f', '#4dd8ff'][i], label: 'buoy' });
  add('fish', 238 + J(40), 462, { c1: '#7fd8e8', label: 'jumping fish' });
  add('fish', 420 + J(40), 486, { c1: '#ffb3c7', label: 'jumping fish', s: 0.8 });
  add('reeds', 36, 500, { label: 'reeds', c1: '#2f7d5a',});
  add('reeds', 564, 500, { label: 'reeds', c1: '#2f7d5a',});
  add('reflection', flipBank ? 512 : 78, 392, { label: 'moon reflection', c1: '#ffeec2' });
  add('bunting', 300, 118, { label: 'bunting flags', n: 8, c1: '#ff5d8f' });
  add('starCluster', flipBank ? 150 : 452, 62, { label: 'bright stars', n: 5, c1: '#fff8d6' });
  add('deckLamps', 300, 322, { label: 'deck lanterns', n: 4, c1: '#ffd98a' });
  // Non-slot depth dressing: foreground/background cast that fills sky,
  // deck edges and water without ever becoming a difference.
  add('cloud', 96 + J(16), 150, { s: 0.55, label: 'cloud', c1: '#dbe7ff', slot: false });
  add('cloud', 500 + J(16), 176, { s: 0.5, label: 'cloud', c1: '#dbe7ff', slot: false });
  for (let i = 0; i < 4; i++) add('bird', 120 + i * 118 + J(30), 196 + (i % 2) * 22, { label: 'gull', c1: '#bcd2ff', slot: false });
  add('barrel', 66, 330, { c1: '#6e4520', label: 'barrel', slot: false });
  add('sack', 532, 330, { c1: '#b58a5a', label: 'mail sack', slot: false });
  add('crate', 548, 330, { c1: '#7c4f2c', label: 'cargo crate', slot: false });
  for (let i = 0; i < 4; i++) add('buoy', 58 + i * 162 + J(20), 486 - (i % 2) * 26, { c1: ['#ff5d8f', '#4dd8ff', '#ffd23f', '#8dff6a'][i], label: 'buoy', slot: false, s: 0.8 });
  add('fish', 150 + J(30), 502, { c1: '#ffd23f', label: 'jumping fish', s: 0.7, slot: false });
  add('fish', 500 + J(24), 446, { c1: '#8dff6a', label: 'jumping fish', s: 0.65, slot: false });
  // Route composition: the ferry itself sits differently on every route —
  // shifted, lowered, stretched or narrowed — so panels differ in layout,
  // not just palette. Hull is drawn with the same transform (drawPanel).
  // v13: heading itself flips on odd routes (bow faces the other bank)
  // and offsets widen — composition differs by route at a glance, not
  // by palette. Mirror is baked into item x + it.mirror so diff coords,
  // click targets and tell flips all stay truthful.
  const LAYOUTS = [
    { dx: 0, dy: 0, sx: 1, flip: false },     // harbour: centred, classic
    { dx: -34, dy: 14, sx: 0.92, flip: true },// ember: low, left, reversed
    { dx: -8, dy: -14, sx: 0.98, flip: false },// glacier: raised, wide
    { dx: 0, dy: 22, sx: 0.88, flip: true },  // canal: low under arch, reversed
    { dx: -24, dy: -16, sx: 0.95, flip: false },// rosewater: raised, left
    { dx: -12, dy: 8, sx: 0.97, flip: true }, // starfall: reversed
  ];
  const layout = LAYOUTS[crossing.route];
  const FERRY = ['mast', 'flag', 'chimney', 'smoke', 'wheel', 'sign', 'bulbs', 'portholes', 'lifering', 'anchor', 'rope', 'passenger', 'cat', 'umbrella', 'telescope', 'crate', 'barrel', 'sack', 'deckLamps', 'bunting'];
  for (const it of items) {
    if (!FERRY.includes(it.type)) continue;
    it.x = 300 + (it.x - 300) * layout.sx + layout.dx;
    if (layout.flip) { it.x = PW - it.x; it.mirror = true; }
    it.y += layout.dy;
  }
  return { items, route, layout };
}

const TELL_PHRASE = {
  recoloured: l => `the ${l} changed colour`,
  vanished: l => `the ${l} vanished`,
  swapped: l => `the ${l} swapped places`,
  turned: l => `the ${l} turned around`,
  counted: l => `the ${l} count changed`,
  mirrored: l => `the ${l} mirrored`,
  moved: l => `the ${l} moved along`,
  inverted: l => `the ${l} flipped upside down`,
  enlarged: l => `the ${l} grew larger`,
  shrunk: l => `the ${l} shrank smaller`,
  faded: l => `the ${l} faded pale`,
  tilted: l => `the ${l} tilted over`,
  lifted: l => `the ${l} floated up`,
  doubled: l => `the ${l} was painted twice`,
  stretched: l => `the ${l} stretched taller`,
  greyed: l => `the ${l} lost its colour`,
  patterned: l => `the ${l} gained a pattern`,
  shaped: l => `the ${l} changed shape`,
  lit: l => `the ${l} was lit`,
  toppled: l => `the ${l} toppled over`,
};
export const phraseFor = (tell, label) => TELL_PHRASE[tell](label);

// One real visible transform per tell kind — shared by generation and by
// the codex proof cards, so the codex shows exactly what the game does.
export function applyTell(it, tell, k = 0) {
  if (tell === 'recoloured') it.c1 = altOf(it.c1);
  else if (tell === 'vanished') it.hidden = true;
  else if (tell === 'turned' || tell === 'mirrored') it.flip = -1;
  else if (tell === 'counted') it.n = Math.max(1, (it.n || 3) + (k % 2 ? 1 : -1));
  else if (tell === 'moved') it.dx = it.x < PW / 2 ? 40 : -40;
  else if (tell === 'inverted') it.rot = Math.PI;
  else if (tell === 'enlarged') { it.sx = 1.5; it.sy = 1.5; }
  else if (tell === 'shrunk') { it.sx = 0.6; it.sy = 0.6; }
  else if (tell === 'faded') it.alpha = 0.32;
  else if (tell === 'tilted') it.rot = 0.42;
  else if (tell === 'lifted') it.dy = -38;
  else if (tell === 'doubled') it.double = true;
  else if (tell === 'stretched') { it.sx = 0.82; it.sy = 1.55; }
  else if (tell === 'greyed') it.grey = true;
  else if (tell === 'patterned') it.pattern = true;
  else if (tell === 'shaped') { it.sx = 0.68; it.sy = 1.34; }
  else if (tell === 'lit') it.lit = true;
  else if (tell === 'toppled') { it.rot = 1.28; it.dy = 12; }
  if (it.type === 'moon' && tell !== 'vanished') it.variant = (it.variant + 1) % 4;
}

export function buildCrossing(crossing) {
  const { items, route, layout } = buildItems(crossing);
  const r = rng(crossing.seed * 7 + 13);
  const slots = items.filter(i => i.slot);
  // the culprit's signature tells dominate (5+5 of 18) so evidence dots
  // genuinely point at the forger; the other six kinds share the rest.
  // Each tell is matched to an item it visibly changes: counted needs a
  // countable group, turned/mirrored needs an asymmetric silhouette.
  const signs = FERRYMEN[crossing.culprit].signs;
  const others = TELLS.map(t => t.id).filter(id => !signs.includes(id));
  // rotate the 8 non-signature slots through all 18 other kinds so every
  // one of the 20 kinds genuinely occurs across the 72 crossings.
  const rot = (crossing.index * 5) % others.length;
  const rotated = others.map((_, i) => others[(rot + i) % others.length]);
  const tellList = [
    ...Array(5).fill(signs[0]), ...Array(5).fill(signs[1]),
    ...rotated.slice(0, 8),
  ];
  const GROUPS = ['bulbs', 'portholes', 'smoke', 'bunting', 'starCluster', 'deckLamps'];
  const ASYM = ['passenger', 'cat', 'flag', 'bird', 'fish', 'umbrella', 'telescope', 'landmark', 'sign', 'lampPost', 'moon', 'shooting'];
  const pool = slots.map(i => i.id);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const restrict = t => t === 'counted' ? 0 : (t === 'turned' || t === 'mirrored') ? 1 : 2;
  const YOFF0 = { passenger: -54, crate: -20, dockCrate: -20, barrel: -21, sack: -18, cat: -26, lampPost: -40, reeds: -42, umbrella: -18, telescope: -6, chimney: -10, anchor: -6, buoy: -6, bunting: 6, deckLamps: -8 };
  const centre = id => ({ x: items[id].x, y: items[id].y + (YOFF0[items[id].type] || 0) });
  const picked = [];
  const pairs = [...tellList].sort((a, b) => restrict(a) - restrict(b)).map(tell => {
    const ok = id => {
      const type = items[id].type;
      // keep diff centres out of the panel ribbon zone (top-left label)
      // and fully inside the plate: marker ring + badge must never clip
      // the frame edge (Starfall's right-shifted barrels sat at x≈593).
      const cc = centre(id);
      if (cc.x < 316 && cc.y < 54) return false;
      if (cc.x < 50 || cc.x > PW - 50 || cc.y < 46 || cc.y > PH - 34) return false;
      if (tell === 'moved' && (cc.x < 92 || cc.x > PW - 92)) return false;
      if (tell === 'doubled' && cc.x > PW - 92) return false;
      if (tell === 'lifted' && cc.y < 92) return false;
      if (tell === 'counted') return GROUPS.includes(type);
      if (tell === 'turned' || tell === 'mirrored') return ASYM.includes(type);
      // shape/opacity tells need a single solid object, not a group field
      if (tell === 'patterned') return ['passenger', 'crate', 'sack', 'umbrella', 'lifering', 'buoy', 'barrel'].includes(type);
      if (tell === 'lit') return ['lampPost', 'deckLamps', 'bulbs', 'portholes', 'landmark', 'moon', 'sign'].includes(type);
      if (tell === 'toppled') return ['crate', 'barrel', 'sack', 'lampPost', 'umbrella', 'telescope', 'passenger', 'dockCrate'].includes(type);
      if (['enlarged', 'shrunk', 'faded', 'tilted', 'lifted', 'doubled', 'stretched', 'greyed', 'shaped'].includes(tell))
        return !GROUPS.includes(type) && !['reflection', 'mast', 'landmark'].includes(type);
      return true;
    };
    const spaced = (id, min) => picked.every(p => Math.hypot(centre(id).x - centre(p).x, centre(id).y - centre(p).y) >= min);
    let idx = -1;
    for (const min of [76, 68, 60, 52]) { idx = pool.findIndex(id => ok(id) && spaced(id, min)); if (idx >= 0) break; }
    if (idx < 0) idx = pool.findIndex(ok);
    if (idx < 0) idx = pool.findIndex(id => { const c = centre(id); return c.x >= 50 && c.x <= PW - 50; });
    if (idx < 0) idx = 0;
    const [id] = pool.splice(idx, 1);
    picked.push(id);
    return { id, tell };
  });
  for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
  const chosen = pairs.map(p => p.id);

  const right = items.map(i => ({ ...i }));
  const YOFF = { passenger: -54, crate: -20, dockCrate: -20, barrel: -21, sack: -18, cat: -26, lampPost: -40, reeds: -42, umbrella: -18, telescope: -6, chimney: -10, anchor: -6, lifering: 0, buoy: -6, fish: 0, bunting: 6, deckLamps: -8 };
  const diffs = pairs.map(({ id, tell }, k) => {
    const it = right[id];
    if (tell === 'swapped') {
      const other = right.find(o => o.type === it.type && o.id !== it.id && !chosen.includes(o.id) && o.x >= 50 && o.x <= PW - 50)
        || right[chosen[(k + 5) % chosen.length]];
      const tx = it.x; it.x = other.x; other.x = tx;
      if (it.type === 'moon') it.variant = (it.variant + 1) % 4;
    } else applyTell(it, tell, k);
    return { id, tell, type: it.type, label: it.label, phrase: TELL_PHRASE[tell](it.label), x: it.x + (it.dx || 0), y: it.y + (it.dy || 0) + (YOFF[it.type] || 0), r: 38 };
  });
  // swapped partners moved too: refresh diff coords from right items
  diffs.forEach(d => { const it = right[d.id]; d.x = it.x + (it.dx || 0); d.y = it.y + (it.dy || 0) + (YOFF[it.type] || 0); });
  return { route, layout, left: items, right, diffs };
}

// ---------- painting helpers ----------
const OUT = 'rgba(7,10,32,0.96)';
function rr(g, x, y, w, h, rad) { g.beginPath(); g.roundRect(x, y, w, h, rad); }
function circ(g, x, y, rad, fill, stroke = true) { g.beginPath(); g.arc(x, y, rad, 0, 7); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke(); } }
function gloss(g, x, y, w, h) { g.save(); g.globalAlpha = 0.18; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, w, h, -0.5, 0, 7); g.fill(); g.restore(); }
function shadow(g, x, y, w) { g.save(); g.globalAlpha = 0.20; g.fillStyle = '#060a24'; g.beginPath(); g.ellipse(x, y, w, w * 0.20, 0, 0, 7); g.fill(); g.restore(); }

export function drawBackdrop(g, route, seed, t) {
  // v24 DRASTIC CLEAN ARCHITECTURE: one readable row of tall harbour
  // houses behind the ferry (flat volumetric faces, gridded lit windows,
  // stepped/gabled roofs), a stone quay, and calm water. The old stacked
  // hills/village/set-piece/foreground clutter is retired below the
  // return: rank 254 said visual class, not depth, was the gap, and the
  // benchmark lesson is clean architecture + neat HUD, not more layers.
  const sky2 = g.createLinearGradient(0, 0, 0, 342);
  sky2.addColorStop(0, route.sky[0]); sky2.addColorStop(0.62, route.sky[1]); sky2.addColorStop(1, route.sky[2]);
  g.fillStyle = sky2; g.fillRect(0, 0, PW, 342);
  const sr2 = rng(seed * 41 + 7);
  for (let i = 0; i < 38; i++) {
    g.globalAlpha = 0.3 + sr2() * 0.6; g.fillStyle = '#fff8d6';
    g.beginPath(); g.arc(sr2() * PW, sr2() * 150, 0.7 + sr2() * 1.5, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  // harbour house row: seven tall faces, route palette, volumetric side
  const PALETTES = [
    ['#31517d', '#8c3b34', '#c9862b', '#3d6b5e', '#7d3158', '#2e5e7e', '#96683e'],
    ['#6b2d3a', '#a85a2e', '#4a3a5e', '#8c3b34', '#31517d', '#7a4a2e', '#5e2d4e'],
    ['#2e5e7e', '#7fb3d5', '#31517d', '#4a7d9e', '#8c5a7d', '#3d6b8e', '#5e8eb0'],
    ['#1e4d3f', '#7d3158', '#b96a1e', '#31517d', '#2e6b4f', '#8c2f39', '#3d5e4e'],
    ['#8c3b5e', '#c96a7d', '#5e3a6b', '#a63d5c', '#31517d', '#b96a4a', '#6b2d4e'],
    ['#3a2d6b', '#5e60ce', '#2d3a7d', '#6b3a8c', '#31517d', '#4a2d8c', '#2e5e7e'],
  ];
  const pal = PALETTES[route.landmark === 'lighthouse' ? 0 : route.landmark === 'windmill' ? 1 : route.landmark === 'dome' ? 2 : route.landmark === 'bridge' ? 3 : route.landmark === 'pagoda' ? 4 : 5];
  const hr = rng(seed * 53 + 11);
  let hx = -6;
  for (let i = 0; i < 7; i++) {
    const w = 82 + ((i * 37 + seed) % 3) * 7, h = 178 + ((i * 53 + seed * 7) % 5) * 17, top = 342 - h;
    const wall = pal[i % pal.length];
    // volumetric side face (right strip, darker) + main face
    g.fillStyle = shade(wall, -38); g.fillRect(hx + w - 13, top + 8, 13, h - 8);
    g.fillStyle = wall; g.fillRect(hx, top, w - 13, h);
    g.strokeStyle = 'rgba(5,8,30,0.95)'; g.lineWidth = 3;
    g.strokeRect(hx, top, w, h);
    g.beginPath(); g.moveTo(hx + w - 13, top + 8); g.lineTo(hx + w - 13, 342); g.stroke();
    // roof: gabled / stepped / flat by house, route trim
    g.fillStyle = shade(wall, -52); g.strokeStyle = 'rgba(5,8,30,0.95)'; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath();
    if (i % 3 === 0) { g.moveTo(hx - 4, top); g.lineTo(hx + w / 2, top - 34); g.lineTo(hx + w + 4, top); }
    else if (i % 3 === 1) { g.moveTo(hx - 3, top); g.lineTo(hx + 12, top); g.lineTo(hx + 12, top - 15); g.lineTo(hx + w - 25, top - 15); g.lineTo(hx + w - 25, top - 29); g.lineTo(hx + w - 13, top - 29); g.lineTo(hx + w - 13, top); g.lineTo(hx + w + 3, top); }
    else { g.moveTo(hx - 4, top); g.lineTo(hx + 16, top - 22); g.lineTo(hx + w - 29, top - 22); g.lineTo(hx + w + 4, top); }
    g.closePath(); g.fill(); g.stroke();
    // chimney on some roofs
    if (i % 2 === 0) { g.fillStyle = shade(wall, -30); g.fillRect(hx + w - 34, top - 38, 11, 24); g.strokeRect(hx + w - 34, top - 38, 11, 24); }
    // gridded windows: lit warm or dark glass, white frame, neat rows
    const cols = 3, rows = Math.floor((h - 58) / 34);
    for (let ry = 0; ry < rows; ry++) for (let cx2 = 0; cx2 < cols; cx2++) {
      const wx = hx + 10 + cx2 * ((w - 36) / cols), wy = top + 16 + ry * 34;
      const lit = hr() > 0.38;
      g.fillStyle = lit ? '#ffd98a' : 'rgba(16,24,58,0.92)';
      g.fillRect(wx, wy, 15, 21);
      g.strokeStyle = 'rgba(253,243,216,0.9)'; g.lineWidth = 2; g.strokeRect(wx, wy, 15, 21);
      g.beginPath(); g.moveTo(wx + 7.5, wy); g.lineTo(wx + 7.5, wy + 21); g.stroke();
      if (lit) { g.fillStyle = 'rgba(255,243,196,0.9)'; g.fillRect(wx + 2, wy + 2, 5, 8); }
    }
    // arched door + step
    const dx2 = hx + w / 2 - 20;
    g.fillStyle = shade(wall, -46); g.strokeStyle = 'rgba(5,8,30,0.95)'; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(dx2, 342); g.lineTo(dx2, 312); g.arc(dx2 + 11, 312, 11, Math.PI, 0); g.lineTo(dx2 + 22, 342); g.closePath(); g.fill(); g.stroke();
    circ(g, dx2 + 17, 326, 2.2, '#ffd98a', false);
    hx += w + 2;
  }
  // stone quay wall under the houses
  g.fillStyle = '#2a3049'; g.fillRect(0, 330, PW, 16);
  g.strokeStyle = 'rgba(5,8,30,0.9)'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(0, 330); g.lineTo(PW, 330); g.moveTo(0, 346); g.lineTo(PW, 346); g.stroke();
  g.strokeStyle = 'rgba(190,205,240,0.28)'; g.lineWidth = 1.6;
  for (let x = 18; x < PW; x += 46) { g.beginPath(); g.moveTo(x, 331); g.lineTo(x, 345); g.stroke(); }
  g.fillStyle = 'rgba(255,217,138,0.85)'; g.fillRect(0, 328, PW, 3);
  // calm water: gradient, window reflection columns, neat wave arcs
  const wat2 = g.createLinearGradient(0, 346, 0, PH);
  wat2.addColorStop(0, route.water[0]); wat2.addColorStop(1, route.water[1]);
  g.fillStyle = wat2; g.fillRect(0, 346, PW, PH - 346);
  const wr2 = rng(seed * 61 + 3);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 14 + wr2() * (PW - 28), len = 14 + wr2() * 42;
    g.strokeStyle = `rgba(255,217,138,${0.13 + wr2() * 0.17})`; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, 350); g.lineTo(x + (wr2() - 0.5) * 5, 350 + len); g.stroke();
  }
  for (let row = 0; row < 6; row++) {
    const y = 372 + row * 26;
    for (let i = 0; i < 8; i++) {
      const x = ((i * 79 + row * 41 + Math.sin(t * 0.7 + row) * 4) % (PW + 40)) - 20;
      g.strokeStyle = `rgba(190,230,255,${0.15 + row * 0.028})`; g.lineWidth = 2.6;
      g.beginPath(); g.arc(x, y, 14, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    }
  }
  g.restore();
  return;
  const sky = g.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, route.sky[0]); sky.addColorStop(0.6, route.sky[1]); sky.addColorStop(1, route.sky[2]);
  g.fillStyle = sky; g.fillRect(0, 0, PW, 340);
  const r = rng(seed);
  // painted sky: broad translucent brush dabs in route accent / warm /
  // cool, seeded so both manifests share the exact same painting.
  const dab = rng(seed * 7 + 1);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = dab() * PW, y = dab() * 320, len = 26 + dab() * 74;
    g.strokeStyle = [route.accent, '#ffe9b8', '#7fa8e0', route.sky[2]][i % 4];
    g.globalAlpha = 0.025 + dab() * 0.04; g.lineWidth = 3 + dab() * 6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (dab() - 0.5) * 9); g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
  for (let i = 0; i < 110; i++) { const x = r() * PW, y = r() * 300, s = r() * 1.8 + 0.6; g.globalAlpha = 0.35 + r() * 0.65; g.fillStyle = '#fff8d6'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // aurora ribbons in the route accent — a named depth layer per route
  for (let band = 0; band < 3; band++) {
    g.save(); g.globalAlpha = 0.085 - band * 0.02; g.fillStyle = route.accent;
    g.beginPath(); g.moveTo(-20, 118 + band * 34);
    for (let x = -20; x <= PW + 20; x += 40) g.lineTo(x, 96 + band * 34 + Math.sin(x * 0.012 + seed + band * 1.7) * 26);
    for (let x = PW + 20; x >= -20; x -= 40) g.lineTo(x, 140 + band * 34 + Math.sin(x * 0.012 + seed + band * 1.7) * 26);
    g.closePath(); g.fill(); g.restore();
  }
  // far ridge (extra depth layer) + distant hills + pine silhouettes
  g.fillStyle = route.hill; g.globalAlpha = 0.30;
  g.beginPath(); g.moveTo(0, 340);
  for (let x = 0; x <= PW; x += 34) g.lineTo(x, 252 + Math.sin(x * 0.016 + seed * 2.3) * 30 + Math.sin(x * 0.05 + seed) * 8);
  g.lineTo(PW, 340); g.closePath(); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,240,200,0.20)'; g.lineWidth = 2;
  g.beginPath();
  for (let x = 0; x <= PW; x += 34) { const y = 252 + Math.sin(x * 0.016 + seed * 2.3) * 30 + Math.sin(x * 0.05 + seed) * 8; x ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  g.fillStyle = route.hill; g.globalAlpha = 0.55;
  g.beginPath(); g.moveTo(0, 340);
  for (let x = 0; x <= PW; x += 40) g.lineTo(x, 292 + Math.sin(x * 0.02 + seed) * 22);
  g.lineTo(PW, 340); g.closePath(); g.fill(); g.globalAlpha = 1;
  g.fillStyle = 'rgba(8,16,40,0.8)';
  for (let i = 0; i < 14; i++) { const x = 12 + i * 44 + (r() - 0.5) * 12, h = 26 + r() * 22; g.beginPath(); g.moveTo(x, 340 - h); g.lineTo(x - 9, 340); g.lineTo(x + 9, 340); g.closePath(); g.fill(); }
  // v14: BIG route landmark silhouette on one bank — the route reads
  // from the scene itself, not just palette (edges, cast stays clear).
  {
    const lx = (seed % 2) ? 52 : PW - 52, base = 342;
    g.save(); g.fillStyle = 'rgba(7,12,36,0.88)'; g.strokeStyle = 'rgba(7,12,36,0.88)';
    if (route.landmark === 'lighthouse') {
      g.beginPath(); g.moveTo(lx - 26, base); g.lineTo(lx - 15, base - 168); g.lineTo(lx + 15, base - 168); g.lineTo(lx + 26, base); g.closePath(); g.fill();
      g.fillStyle = '#ff6b5e'; g.fillRect(lx - 20, base - 128, 40, 20); g.fillRect(lx - 23, base - 66, 46, 20);
      const beam = g.createLinearGradient(lx, base - 182, lx + (lx < 300 ? 260 : -260), base - 140);
      beam.addColorStop(0, 'rgba(255,233,94,0.34)'); beam.addColorStop(1, 'rgba(255,233,94,0)');
      g.fillStyle = beam; g.beginPath(); g.moveTo(lx, base - 186);
      g.lineTo(lx + (lx < 300 ? 260 : -260), base - 168); g.lineTo(lx + (lx < 300 ? 260 : -260), base - 112); g.closePath(); g.fill();
      circ(g, lx, base - 182, 13, '#ffe95e', false);
    } else if (route.landmark === 'windmill') {
      g.beginPath(); g.moveTo(lx - 30, base); g.lineTo(lx - 13, base - 138); g.lineTo(lx + 13, base - 138); g.lineTo(lx + 30, base); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,233,201,0.92)'; g.lineWidth = 7; g.lineCap = 'round';
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6; g.beginPath(); g.moveTo(lx, base - 152); g.lineTo(lx + Math.cos(a) * 58, base - 152 + Math.sin(a) * 58); g.stroke(); }
      circ(g, lx, base - 152, 9, '#ffd98a', false);
    } else if (route.landmark === 'dome') {
      g.fillRect(lx - 44, base - 74, 88, 74);
      g.fillStyle = '#d9edf9'; g.beginPath(); g.arc(lx, base - 74, 46, Math.PI, 0); g.fill();
      g.strokeStyle = '#aee9ff'; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(lx + 10, base - 108); g.lineTo(lx + (lx < 300 ? 62 : -62), base - 158); g.stroke();
      g.fillStyle = '#ffe95e'; for (const wx of [-26, 0, 26]) g.fillRect(lx + wx - 6, base - 44, 12, 16);
    } else if (route.landmark === 'bridge') {
      g.lineWidth = 17; g.beginPath(); g.arc(300, 430, 318, Math.PI * 1.16, Math.PI * 1.84); g.stroke();
      g.lineWidth = 6; for (let k = -4; k <= 4; k++) { const bx = 300 + k * 62; g.beginPath(); g.moveTo(bx, 150 + Math.abs(k) * 17); g.lineTo(bx, 232 + Math.abs(k) * 8); g.stroke(); }
      for (let k = -4; k <= 4; k++) circ(g, 300 + k * 62, 146 + Math.abs(k) * 17, 6, '#ffd98a', false);
    } else if (route.landmark === 'pagoda') {
      for (let tier = 0; tier < 4; tier++) {
        const w = 96 - tier * 19, yy = base - tier * 44;
        g.fillStyle = 'rgba(7,12,36,0.9)'; g.fillRect(lx - w / 3, yy - 36, (w * 2) / 3, 36);
        g.fillStyle = '#c94f72'; g.beginPath(); g.moveTo(lx - w / 2 - 8, yy - 34);
        g.quadraticCurveTo(lx, yy - 58, lx + w / 2 + 8, yy - 34); g.quadraticCurveTo(lx, yy - 44, lx - w / 2 - 8, yy - 34); g.fill();
        g.fillStyle = '#ffd98a'; g.fillRect(lx - 7, yy - 26, 14, 18);
      }
    } else {
      g.lineWidth = 13; g.lineCap = 'round';
      g.beginPath(); g.moveTo(lx, base); g.lineTo(lx, base - 196); g.lineTo(lx + (lx < 300 ? 128 : -128), base - 196); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.moveTo(lx + (lx < 300 ? 96 : -96), base - 196); g.lineTo(lx + (lx < 300 ? 96 : -96), base - 138); g.stroke();
      g.fillStyle = '#b07d4f'; g.fillRect(lx + (lx < 300 ? 74 : -118), base - 138, 44, 36);
      circ(g, lx, base - 196, 8, '#ff5d8f', false);
    }
    g.restore();
  }
  // shoreline village: lit windows along both banks
  for (let i = 0; i < 11; i++) {
    const x = 8 + i * 56 + (r() - 0.5) * 14, w = 30 + r() * 16, h = 20 + r() * 26;
    const far = x > 110 && x < 490;
    g.fillStyle = far ? 'rgba(18,28,66,0.55)' : 'rgba(12,20,52,0.92)'; g.fillRect(x, 340 - h, w, h);
    g.beginPath(); g.moveTo(x - 3, 340 - h); g.lineTo(x + w / 2, 340 - h - 12); g.lineTo(x + w + 3, 340 - h); g.closePath(); g.fill();
    g.fillStyle = '#ffd98a';
    for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 3; wx++)
      if (r() > 0.35) g.fillRect(x + 5 + wx * (w / 3), 340 - h + 6 + wy * 11, 5, 6);
  }
  // v19 route set-pieces on both banks: crisp silhouettes with lit
  // details, so each route has its own place, not only its own palette.
  // Backdrop only (identical on both manifests), edges only (cast clear).
  {
    const sr = rng(seed * 29 + 8), base = 342;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const bankHouse = (x, w, h, roof, wall) => {
      g.fillStyle = wall; g.strokeStyle = 'rgba(5,8,30,0.9)'; g.lineWidth = 2.2;
      g.fillRect(x, base - h, w, h); g.strokeRect(x, base - h, w, h);
      g.fillStyle = roof; g.beginPath();
      g.moveTo(x - 5, base - h); g.lineTo(x + w / 2, base - h - 20); g.lineTo(x + w + 5, base - h);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffd98a';
      for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 3; wx++)
        if (sr() > 0.28) g.fillRect(x + 7 + wx * (w / 3), base - h + 9 + wy * 17, 6, 8);
    };
    if (route.landmark === 'lighthouse') { // harbour warehouses + chimneys
      bankHouse(4, 72, 88, '#8c3b34', 'rgba(24,30,66,0.96)');
      bankHouse(524, 72, 96, '#31517d', 'rgba(20,26,60,0.96)');
      g.fillStyle = '#241a30';
      g.fillRect(58, base - 140, 13, 48); g.fillRect(532, base - 148, 13, 48);
      for (const cx of [64, 538]) for (let i = 0; i < 3; i++) {
        g.fillStyle = `rgba(240,240,250,${0.62 - i * 0.14})`;
        g.strokeStyle = 'rgba(180,196,230,0.65)'; g.lineWidth = 1.8;
        g.beginPath(); g.arc(cx + i * 9, base - 154 - i * 15, 8 + i * 3.4, 0, 7); g.fill(); g.stroke();
      }
    } else if (route.landmark === 'windmill') { // marsh stilt huts + reed fans
      for (const x of [18, 512]) {
        g.strokeStyle = '#3a2418'; g.lineWidth = 5;
        for (const dx of [8, 34, 60]) { g.beginPath(); g.moveTo(x + dx, base); g.lineTo(x + dx, base - 34); g.stroke(); }
        bankHouse(x, 70, 68, '#a86a35', 'rgba(54,30,38,0.96)');
      }
      g.strokeStyle = '#c98a4a'; g.lineWidth = 3.4;
      for (const bx of [4, 492]) for (let i = 0; i < 12; i++) {
        const x = bx + i * 9, h = 48 + ((i * 29) % 42);
        g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + 8, base - h * 0.62, x + 18, base - h); g.stroke();
        g.fillStyle = '#7a4a2e'; g.beginPath(); g.ellipse(x + 18, base - h, 3.4, 8, 0.35, 0, 7); g.fill();
      }
    } else if (route.landmark === 'dome') { // glacier peaks + ice shards
      for (const [x, w, h] of [[-18, 150, 118], [468, 154, 132], [86, 76, 72], [438, 72, 66]]) {
        const ig = g.createLinearGradient(x, base - h, x + w, base);
        ig.addColorStop(0, '#f2fbff'); ig.addColorStop(0.55, '#a8d4ee'); ig.addColorStop(1, '#527fa8');
        g.fillStyle = ig; g.strokeStyle = 'rgba(8,22,52,0.85)'; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(x, base); g.lineTo(x + w * 0.38, base - h);
        g.lineTo(x + w * 0.58, base - h * 0.58); g.lineTo(x + w * 0.76, base - h * 0.82);
        g.lineTo(x + w, base); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(x + w * 0.38, base - h); g.lineTo(x + w * 0.48, base - 12); g.stroke();
      }
    } else if (route.landmark === 'bridge') { // canal gabled townhouses
      bankHouse(2, 54, 98, '#7d3158', 'rgba(18,48,42,0.96)');
      bankHouse(58, 48, 76, '#b96a1e', 'rgba(24,58,48,0.96)');
      bankHouse(494, 48, 80, '#31517d', 'rgba(18,48,42,0.96)');
      bankHouse(544, 54, 104, '#8c2f39', 'rgba(24,58,48,0.96)');
      g.strokeStyle = 'rgba(150,235,175,0.72)'; g.lineWidth = 3;
      for (const bx of [112, 486]) for (let i = 0; i < 7; i++) {
        const x = bx + (i - 3) * 7;
        g.beginPath(); g.moveTo(x, base - 112); g.quadraticCurveTo(x + 10, base - 62, x + 2, base - 18); g.stroke();
      }
    } else if (route.landmark === 'pagoda') { // rosewater torii + cherry tree
      g.fillStyle = '#a63d5c'; g.strokeStyle = 'rgba(40,8,28,0.9)'; g.lineWidth = 2.4;
      g.fillRect(18, base - 132, 13, 132); g.fillRect(82, base - 132, 13, 132);
      g.beginPath(); g.moveTo(2, base - 140); g.quadraticCurveTo(56, base - 158, 110, base - 140);
      g.lineTo(104, base - 124); g.quadraticCurveTo(56, base - 138, 8, base - 124); g.closePath(); g.fill(); g.stroke();
      g.fillRect(12, base - 98, 88, 10); g.strokeRect(12, base - 98, 88, 10);
      g.strokeStyle = '#3a2030'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(552, base); g.quadraticCurveTo(540, base - 58, 516, base - 88); g.stroke();
      g.beginPath(); g.moveTo(548, base - 48); g.quadraticCurveTo(568, base - 76, 590, base - 84); g.stroke();
      for (const [x, y, rad] of [[512, base - 104, 34], [552, base - 124, 40], [590, base - 98, 30]]) {
        g.fillStyle = '#f2a7c3'; g.strokeStyle = 'rgba(90,24,58,0.75)'; g.lineWidth = 2.2;
        g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,240,246,0.85)';
        for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x - rad / 2 + sr() * rad, y - rad / 2 + sr() * rad, 3.2, 0, 7); g.fill(); }
      }
    } else { // starfall crystal groves + comet observatory
      for (const [x, h] of [[18, 104], [58, 70], [96, 48], [492, 58], [528, 112], [566, 76]]) {
        const cg3 = g.createLinearGradient(x, base - h, x + 30, base);
        cg3.addColorStop(0, '#e6dcff'); cg3.addColorStop(0.55, '#9b7bff'); cg3.addColorStop(1, '#46308f');
        g.fillStyle = cg3; g.strokeStyle = 'rgba(18,10,52,0.9)'; g.lineWidth = 2.3;
        g.beginPath(); g.moveTo(x, base); g.lineTo(x + 15, base - h); g.lineTo(x + 31, base); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x + 15, base - h); g.lineTo(x + 17, base - 8); g.stroke();
      }
      g.strokeStyle = '#ffe95e'; g.lineWidth = 3;
      g.beginPath(); g.arc(112, base - 118, 22, Math.PI * 0.15, Math.PI * 1.45); g.stroke();
      circ(g, 112, base - 118, 5, '#ffe95e', false);
    }
    g.restore();
  }
  // v16: lit-window reflection columns under the shoreline village and
  // a snow-lit crest on the far ridge — far bank gains its own depth.
  g.strokeStyle = 'rgba(234,247,255,0.42)'; g.lineWidth = 3.2; g.lineCap = 'round';
  g.beginPath();
  for (let x = 0; x <= PW; x += 34) { const y = 250 + Math.sin(x * 0.016 + seed * 2.3) * 30 + Math.sin(x * 0.05 + seed) * 8; x ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  // sparkle crosses in the sky field
  g.strokeStyle = 'rgba(255,248,214,0.8)'; g.lineWidth = 1.8; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = r() * PW, y = r() * 250, s = 3 + r() * 4;
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke();
  }
  const wat = g.createLinearGradient(0, 340, 0, PH);
  wat.addColorStop(0, route.water[0]); wat.addColorStop(1, route.water[1]);
  g.fillStyle = wat; g.fillRect(0, 340, PW, PH - 340);
  // v16 lit-window reflection columns under the shoreline village
  g.save(); g.lineCap = 'round';
  const vr = rng(seed * 23 + 6);
  for (let i = 0; i < 22; i++) {
    const x = 16 + vr() * (PW - 32), len = 16 + vr() * 34;
    g.strokeStyle = `rgba(255,217,138,${0.16 + vr() * 0.16})`; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(x, 344); g.lineTo(x + (vr() - 0.5) * 6, 344 + len); g.stroke();
  }
  g.restore();
  // v15 depth: shoreline mist + window-light reflections pull the far
  // bank behind the ferry instead of leaving it on the same flat plane.
  for (let band = 0; band < 2; band++) {
    const my = 322 + band * 13, mist = g.createLinearGradient(0, my - 8, 0, my + 8);
    mist.addColorStop(0, 'rgba(220,232,255,0)');
    mist.addColorStop(0.5, `rgba(220,232,255,${0.075 - band * 0.025})`);
    mist.addColorStop(1, 'rgba(220,232,255,0)');
    g.fillStyle = mist; g.fillRect(0, my - 8, PW, 16);
  }
  const refl = rng(seed * 19 + 2);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = 18 + refl() * (PW - 36), y = 348 + refl() * 54, len = 5 + refl() * 13;
    g.strokeStyle = i % 4 ? 'rgba(255,217,138,0.30)' : route.accent;
    g.globalAlpha = i % 4 ? 1 : 0.28; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x - len / 2, y); g.lineTo(x + len / 2, y); g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
  // painted water: horizontal brush dabs + moon-glitter column
  const wd = rng(seed * 13 + 4);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 38; i++) {
    const x = wd() * PW, y = 346 + wd() * (PH - 352), len = 20 + wd() * 60;
    g.strokeStyle = i % 3 ? 'rgba(190,230,255,0.055)' : route.accent;
    g.globalAlpha = i % 3 ? 1 : 0.055; g.lineWidth = 2 + wd() * 3.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y + (wd() - 0.5) * 4); g.stroke();
  }
  g.restore();
  const glitX = 120 + (seed % 5) * 88;
  for (let i = 0; i < 26; i++) {
    const y = 350 + i * 6.4, wdt = 8 + (i % 5) * 7 + wd() * 12;
    g.strokeStyle = `rgba(255,240,190,${0.34 - i * 0.008})`; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(glitX - wdt / 2 + (wd() - 0.5) * 16, y); g.lineTo(glitX + wdt / 2 + (wd() - 0.5) * 16, y); g.stroke();
  }
  // wave strokes + sparkles (dense water field)
  for (let row = 0; row < 7; row++) {
    const y = 356 + row * 24;
    for (let i = 0; i < 9; i++) {
      const x = ((i * 71 + row * 37 + Math.sin(t * 0.7 + row) * 4) % (PW + 40)) - 20;
      g.strokeStyle = `rgba(190,230,255,${0.16 + row * 0.03})`; g.lineWidth = 2.4;
      g.beginPath(); g.arc(x, y, 13, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    }
  }
  // constellation figure + distant lantern boats: sky/water density layers
  g.strokeStyle = 'rgba(255,248,214,0.55)'; g.lineWidth = 1.6;
  const con = [[0, 0], [34, -22], [72, -8], [104, -34], [142, -16]];
  const conX = 60 + (seed % 5) * 72, conY = 118 + (seed % 3) * 26;
  g.beginPath(); con.forEach(([dx, dy], i) => i ? g.lineTo(conX + dx, conY + dy) : g.moveTo(conX + dx, conY + dy)); g.stroke();
  for (const [dx, dy] of con) circ(g, conX + dx, conY + dy, 3.4, '#fff8d6', false);
  for (const bx of [54 + (seed % 4) * 18, PW - 118 - (seed % 3) * 16]) {
    g.fillStyle = 'rgba(8,14,40,0.9)'; g.strokeStyle = 'rgba(255,214,140,0.5)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(bx, 372); g.lineTo(bx + 64, 372); g.lineTo(bx + 52, 386); g.lineTo(bx + 12, 386); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(bx + 32, 372); g.lineTo(bx + 32, 338); g.stroke();
    g.fillStyle = 'rgba(253,243,216,0.92)';
    g.beginPath(); g.moveTo(bx + 34, 340); g.lineTo(bx + 56, 368); g.lineTo(bx + 34, 368); g.closePath(); g.fill();
    circ(g, bx + 32, 334, 4.6, route.accent, false);
  }
  // floating river lanterns + lily pads fill the water field
  const lr = rng(seed * 3 + 5);
  for (let i = 0; i < 8; i++) {
    const x = 36 + lr() * (PW - 72), y = 392 + lr() * 104;
    if (x > 150 && x < 450 && y < 430) continue;
    const c = ['#ffd23f', '#ff5d8f', '#4dd8ff', '#ffb84d'][i % 4];
    const glow = g.createRadialGradient(x, y, 2, x, y, 24);
    glow.addColorStop(0, c + 'aa'); glow.addColorStop(1, c + '00');
    g.fillStyle = glow; g.fillRect(x - 25, y - 25, 50, 50);
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 9, 11, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(10,14,38,0.8)'; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(x, y - 2, 4, 5.4, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(190,230,255,0.55)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x, y + 13, 17, 4, 0, 0, 7); g.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const x = 30 + lr() * (PW - 60), y = 448 + lr() * 56;
    g.fillStyle = 'rgba(47,125,90,0.9)';
    g.beginPath(); g.ellipse(x, y, 15, 6, 0, 0.4, 6.6); g.fill();
    if (i % 3 === 0) { g.fillStyle = '#ffb3c7'; g.beginPath(); g.arc(x + 4, y - 4, 4.4, 0, 7); g.fill(); }
  }
  // route set-piece foreground: each route gets its own nearest layer,
  // so panels differ in layout, not just palette.
  const fr = rng(seed * 11 + 3);
  g.save();
  if (route.landmark === 'lighthouse') { // harbour: mooring posts + crates + rope
    for (const x of [26, 566]) {
      g.fillStyle = '#241a30'; g.fillRect(x, 428, 15, 92);
      g.beginPath(); g.arc(x + 7, 426, 11, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,214,140,0.65)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x + 7, 440); g.quadraticCurveTo(x + (x < 300 ? 66 : -66), 472, x + (x < 300 ? 118 : -118), 452); g.stroke();
    }
  } else if (route.landmark === 'windmill') { // marsh: reed banks + fireflies
    for (const bx of [8, 512]) for (let i = 0; i < 16; i++) {
      const x = bx + fr() * 80, h = 54 + fr() * 66;
      g.strokeStyle = i % 3 ? '#7a4a2e' : '#a86a35'; g.lineWidth = 3.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, PH); g.quadraticCurveTo(x + 8, PH - h * 0.6, x + 16, PH - h); g.stroke();
    }
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,226,120,0.9)'; g.beginPath(); g.arc(fr() * PW, 330 + fr() * 150, 2.4, 0, 7); g.fill(); }
  } else if (route.landmark === 'dome') { // glacier: icebergs with lit facets
    for (const [x, w, h] of [[-16, 150, 74], [470, 160, 88], [210, 92, 40]]) {
      const ig = g.createLinearGradient(x, PH - h, x + w, PH);
      ig.addColorStop(0, '#eaf7ff'); ig.addColorStop(0.55, '#a8d4ee'); ig.addColorStop(1, '#5e93bd');
      g.fillStyle = ig; g.strokeStyle = 'rgba(10,20,50,0.75)'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(x, PH); g.lineTo(x + w * 0.3, PH - h); g.lineTo(x + w * 0.58, PH - h * 0.62);
      g.lineTo(x + w * 0.78, PH - h * 0.86); g.lineTo(x + w, PH); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + w * 0.3, PH - h); g.lineTo(x + w * 0.44, PH - 8); g.stroke();
    }
  } else if (route.landmark === 'bridge') { // canal: foreground arch + willow curtains
    g.strokeStyle = 'rgba(6,24,20,0.92)'; g.lineWidth = 26;
    g.beginPath(); g.arc(300, 560, 330, Math.PI * 1.22, Math.PI * 1.78); g.stroke();
    g.strokeStyle = 'rgba(120,220,160,0.5)'; g.lineWidth = 3;
    for (let i = 0; i < 22; i++) {
      const x = i < 11 ? fr() * 92 : PW - fr() * 92, h = 70 + fr() * 90;
      g.beginPath(); g.moveTo(x, 330); g.quadraticCurveTo(x + 12, 330 + h * 0.6, x + 4, 330 + h); g.stroke();
    }
  } else if (route.landmark === 'pagoda') { // rosewater: bamboo + drifting petals
    for (const bx of [16, 552]) for (let i = 0; i < 5; i++) {
      const x = bx + i * 10;
      g.strokeStyle = '#3f7d4e'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(x, PH); g.lineTo(x + (i - 2) * 5, 356); g.stroke();
      g.strokeStyle = 'rgba(20,60,34,0.9)'; g.lineWidth = 2;
      for (let y = 392; y < PH; y += 34) { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.stroke(); }
    }
    for (let i = 0; i < 30; i++) {
      g.save(); g.translate(fr() * PW, 320 + fr() * 180); g.rotate(fr() * 3);
      g.fillStyle = 'rgba(255,179,199,0.85)'; g.beginPath(); g.ellipse(0, 0, 6, 3.4, 0, 0, 7); g.fill(); g.restore();
    }
  } else { // starfall: crystals + meteor streaks
    for (const [x, h] of [[36, 86], [78, 54], [522, 96], [566, 60]]) {
      const cg2 = g.createLinearGradient(x, PH - h, x + 26, PH);
      cg2.addColorStop(0, '#c9b8ff'); cg2.addColorStop(1, '#5a3fae');
      g.fillStyle = cg2; g.strokeStyle = 'rgba(16,10,48,0.85)'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(x, PH); g.lineTo(x + 13, PH - h); g.lineTo(x + 27, PH); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.moveTo(x + 13, PH - h); g.lineTo(x + 15, PH - 6); g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = 90 + fr() * 420, y = 40 + fr() * 130;
      const mg2 = g.createLinearGradient(x - 64, y - 24, x, y);
      mg2.addColorStop(0, 'rgba(255,255,255,0)'); mg2.addColorStop(1, 'rgba(255,246,201,0.95)');
      g.strokeStyle = mg2; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - 64, y - 24); g.lineTo(x, y); g.stroke();
    }
  }
  g.restore();
  // v19 route water motifs: crisp nearest-layer shapes at the banks,
  // never a soft overlay, so route identity survives at screenshot size.
  {
    const wr = rng(seed * 31 + 4);
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    if (route.landmark === 'dome') {
      for (const [x, y, w] of [[34, 448, 92], [452, 462, 104], [96, 496, 70], [404, 502, 76]]) {
        g.fillStyle = '#dff3ff'; g.strokeStyle = 'rgba(10,34,66,0.85)'; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.28, y - 17); g.lineTo(x + w * 0.66, y - 11);
        g.lineTo(x + w, y + 4); g.lineTo(x + w * 0.72, y + 14); g.lineTo(x + w * 0.24, y + 13);
        g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(90,150,205,0.8)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x + w * 0.28, y - 17); g.lineTo(x + w * 0.46, y + 11); g.stroke();
      }
    } else if (route.landmark === 'windmill') {
      for (let i = 0; i < 10; i++) {
        const x = i < 5 ? 28 + wr() * 118 : 452 + wr() * 118, y = 430 + wr() * 72;
        g.fillStyle = '#3f8f5f'; g.strokeStyle = 'rgba(8,40,26,0.85)'; g.lineWidth = 2;
        g.beginPath(); g.ellipse(x, y, 20, 8, 0, 0.45, 6.55); g.fill(); g.stroke();
        if (i % 3 === 0) { g.fillStyle = '#ffb3c7'; g.beginPath(); g.arc(x + 5, y - 6, 5.4, 0, 7); g.fill(); }
      }
    } else if (route.landmark === 'pagoda') {
      for (let i = 0; i < 26; i++) {
        const x = wr() * PW, y = 404 + wr() * 104;
        if (x > 150 && x < 450 && y < 438) continue;
        g.save(); g.translate(x, y); g.rotate(wr() * 3);
        g.fillStyle = i % 3 ? '#ffb3c7' : '#fff0f5'; g.strokeStyle = 'rgba(120,34,72,0.65)'; g.lineWidth = 1.4;
        g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, 7); g.fill(); g.stroke(); g.restore();
      }
    } else if (route.landmark === 'bridge') {
      for (const x of [42, 82, 122, 478, 518, 558]) {
        g.strokeStyle = 'rgba(255,217,138,0.72)'; g.lineWidth = 3;
        for (let i = 0; i < 5; i++) {
          const y = 386 + i * 24, len = 20 - i * 2;
          g.beginPath(); g.moveTo(x - len / 2, y); g.lineTo(x + len / 2, y); g.stroke();
        }
      }
    } else if (route.landmark === 'lighthouse') {
      g.strokeStyle = 'rgba(255,214,140,0.78)'; g.lineWidth = 3;
      for (const [x, y] of [[58, 452], [104, 486], [496, 486], [542, 452]]) {
        g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x, y + 18); g.moveTo(x - 10, y + 8); g.lineTo(x + 10, y + 8); g.stroke();
      }
    } else {
      for (const [x, y, h] of [[48, 492, 54], [92, 504, 38], [486, 504, 42], [532, 492, 60]]) {
        g.fillStyle = 'rgba(155,123,255,0.88)'; g.strokeStyle = 'rgba(24,14,70,0.9)'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y - h); g.lineTo(x + 29, y); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.moveTo(x + 14, y - h); g.lineTo(x + 16, y - 6); g.stroke();
      }
    }
    g.restore();
  }
  // foreground dock corners: nearest depth layer framing the water
  for (const side of [0, 1]) {
    const x0 = side ? PW - 118 : 0;
    g.fillStyle = '#3d2a1c'; g.strokeStyle = 'rgba(10,14,38,0.9)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x0, PH); g.lineTo(x0 + (side ? 118 : 118) * (side ? 1 : 1), PH);
    g.lineTo(x0 + (side ? 34 : 84), PH - 34); g.lineTo(x0 + (side ? 84 : 34), PH - 34); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,214,140,0.35)'; g.lineWidth = 2;
    for (let p = 0; p < 4; p++) { g.beginPath(); g.moveTo(x0 + 8 + p * 28, PH - 4); g.lineTo(x0 + 30 + p * 18, PH - 32); g.stroke(); }
    g.fillStyle = '#2c1e14'; g.fillRect(x0 + (side ? 88 : 18), PH - 58, 12, 58);
    g.beginPath(); g.arc(x0 + (side ? 94 : 24), PH - 60, 8, 0, 7); g.fill();
  }
  // painted vignette: plate edges fall off, centre stays lit
  const vg = g.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PW * 0.72);
  vg.addColorStop(0, 'rgba(4,6,26,0)'); vg.addColorStop(1, 'rgba(4,6,26,0.18)');
  g.fillStyle = vg; g.fillRect(0, 0, PW, PH);
}

function drawFerryHull(g, route) {
  shadow(g, 300, 404, 238);
  // hull
  const grad = g.createLinearGradient(0, 330, 0, 402);
  grad.addColorStop(0, route.hull); grad.addColorStop(1, '#2c1a20');
  g.fillStyle = grad; g.strokeStyle = OUT; g.lineWidth = 3;
  g.beginPath(); g.moveTo(58, 330); g.lineTo(542, 330); g.lineTo(500, 396); g.quadraticCurveTo(300, 414, 100, 396); g.closePath(); g.fill(); g.stroke();
  // volumetric hull: lit bow face, shaded stern, plank grain, reflection
  g.save(); g.beginPath(); g.moveTo(58, 330); g.lineTo(542, 330); g.lineTo(500, 396); g.quadraticCurveTo(300, 414, 100, 396); g.closePath(); g.clip();
  const side = g.createLinearGradient(58, 0, 542, 0);
  side.addColorStop(0, 'rgba(255,220,160,0.30)'); side.addColorStop(0.45, 'rgba(255,255,255,0)');
  side.addColorStop(1, 'rgba(0,0,20,0.42)');
  g.fillStyle = side; g.fillRect(58, 330, 484, 86);
  g.strokeStyle = 'rgba(255,214,150,0.20)'; g.lineWidth = 1.6;
  for (let x = 92; x < 530; x += 34) { g.beginPath(); g.moveTo(x, 336); g.lineTo(x - 8, 402); g.stroke(); }
  g.restore();
  g.save(); g.globalAlpha = 0.20; g.fillStyle = route.hull;
  g.beginPath(); g.moveTo(96, 410); g.lineTo(504, 410); g.lineTo(466, 442); g.quadraticCurveTo(300, 454, 134, 442); g.closePath(); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,233,168,0.55)'; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(88, 416); g.quadraticCurveTo(300, 430, 512, 416); g.stroke();
  // v15: bow foam + cabin light spill seat the hull in the water.
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const fx = 82 + i * 25 + (i % 3) * 5, fy = 408 + (i % 4) * 7;
    g.strokeStyle = `rgba(235,248,255,${0.34 - (i % 4) * 0.055})`; g.lineWidth = 2.6;
    g.beginPath(); g.arc(fx, fy, 12 + (i % 3) * 4, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
  const spill = g.createRadialGradient(300, 330, 30, 300, 392, 270);
  spill.addColorStop(0, 'rgba(255,214,110,0.20)'); spill.addColorStop(1, 'rgba(255,214,110,0)');
  g.fillStyle = spill; g.fillRect(30, 318, 540, 132); g.restore();
  // v16 hull brushwork: short directional strokes + rivet rows so the
  // hull reads painted timber/metal, not a gradient slab.
  g.save(); g.beginPath(); g.moveTo(58, 330); g.lineTo(542, 330); g.lineTo(500, 396); g.quadraticCurveTo(300, 414, 100, 396); g.closePath(); g.clip();
  g.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const hx = 70 + (i * 61) % 460, hy2 = 340 + (i * 29) % 58, hl = 14 + (i * 17) % 30;
    g.strokeStyle = i % 2 ? 'rgba(255,238,196,0.07)' : 'rgba(4,6,26,0.11)';
    g.lineWidth = 1.8 + (i % 3) * 0.7;
    g.beginPath(); g.moveTo(hx, hy2); g.quadraticCurveTo(hx + hl / 2, hy2 + ((i % 5) - 2), hx + hl, hy2); g.stroke();
  }
  g.fillStyle = 'rgba(255,233,168,0.75)';
  for (let x = 84; x <= 520; x += 24) { g.beginPath(); g.arc(x, 346, 2.1, 0, 7); g.fill(); g.beginPath(); g.arc(x, 388, 2.1, 0, 7); g.fill(); }
  g.restore();
  g.fillStyle = route.trim; g.fillRect(58, 330, 484, 9);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(58, 330, 484, 3);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(84 + i * 6, 352 + i * 10); g.lineTo(516 - i * 6, 352 + i * 10); g.stroke(); }
  // cabin side face (depth) + deck floor perspective
  g.fillStyle = '#c9a86a'; g.strokeStyle = OUT; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(450, 228); g.lineTo(478, 246); g.lineTo(478, 330); g.lineTo(450, 330); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffd98a'; rr(g, 458, 274, 15, 34, 5); g.fill(); g.stroke();
  g.fillStyle = 'rgba(74,47,29,0.92)';
  g.beginPath(); g.moveTo(58, 330); g.lineTo(542, 330); g.lineTo(522, 318); g.lineTo(78, 318); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,214,150,0.4)'; g.lineWidth = 1.8;
  for (let x = 104; x < 520; x += 36) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x + 10, 319); g.stroke(); }
  // cabin — v13: painted route-tinted wood, mid-tone so the cast pops
  // against it (v12's flat cream slab was the panel's biggest flat area).
  const cg = g.createLinearGradient(150, 218, 450, 330);
  cg.addColorStop(0, shade(route.roof, 58)); cg.addColorStop(0.55, shade(route.roof, 6));
  cg.addColorStop(1, shade(route.roof, -52));
  g.fillStyle = cg; rr(g, 150, 218, 300, 112, 10); g.fill(); g.strokeStyle = OUT; g.lineWidth = 3; g.stroke();
  g.save(); rr(g, 150, 218, 300, 112, 10); g.clip();
  // horizontal brush sweeps + plank seams: painted timber, not a slab
  g.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const y = 224 + (i * 37) % 102, x = 154 + (i * 53) % 210, len = 34 + (i * 29) % 64;
    g.strokeStyle = i % 2 ? 'rgba(255,246,214,0.075)' : 'rgba(6,10,38,0.10)';
    g.lineWidth = 2 + (i % 4) * 0.7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y + ((i % 5) - 2) * 2, x + len, y); g.stroke();
  }
  g.strokeStyle = 'rgba(10,14,38,0.34)'; g.lineWidth = 2.2;
  for (let y = 240; y < 330; y += 22) { g.beginPath(); g.moveTo(150, y); g.lineTo(450, y); g.stroke(); }
  const cabinShade = g.createLinearGradient(0, 218, 0, 330);
  cabinShade.addColorStop(0, 'rgba(6,10,38,0.30)'); cabinShade.addColorStop(0.24, 'rgba(6,10,38,0)');
  cabinShade.addColorStop(0.82, 'rgba(6,10,38,0)'); cabinShade.addColorStop(1, 'rgba(6,10,38,0.38)');
  g.fillStyle = cabinShade; g.fillRect(150, 218, 300, 112);
  g.restore();
  // cabin windows: tall arches, warm gradient light, bigger silhouettes
  for (let i = 0; i < 5; i++) {
    const x = 170 + i * 56;
    const wg = g.createLinearGradient(0, 256, 0, 318);
    wg.addColorStop(0, '#fff3c4'); wg.addColorStop(0.6, '#ffd98a'); wg.addColorStop(1, '#e89a4d');
    g.fillStyle = wg;
    g.beginPath(); g.moveTo(x, 318); g.lineTo(x, 278); g.arc(x + 21, 278, 21, Math.PI, 0); g.lineTo(x + 42, 318); g.closePath();
    g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
    g.fillStyle = 'rgba(90,50,20,0.82)';
    g.beginPath(); g.arc(x + 21, 296, 9.5, 0, 7); g.fill(); rr(g, x + 9, 303, 24, 15, 6); g.fill();
    // v16: each cabin window holds a different passenger silhouette
    // (ears / frog eyes / hat / bun / beard) — a lived-in ferry interior,
    // identical on both manifests so it never reads as a difference.
    if (i === 0 || i === 2) {
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + 21 + d * 8, 290); g.lineTo(x + 21 + d * 6.6, 278); g.lineTo(x + 21 + d * 2, 288); g.closePath(); g.fill(); }
    } else if (i === 1) {
      for (const d of [-1, 1]) { g.beginPath(); g.arc(x + 21 + d * 6.4, 286, 3.8, 0, 7); g.fill(); }
    } else if (i === 3) {
      g.beginPath(); g.arc(x + 21, 289, 10.5, Math.PI, 0); g.fill(); g.fillRect(x + 9, 287.6, 24, 3.6);
    } else {
      g.beginPath(); g.arc(x + 33, 288, 4.6, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x + 21, 304, 8.6, 6.4, 0, 0, Math.PI); g.fill();
    }
    // warm light pool spilling from the window onto the deck boards
    const pool = g.createRadialGradient(x + 21, 326, 3, x + 21, 326, 34);
    pool.addColorStop(0, 'rgba(255,214,110,0.30)'); pool.addColorStop(1, 'rgba(255,214,110,0)');
    g.fillStyle = pool; g.beginPath(); g.ellipse(x + 21, 327, 34, 8, 0, 0, 7); g.fill();
    gloss(g, x + 13, 272, 9, 6);
    // curtains + window cross frame
    g.fillStyle = 'rgba(140,47,57,0.9)';
    g.beginPath(); g.moveTo(x, 266); g.lineTo(x + 12, 260); g.quadraticCurveTo(x + 6, 292, x, 318); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x + 42, 266); g.lineTo(x + 30, 260); g.quadraticCurveTo(x + 36, 292, x + 42, 318); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(90,50,20,0.8)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x + 21, 258); g.lineTo(x + 21, 318); g.moveTo(x, 292); g.lineTo(x + 42, 292); g.stroke();
  }
  // cabin wall panelling + rivet rows
  g.strokeStyle = 'rgba(122,84,40,0.45)'; g.lineWidth = 2;
  for (let x = 166; x < 450; x += 28) { g.beginPath(); g.moveTo(x, 224); g.lineTo(x, 326); g.stroke(); }
  g.fillStyle = 'rgba(90,60,30,0.8)';
  for (let x = 162; x <= 440; x += 24) { g.beginPath(); g.arc(x, 230, 2.2, 0, 7); g.fill(); g.beginPath(); g.arc(x, 322, 2.2, 0, 7); g.fill(); }
  // roof
  g.fillStyle = route.roof; g.strokeStyle = OUT; g.lineWidth = 3;
  g.beginPath(); g.moveTo(132, 222); g.quadraticCurveTo(300, 178, 468, 222); g.lineTo(452, 236); g.quadraticCurveTo(300, 198, 148, 236); g.closePath(); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.moveTo(132, 222); g.quadraticCurveTo(300, 178, 468, 222); g.lineTo(452, 236); g.quadraticCurveTo(300, 198, 148, 236); g.closePath(); g.clip();
  g.strokeStyle = 'rgba(0,0,30,0.30)'; g.lineWidth = 2.2;
  for (let x = 150; x < 470; x += 26) { g.beginPath(); g.arc(x, 224 - Math.sin((x - 132) / 336 * Math.PI) * 30, 14, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
  const roofShade = g.createLinearGradient(132, 0, 468, 0);
  roofShade.addColorStop(0, 'rgba(255,255,255,0.28)'); roofShade.addColorStop(1, 'rgba(0,0,30,0.34)');
  g.fillStyle = roofShade; g.fillRect(132, 172, 336, 66);
  g.restore();
  gloss(g, 240, 204, 70, 9);
  // deck rail posts
  g.strokeStyle = 'rgba(20,16,40,0.9)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(66, 318); g.lineTo(534, 318); g.stroke();
  for (let x = 74; x <= 530; x += 28) { g.beginPath(); g.moveTo(x, 318); g.lineTo(x, 332); g.stroke(); }
}

const DRAW = {
  moon(g, it) {
    const glow = g.createRadialGradient(it.x, it.y, 8, it.x, it.y, 74);
    glow.addColorStop(0, 'rgba(255,240,180,0.55)'); glow.addColorStop(1, 'rgba(255,240,180,0)');
    g.fillStyle = glow; g.fillRect(it.x - 76, it.y - 76, 152, 152);
    circ(g, it.x, it.y, 34, it.c1);
    circ(g, it.x - 11, it.y - 8, 6, '#e8d28f', false); circ(g, it.x + 13, it.y + 12, 4.5, '#e8d28f', false); circ(g, it.x + 6, it.y - 16, 3.5, '#e8d28f', false);
    const phase = it.variant % 4;
    if (phase) { g.save(); g.beginPath(); g.arc(it.x, it.y, 33, 0, 7); g.clip(); g.fillStyle = 'rgba(16,24,64,0.88)'; g.beginPath(); g.arc(it.x + phase * 17, it.y - 4, 30, 0, 7); g.fill(); g.restore(); }
    // sleepy face
    g.strokeStyle = '#8a6d2f'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(it.x - 12, it.y + 2, 5, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.beginPath(); g.arc(it.x + 12, it.y + 2, 5, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    g.beginPath(); g.arc(it.x, it.y + 12, 6, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  },
  cloud(g, it) {
    const s = it.s * 0.72; // v24 smaller clouds, houses read clean
    g.fillStyle = 'rgba(168,192,235,0.85)';
    for (const [dx, dy, rad] of [[-34, 6, 20], [-12, -4, 27], [14, -6, 30], [36, 5, 21], [0, 8, 26]])
      { g.beginPath(); g.arc(it.x + dx * s, it.y + dy * s + 5, rad * s, 0, 7); g.fill(); }
    g.fillStyle = it.c1;
    for (const [dx, dy, rad] of [[-34, 6, 20], [-12, -4, 27], [14, -6, 30], [36, 5, 21], [0, 8, 26]])
      { g.beginPath(); g.arc(it.x + dx * s, it.y + dy * s, rad * s, 0, 7); g.fill(); }
    // moonlit top, shaded belly: cloud mass, not flat blobs
    g.save(); g.beginPath();
    for (const [dx, dy, rad] of [[-34, 6, 20], [-12, -4, 27], [14, -6, 30], [36, 5, 21], [0, 8, 26]])
      g.arc(it.x + dx * s, it.y + dy * s, rad * s, 0, 7);
    g.clip();
    const cg4 = g.createLinearGradient(0, it.y - 36 * s, 0, it.y + 34 * s);
    cg4.addColorStop(0, 'rgba(255,250,224,0.55)'); cg4.addColorStop(0.5, 'rgba(255,255,255,0)');
    cg4.addColorStop(1, 'rgba(70,96,170,0.45)');
    g.fillStyle = cg4; g.fillRect(it.x - 62 * s, it.y - 38 * s, 124 * s, 76 * s); g.restore();
    gloss(g, it.x - 12 * s, it.y - 14 * s, 16 * s, 7 * s);
  },
  bird(g, it) {
    g.strokeStyle = it.c1; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.arc(it.x - 11, it.y, 11, Math.PI * 1.15, Math.PI * 1.95); g.stroke();
    g.beginPath(); g.arc(it.x + 11, it.y, 11, Math.PI * 1.05, Math.PI * 1.85); g.stroke();
    circ(g, it.x, it.y + 2, 3.4, it.c1, false);
  },
  shooting(g, it) {
    const grad = g.createLinearGradient(it.x - 52, it.y - 20, it.x, it.y);
    grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(1, '#fff6c9');
    g.strokeStyle = grad; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(it.x - 52, it.y - 20); g.lineTo(it.x, it.y); g.stroke();
    circ(g, it.x, it.y, 4, it.c1, false);
  },
  landmark(g, it, route) {
    const x = it.x, base = 340;
    g.fillStyle = 'rgba(10,16,44,0.92)'; g.strokeStyle = OUT; g.lineWidth = 2.4;
    if (route.landmark === 'lighthouse') {
      g.beginPath(); g.moveTo(x - 17, base); g.lineTo(x - 11, base - 118); g.lineTo(x + 11, base - 118); g.lineTo(x + 17, base); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ff6b5e'; g.fillRect(x - 14, base - 92, 28, 15); g.fillRect(x - 16, base - 52, 32, 15);
      circ(g, x, base - 132, 13, '#ffe95e');
      g.fillStyle = 'rgba(255,233,94,0.30)'; g.beginPath(); g.moveTo(x, base - 132); g.lineTo(x - 118, base - 102); g.lineTo(x - 118, base - 66); g.closePath(); g.fill();
    } else if (route.landmark === 'windmill') {
      g.beginPath(); g.moveTo(x - 20, base); g.lineTo(x - 9, base - 104); g.lineTo(x + 9, base - 104); g.lineTo(x + 20, base); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#ffe9c9'; g.lineWidth = 5;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.5; g.beginPath(); g.moveTo(x, base - 112); g.lineTo(x + Math.cos(a) * 44, base - 112 + Math.sin(a) * 44); g.stroke(); }
      circ(g, x, base - 112, 7, '#ffd23f');
    } else if (route.landmark === 'dome') {
      g.fillRect(x - 26, base - 62, 52, 62); g.strokeRect(x - 26, base - 62, 52, 62);
      g.fillStyle = '#e8f4fb'; g.beginPath(); g.arc(x, base - 62, 30, Math.PI, 0); g.fill(); g.stroke();
      g.strokeStyle = '#aee9ff'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 8, base - 86); g.lineTo(x + 44, base - 118); g.stroke();
      circ(g, x, base - 96, 5, '#ffe95e');
    } else if (route.landmark === 'bridge') {
      g.strokeStyle = 'rgba(10,16,44,0.95)'; g.lineWidth = 9;
      g.beginPath(); g.arc(x - 6, base + 6, 58, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      g.lineWidth = 4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x - 6 + i * 24, base - 44 + Math.abs(i) * 9); g.lineTo(x - 6 + i * 24, base); g.stroke(); }
      circ(g, x - 6, base - 56, 6, '#ffe95e');
    } else if (route.landmark === 'pagoda') {
      for (let tier = 0; tier < 3; tier++) {
        const w = 58 - tier * 13, y = base - tier * 42;
        g.fillRect(x - w / 3, y - 34, (w * 2) / 3, 34);
        g.fillStyle = '#e56b8c'; g.beginPath(); g.moveTo(x - w / 2 - 8, y - 32); g.quadraticCurveTo(x, y - 52, x + w / 2 + 8, y - 32); g.lineTo(x + w / 2 - 4, y - 26); g.quadraticCurveTo(x, y - 40, x - w / 2 + 4, y - 26); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = 'rgba(10,16,44,0.92)';
      }
      circ(g, x, base - 140, 6, '#ffe95e');
    } else { // crane
      g.strokeStyle = 'rgba(10,16,44,0.95)'; g.lineWidth = 8;
      g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - 128); g.lineTo(x - 74, base - 128); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.moveTo(x - 62, base - 128); g.lineTo(x - 62, base - 84); g.stroke();
      g.fillStyle = '#b07d4f'; rr(g, x - 78, base - 84, 32, 28, 3); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2; g.stroke();
      circ(g, x, base - 136, 6, '#ffe95e');
    }
  },
  mast(g, it) { g.strokeStyle = it.c1; g.lineWidth = 6; g.beginPath(); g.moveTo(it.x, 214); g.lineTo(it.x, 84); g.stroke(); circ(g, it.x, 82, 6, '#ffd23f'); },
  flag(g, it) {
    g.fillStyle = it.c1; g.strokeStyle = OUT; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(it.x, it.y - 14); g.quadraticCurveTo(it.x + 30, it.y - 20, it.x + 46, it.y - 8); g.quadraticCurveTo(it.x + 28, it.y + 2, it.x, it.y + 6); g.closePath(); g.fill(); g.stroke();
    circ(g, it.x + 15, it.y - 7, 5.5, '#fff8e6', false);
  },
  chimney(g, it) {
    g.fillStyle = it.c1; rr(g, it.x - 13, it.y - 26, 26, 52, 5); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = '#ff6b5e'; g.fillRect(it.x - 13, it.y - 26, 26, 10);
    gloss(g, it.x - 5, it.y, 5, 16);
  },
  smoke(g, it) {
    for (let i = 0; i < (it.n || 3); i++) {
      g.globalAlpha = 0.75 - i * 0.16;
      circ(g, it.x + i * 13, it.y - i * 17, 10 + i * 4, it.c1, false);
    }
    g.globalAlpha = 1;
  },
  wheel(g, it) {
    g.strokeStyle = it.c1; g.lineWidth = 5;
    g.beginPath(); g.arc(it.x, it.y, 19, 0, 7); g.stroke();
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(it.x, it.y); g.lineTo(it.x + Math.cos(a) * 24, it.y + Math.sin(a) * 24); g.stroke(); }
    circ(g, it.x, it.y, 6, '#ffd23f');
  },
  sign(g, it) {
    // counter-mirror on flipped routes so the name never reads backwards
    if (it.mirror) { g.save(); g.translate(2 * it.x, 0); g.scale(-1, 1); }
    g.fillStyle = '#3a2a4e'; rr(g, it.x - 74, it.y - 17, 148, 34, 9); g.fill(); g.strokeStyle = it.c1; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#ffeec2'; g.font = 'bold 17px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('MOONFERRY', it.x, it.y + 1);
    circ(g, it.x - 62, it.y, 4, it.c1, false); circ(g, it.x + 62, it.y, 4, it.c1, false);
    if (it.mirror) g.restore();
  },
  bulbs(g, it) {
    const n = it.n || 9, cols = ['#ffd23f', '#ff5d8f', '#4dd8ff', '#8dff6a', '#ff9f43'];
    g.strokeStyle = 'rgba(16,20,48,0.9)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(it.x - 182, it.y - 26); g.quadraticCurveTo(it.x, it.y + 30, it.x + 182, it.y - 26); g.stroke();
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const x = (1 - t) * (1 - t) * (it.x - 182) + 2 * (1 - t) * t * it.x + t * t * (it.x + 182);
      const y = (1 - t) * (1 - t) * (it.y - 26) + 2 * (1 - t) * t * (it.y + 30) + t * t * (it.y - 26);
      const c = it.c1 !== '#ffd23f' ? it.c1 : cols[i % cols.length];
      const glow = g.createRadialGradient(x, y + 9, 2, x, y + 9, 17);
      glow.addColorStop(0, c + 'cc'); glow.addColorStop(1, c + '00');
      g.fillStyle = glow; g.fillRect(x - 18, y - 9, 36, 36);
      circ(g, x, y + 9, 7, c);
      gloss(g, x - 2.5, y + 6, 2.6, 1.8);
    }
  },
  portholes(g, it) {
    const n = it.n || 5;
    for (let i = 0; i < n; i++) {
      const x = it.x + (i - (n - 1) / 2) * 74;
      circ(g, x, it.y + 62, 15, it.c1);
      g.strokeStyle = '#c9973f'; g.lineWidth = 4; g.beginPath(); g.arc(x, it.y + 62, 15, 0, 7); g.stroke();
      gloss(g, x - 5, it.y + 56, 5, 3.4);
    }
  },
  lifering(g, it) {
    circ(g, it.x, it.y, 21, '#fff8e6');
    g.strokeStyle = it.c1; g.lineWidth = 11;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(it.x, it.y, 15.5, k * Math.PI / 2 + 0.35, k * Math.PI / 2 + 1.22); g.stroke(); }
    circ(g, it.x, it.y, 9.5, '#e8cf9e');
  },
  anchor(g, it) {
    g.strokeStyle = it.c1; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(it.x, it.y - 24); g.lineTo(it.x, it.y + 20); g.stroke();
    g.beginPath(); g.moveTo(it.x - 15, it.y - 12); g.lineTo(it.x + 15, it.y - 12); g.stroke();
    g.beginPath(); g.arc(it.x, it.y + 4, 19, Math.PI * 0.12, Math.PI * 0.88); g.stroke();
    circ(g, it.x, it.y - 29, 6, 'none'); g.strokeStyle = '#cfd8ea'; g.beginPath(); g.arc(it.x, it.y - 29, 6, 0, 7); g.stroke();
  },
  rope(g, it) {
    for (let i = 0; i < 3; i++) { g.strokeStyle = shade(it.c1, -i * 22); g.lineWidth = 5; g.beginPath(); g.ellipse(it.x, it.y - i * 6, 22 - i * 4, 8 - i, 0, 0, 7); g.stroke(); }
  },
  passenger(g, it) {
    const s = it.s, x = it.x, base = it.y;
    // v15 ambient occlusion: a soft dark halo behind the cast separates
    // each passenger from the cabin instead of pasting them onto it.
    const ao = g.createRadialGradient(x, base - 38 * s, 8 * s, x, base - 38 * s, 34 * s);
    ao.addColorStop(0, 'rgba(5,8,32,0.34)'); ao.addColorStop(1, 'rgba(5,8,32,0)');
    g.fillStyle = ao; g.beginPath(); g.ellipse(x, base - 38 * s, 27 * s, 43 * s, 0, 0, 7); g.fill();
    shadow(g, x, base + 3, 19 * s);
    // coat body
    const grad = g.createLinearGradient(x, base - 62 * s, x, base);
    grad.addColorStop(0, it.c1); grad.addColorStop(1, shade(it.c1, -38));
    g.fillStyle = grad; g.strokeStyle = OUT; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x - 18.5 * s, base); g.quadraticCurveTo(x - 17 * s, base - 44 * s, x - 9 * s, base - 52 * s);
    g.lineTo(x + 9 * s, base - 52 * s); g.quadraticCurveTo(x + 17 * s, base - 44 * s, x + 18.5 * s, base); g.closePath(); g.fill(); g.stroke();
    // coat pattern + belt + buttons + moon rim light (cast depth)
    g.save(); g.beginPath(); g.moveTo(x - 18.5 * s, base); g.quadraticCurveTo(x - 17 * s, base - 44 * s, x - 9 * s, base - 52 * s);
    g.lineTo(x + 9 * s, base - 52 * s); g.quadraticCurveTo(x + 17 * s, base - 44 * s, x + 18.5 * s, base); g.closePath(); g.clip();
    if (it.variant % 3 === 0) { g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 3 * s;
      for (let yy = -46; yy < 0; yy += 11) { g.beginPath(); g.moveTo(x - 17 * s, base + yy * s); g.lineTo(x + 17 * s, base + yy * s); g.stroke(); } }
    else if (it.variant % 3 === 1) { g.fillStyle = 'rgba(255,255,255,0.45)';
      for (const [dx, dy] of [[-8, -40], [6, -34], [-4, -22], [9, -12], [-10, -8]]) { g.beginPath(); g.arc(x + dx * s, base + dy * s, 2.4 * s, 0, 7); g.fill(); } }
    const rim = g.createLinearGradient(x - 16 * s, 0, x + 16 * s, 0);
    rim.addColorStop(0, 'rgba(255,240,190,0.5)'); rim.addColorStop(0.4, 'rgba(255,255,255,0)'); rim.addColorStop(1, 'rgba(0,0,30,0.38)');
    g.fillStyle = rim; g.fillRect(x - 17 * s, base - 54 * s, 34 * s, 54 * s);
    // v26 volumetric cast: dark side plane + lit shoulder caps so each
    // passenger reads as a rounded solid, not a flat coat silhouette.
    g.fillStyle = 'rgba(10,10,40,0.30)';
    g.beginPath(); g.moveTo(x + 7 * s, base - 52 * s); g.quadraticCurveTo(x + 17 * s, base - 44 * s, x + 18.5 * s, base);
    g.lineTo(x + 10 * s, base); g.quadraticCurveTo(x + 11 * s, base - 28 * s, x + 7 * s, base - 52 * s); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,244,205,0.55)';
    g.beginPath(); g.ellipse(x - 11 * s, base - 49 * s, 7.5 * s, 4.4 * s, -0.45, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 11 * s, base - 49 * s, 7.5 * s, 4.4 * s, 0.45, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,240,190,0.75)'; g.lineWidth = 2.2 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 16.4 * s, base - 40 * s); g.quadraticCurveTo(x - 17.6 * s, base - 18 * s, x - 17.8 * s, base - 3 * s); g.stroke();
    g.restore();
    // v15 coat lapels + shoes: tailored front plane and feet on the deck.
    g.fillStyle = shade(it.c1, 34); g.strokeStyle = 'rgba(8,10,40,0.55)'; g.lineWidth = 1.6 * s;
    g.beginPath(); g.moveTo(x - 8 * s, base - 52 * s); g.lineTo(x, base - 39 * s); g.lineTo(x - 3 * s, base - 52 * s); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x + 8 * s, base - 52 * s); g.lineTo(x, base - 39 * s); g.lineTo(x + 3 * s, base - 52 * s); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#241a30';
    g.beginPath(); g.ellipse(x - 8.5 * s, base + 1.5 * s, 8 * s, 3.6 * s, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 8.5 * s, base + 1.5 * s, 8 * s, 3.6 * s, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,200,0.55)';
    g.beginPath(); g.ellipse(x - 11 * s, base + 0.4 * s, 3.4 * s, 1.3 * s, -0.25, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 6 * s, base + 0.4 * s, 3.4 * s, 1.3 * s, -0.25, 0, 7); g.fill();
    g.fillStyle = 'rgba(30,20,40,0.85)'; g.fillRect(x - 14.5 * s, base - 13 * s, 29 * s, 5 * s);
    g.fillStyle = '#ffd23f'; rr(g, x - 3.4 * s, base - 13.6 * s, 6.8 * s, 6.2 * s, 1.6 * s); g.fill();
    g.fillStyle = '#ffeec2';
    for (const yy of [-44, -35, -26]) { g.beginPath(); g.arc(x, base + yy * s, 1.9 * s, 0, 7); g.fill(); }
    // scarf
    g.fillStyle = shade(it.c1, 52); rr(g, x - 10 * s, base - 56 * s, 20 * s, 8 * s, 4 * s); g.fill(); g.stroke();
    g.fillRect(x + 5 * s, base - 50 * s, 6 * s, 15 * s);
    // arms + a carried prop per passenger (book / cup / ticket / bag)
    g.strokeStyle = shade(it.c1, -30); g.lineWidth = 6 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 12 * s, base - 42 * s); g.quadraticCurveTo(x - 19 * s, base - 26 * s, x - 13 * s, base - 14 * s); g.stroke();
    g.beginPath(); g.moveTo(x + 12 * s, base - 42 * s); g.quadraticCurveTo(x + 19 * s, base - 28 * s, x + 14 * s, base - 18 * s); g.stroke();
    const prop = it.variant % 4;
    if (prop === 0) { g.fillStyle = '#fdf3d8'; rr(g, x + 7 * s, base - 27 * s, 15 * s, 11 * s, 2 * s); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = '#8c2f39'; g.beginPath(); g.moveTo(x + 14.5 * s, base - 27 * s); g.lineTo(x + 14.5 * s, base - 16 * s); g.stroke(); }
    else if (prop === 1) { g.fillStyle = '#fff8e6'; rr(g, x + 9 * s, base - 25 * s, 10 * s, 9 * s, 2 * s); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 14 * s, base - 28 * s); g.quadraticCurveTo(x + 11 * s, base - 33 * s, x + 14 * s, base - 37 * s); g.stroke(); }
    else if (prop === 2) { g.fillStyle = '#ffe95e'; rr(g, x + 6 * s, base - 24 * s, 16 * s, 9 * s, 2 * s); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke(); g.fillStyle = '#8c2f39'; g.font = `bold ${7 * s}px Georgia, serif`; g.textAlign = 'center'; g.fillText('18', x + 14 * s, base - 17.4 * s); }
    else { g.fillStyle = '#8a5a34'; rr(g, x + 7 * s, base - 22 * s, 14 * s, 13 * s, 3 * s); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = '#5e3c20'; g.beginPath(); g.arc(x + 14 * s, base - 22 * s, 5 * s, Math.PI, 0); g.stroke(); }
    // head by species variant
    const hy = base - 70 * s, v = it.variant % 8;
    if (v === 1) { // owl
      circ(g, x, hy, 15 * s, '#8a6a4a');
      circ(g, x - 6 * s, hy - 2 * s, 5.6 * s, '#fff8e6'); circ(g, x + 6 * s, hy - 2 * s, 5.6 * s, '#fff8e6');
      circ(g, x - 6 * s, hy - 2 * s, 2.6 * s, '#1c1c2e', false); circ(g, x + 6 * s, hy - 2 * s, 2.6 * s, '#1c1c2e', false);
      g.fillStyle = '#ffb84d'; g.beginPath(); g.moveTo(x - 3.4 * s, hy + 3 * s); g.lineTo(x + 3.4 * s, hy + 3 * s); g.lineTo(x, hy + 8 * s); g.closePath(); g.fill();
      g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(x - 13 * s, hy - 10 * s); g.lineTo(x - 8 * s, hy - 19 * s); g.lineTo(x - 3 * s, hy - 11 * s); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x + 13 * s, hy - 10 * s); g.lineTo(x + 8 * s, hy - 19 * s); g.lineTo(x + 3 * s, hy - 11 * s); g.closePath(); g.fill();
    } else if (v === 2) { // fox
      circ(g, x, hy, 14 * s, '#e07a3f');
      g.fillStyle = '#e07a3f';
      g.beginPath(); g.moveTo(x - 12 * s, hy - 8 * s); g.lineTo(x - 10 * s, hy - 24 * s); g.lineTo(x - 2 * s, hy - 12 * s); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x + 12 * s, hy - 8 * s); g.lineTo(x + 10 * s, hy - 24 * s); g.lineTo(x + 2 * s, hy - 12 * s); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fff3e0'; g.beginPath(); g.ellipse(x, hy + 7 * s, 8 * s, 6 * s, 0, 0, 7); g.fill();
      circ(g, x - 5.5 * s, hy - 2 * s, 2.2 * s, '#1c1c2e', false); circ(g, x + 5.5 * s, hy - 2 * s, 2.2 * s, '#1c1c2e', false);
      circ(g, x, hy + 5 * s, 2.6 * s, '#40222a', false);
    } else if (v === 4) { // cat
      circ(g, x, hy, 13.5 * s, '#5a5f7a');
      g.fillStyle = '#5a5f7a';
      g.beginPath(); g.moveTo(x - 11 * s, hy - 8 * s); g.lineTo(x - 9 * s, hy - 21 * s); g.lineTo(x - 2 * s, hy - 12 * s); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x + 11 * s, hy - 8 * s); g.lineTo(x + 9 * s, hy - 21 * s); g.lineTo(x + 2 * s, hy - 12 * s); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffb3c7';
      g.beginPath(); g.moveTo(x - 8.6 * s, hy - 11 * s); g.lineTo(x - 8 * s, hy - 17.6 * s); g.lineTo(x - 4.6 * s, hy - 12.4 * s); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x + 8.6 * s, hy - 11 * s); g.lineTo(x + 8 * s, hy - 17.6 * s); g.lineTo(x + 4.6 * s, hy - 12.4 * s); g.closePath(); g.fill();
      circ(g, x - 5 * s, hy - 1 * s, 2.4 * s, '#aef2b0', false); circ(g, x + 5 * s, hy - 1 * s, 2.4 * s, '#aef2b0', false);
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.4;
      for (const d of [-1, 1]) for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(x + d * 6 * s, hy + (4 + k * 3.4) * s); g.lineTo(x + d * 15 * s, hy + (2.6 + k * 4) * s); g.stroke(); }
    } else if (v === 6) { // frog
      circ(g, x, hy + 2 * s, 13.5 * s, '#58b368');
      circ(g, x - 8 * s, hy - 10 * s, 5.4 * s, '#58b368'); circ(g, x + 8 * s, hy - 10 * s, 5.4 * s, '#58b368');
      circ(g, x - 8 * s, hy - 10 * s, 3 * s, '#fff', false); circ(g, x + 8 * s, hy - 10 * s, 3 * s, '#fff', false);
      circ(g, x - 8 * s, hy - 10 * s, 1.6 * s, '#1c1c2e', false); circ(g, x + 8 * s, hy - 10 * s, 1.6 * s, '#1c1c2e', false);
      g.strokeStyle = '#1e5c33'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, hy + 3 * s, 7 * s, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
      circ(g, x - 9.5 * s, hy + 5 * s, 3.2 * s, 'rgba(255,140,140,0.75)', false); circ(g, x + 9.5 * s, hy + 5 * s, 3.2 * s, 'rgba(255,140,140,0.75)', false);
    } else if (v === 7) { // bear
      circ(g, x - 11 * s, hy - 11 * s, 6.4 * s, '#7a5230'); circ(g, x + 11 * s, hy - 11 * s, 6.4 * s, '#7a5230');
      circ(g, x - 11 * s, hy - 11 * s, 3 * s, '#c9a06a', false); circ(g, x + 11 * s, hy - 11 * s, 3 * s, '#c9a06a', false);
      circ(g, x, hy, 14.5 * s, '#8a5f38');
      g.fillStyle = '#e6c491'; g.beginPath(); g.ellipse(x, hy + 6 * s, 7.6 * s, 5.6 * s, 0, 0, 7); g.fill();
      circ(g, x - 5.5 * s, hy - 3 * s, 2.2 * s, '#1c1c2e', false); circ(g, x + 5.5 * s, hy - 3 * s, 2.2 * s, '#1c1c2e', false);
      circ(g, x, hy + 3.4 * s, 2.8 * s, '#33241a', false);
    } else { // human with hat variants
      circ(g, x, hy, 13.5 * s, it.c2);
      circ(g, x - 5 * s, hy - 1 * s, 2.1 * s, '#1c1c2e', false); circ(g, x + 5 * s, hy - 1 * s, 2.1 * s, '#1c1c2e', false);
      g.strokeStyle = '#7a4a35'; g.lineWidth = 2; g.beginPath(); g.arc(x, hy + 4 * s, 5.4 * s, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
      circ(g, x - 9 * s, hy + 4.4 * s, 3 * s, 'rgba(255,140,140,0.6)', false); circ(g, x + 9 * s, hy + 4.4 * s, 3 * s, 'rgba(255,140,140,0.6)', false);
      if (v === 0) { // beard + spectacles
        g.fillStyle = 'rgba(240,240,245,0.92)';
        g.beginPath(); g.ellipse(x, hy + 10 * s, 9.5 * s, 7.5 * s, 0, 0, Math.PI); g.fill();
        g.strokeStyle = '#37415e'; g.lineWidth = 1.9 * s;
        g.beginPath(); g.arc(x - 5 * s, hy - 1 * s, 4.4 * s, 0, 7); g.stroke();
        g.beginPath(); g.arc(x + 5 * s, hy - 1 * s, 4.4 * s, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(x - 0.6 * s, hy - 1 * s); g.lineTo(x + 0.6 * s, hy - 1 * s); g.stroke();
      } else if (v === 3) { // hair buns + earrings
        circ(g, x - 13 * s, hy - 7 * s, 5.4 * s, '#4a2c20'); circ(g, x + 13 * s, hy - 7 * s, 5.4 * s, '#4a2c20');
        circ(g, x - 13.4 * s, hy + 4 * s, 2.2 * s, '#ffd23f', false); circ(g, x + 13.4 * s, hy + 4 * s, 2.2 * s, '#ffd23f', false);
      } else { // freckles + side hair
        g.fillStyle = 'rgba(122,74,53,0.8)';
        for (const [dx, dy] of [[-7, 2], [-4.4, 3.4], [4.4, 3.4], [7, 2]]) { g.beginPath(); g.arc(x + dx * s, hy + dy * s, 1 * s, 0, 7); g.fill(); }
        g.fillStyle = '#2e2018';
        g.beginPath(); g.ellipse(x - 12.6 * s, hy + 3 * s, 3.6 * s, 8 * s, 0.15, 0, 7); g.fill();
        g.beginPath(); g.ellipse(x + 12.6 * s, hy + 3 * s, 3.6 * s, 8 * s, -0.15, 0, 7); g.fill();
      }
      const hat = ['#37415e', '#8c2f39', '#1f6f5b'][v % 3];
      g.fillStyle = hat; g.strokeStyle = OUT; g.lineWidth = 2;
      if (v === 0) { rr(g, x - 15 * s, hy - 13 * s, 30 * s, 6 * s, 3 * s); g.fill(); g.stroke(); rr(g, x - 10 * s, hy - 24 * s, 20 * s, 12 * s, 4 * s); g.fill(); g.stroke(); }
      else if (v === 3) { g.beginPath(); g.arc(x, hy - 8 * s, 14 * s, Math.PI, 0); g.fill(); g.stroke(); g.fillRect(x - 14 * s, hy - 10 * s, 28 * s, 4.4 * s); circ(g, x, hy - 23 * s, 4.4 * s, '#fff8e6'); }
      else { g.beginPath(); g.moveTo(x - 16 * s, hy - 9 * s); g.quadraticCurveTo(x, hy - 30 * s, x + 16 * s, hy - 9 * s); g.quadraticCurveTo(x, hy - 3 * s, x - 16 * s, hy - 9 * s); g.fill(); g.stroke(); }
    }
    // spherical head shading + coat fold strokes: cast reads volumetric,
    // lit from the moon side like the rest of the plate.
    g.save(); g.beginPath(); g.arc(x, hy, 14.6 * s, 0, 7); g.clip();
    const hs = g.createRadialGradient(x - 7 * s, hy - 7 * s, 3 * s, x, hy, 17 * s);
    hs.addColorStop(0, 'rgba(255,246,214,0.18)'); hs.addColorStop(0.55, 'rgba(255,255,255,0)');
    hs.addColorStop(1, 'rgba(8,10,40,0.24)');
    g.fillStyle = hs; g.fillRect(x - 16 * s, hy - 16 * s, 32 * s, 32 * s); g.restore();
    g.strokeStyle = 'rgba(8,10,40,0.30)'; g.lineWidth = 2 * s; g.lineCap = 'round';
    for (const fx of [-9, 0, 9]) {
      g.beginPath(); g.moveTo(x + fx * s, base - 48 * s);
      g.quadraticCurveTo(x + (fx + 2.4) * s, base - 26 * s, x + fx * 1.25 * s, base - 4 * s); g.stroke();
    }
    g.strokeStyle = 'rgba(255,246,214,0.42)';
    g.beginPath(); g.moveTo(x - 12.6 * s, base - 46 * s);
    g.quadraticCurveTo(x - 14.6 * s, base - 24 * s, x - 13.4 * s, base - 4 * s); g.stroke();
    gloss(g, x - 7 * s, base - 40 * s, 5 * s, 12 * s);
    // v16 cast volume: fur/feather texture strokes on head + coat,
    // paws/hands at the arm ends, and a warm cheek-side light so each
    // passenger is a solid character, not a flat sticker.
    g.save(); g.lineCap = 'round';
    g.beginPath(); g.arc(x, hy, 14.6 * s, 0, 7); g.clip();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + it.variant * 0.7;
      const fx2 = x + Math.cos(a) * 11.6 * s, fy2 = hy + Math.sin(a) * 11.6 * s;
      g.strokeStyle = i % 2 ? 'rgba(255,246,214,0.18)' : 'rgba(8,10,40,0.20)';
      g.lineWidth = 1.35 * s;
      g.beginPath(); g.moveTo(fx2, fy2);
      g.lineTo(fx2 + Math.cos(a + 0.5) * 4.6 * s, fy2 + Math.sin(a + 0.5) * 4.6 * s); g.stroke();
    }
    g.restore();
    g.save(); g.beginPath();
    g.moveTo(x - 18.5 * s, base); g.quadraticCurveTo(x - 17 * s, base - 44 * s, x - 9 * s, base - 52 * s);
    g.lineTo(x + 9 * s, base - 52 * s); g.quadraticCurveTo(x + 17 * s, base - 44 * s, x + 18.5 * s, base); g.closePath(); g.clip();
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const cx2 = x + (((i * 37 + it.variant * 13) % 30) - 15) * s;
      const cy2 = base - (6 + ((i * 23) % 42)) * s;
      g.strokeStyle = i % 2 ? 'rgba(255,246,214,0.12)' : 'rgba(8,10,40,0.14)';
      g.lineWidth = 1.5 * s;
      g.beginPath(); g.moveTo(cx2, cy2); g.quadraticCurveTo(cx2 + 3 * s, cy2 + 4 * s, cx2 + 1 * s, cy2 + 8 * s); g.stroke();
    }
    g.restore();
    // paws / hands where the arms end
    circ(g, x - 13 * s, base - 13 * s, 4.4 * s, it.c2);
    circ(g, x + 14 * s, base - 17 * s, 4.4 * s, it.c2);
    g.strokeStyle = 'rgba(8,10,40,0.45)'; g.lineWidth = 1.3 * s; g.lineCap = 'round';
    for (const d of [-1, 1]) {
      g.beginPath(); g.moveTo(x + (d < 0 ? -14.6 : 12.4) * s, base - (d < 0 ? 11 : 15) * s);
      g.lineTo(x + (d < 0 ? -14.6 : 12.4) * s, base - (d < 0 ? 15.4 : 19.4) * s); g.stroke();
    }
    // cheek-side warm light (moon side), soft and low
    const cheek = g.createRadialGradient(x - 10 * s, hy + 4 * s, 1, x - 10 * s, hy + 4 * s, 11 * s);
    cheek.addColorStop(0, 'rgba(255,214,150,0.18)'); cheek.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = cheek; g.beginPath(); g.arc(x - 10 * s, hy + 4 * s, 11 * s, 0, 7); g.fill();
    // v19 painted cast planes: opaque side plane, shoulder caps, hem
    // trim and short directional brush marks. Crisp shapes, no overlay
    // wash, so volume rises without bringing back the v16 blur.
    g.save();
    g.beginPath(); g.moveTo(x - 18.5 * s, base); g.quadraticCurveTo(x - 17 * s, base - 44 * s, x - 9 * s, base - 52 * s);
    g.lineTo(x + 9 * s, base - 52 * s); g.quadraticCurveTo(x + 17 * s, base - 44 * s, x + 18.5 * s, base); g.closePath(); g.clip();
    g.fillStyle = 'rgba(8,10,40,0.24)';
    g.beginPath(); g.moveTo(x + 7 * s, base - 52 * s); g.lineTo(x + 17 * s, base - 44 * s);
    g.lineTo(x + 18.5 * s, base); g.lineTo(x + 9 * s, base); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,246,214,0.20)';
    g.beginPath(); g.moveTo(x - 17 * s, base - 44 * s); g.lineTo(x - 9 * s, base - 52 * s);
    g.lineTo(x - 5 * s, base - 52 * s); g.lineTo(x - 11 * s, base); g.lineTo(x - 18.5 * s, base); g.closePath(); g.fill();
    g.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const bx = x + (-14 + ((i * 11 + it.variant * 5) % 28)) * s;
      const by = base - (8 + ((i * 17 + it.variant * 7) % 40)) * s;
      g.strokeStyle = i % 2 ? 'rgba(255,246,214,0.30)' : 'rgba(8,10,40,0.30)';
      g.lineWidth = 1.9 * s;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + 5.5 * s, by - 3.2 * s); g.stroke();
    }
    g.restore();
    // shoulder caps + sleeve cuffs + hem trim (tailored silhouette)
    for (const d of [-1, 1]) {
      g.fillStyle = shade(it.c1, d < 0 ? 42 : -18); g.strokeStyle = OUT; g.lineWidth = 2 * s;
      g.beginPath(); g.ellipse(x + d * 13.5 * s, base - 45 * s, 7.4 * s, 5.2 * s, d * 0.45, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ffeec2';
      g.beginPath(); g.ellipse(x + d * 13.8 * s, base - (d < 0 ? 15 : 19) * s, 5.2 * s, 3.4 * s, d * 0.5, 0, 7); g.fill(); g.stroke();
    }
    g.strokeStyle = shade(it.c1, 58); g.lineWidth = 3 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 17.5 * s, base - 3.4 * s); g.quadraticCurveTo(x, base - 0.8 * s, x + 17.5 * s, base - 3.4 * s); g.stroke();
    // neck shadow + species markings, kept clear of the eyes
    g.fillStyle = 'rgba(8,10,40,0.30)';
    g.beginPath(); g.ellipse(x, hy + 14.5 * s, 8.6 * s, 3.6 * s, 0, 0, Math.PI); g.fill();
    g.strokeStyle = 'rgba(8,10,40,0.55)'; g.lineWidth = 1.7 * s; g.lineCap = 'round';
    if (v === 1) { // owl brow chevrons
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 2 * s, hy - 10 * s); g.lineTo(x + d * 8 * s, hy - 13 * s); g.stroke(); }
    } else if (v === 2 || v === 4) { // fox/cat forehead stripes
      for (const dx of [-6, 0, 6]) { g.beginPath(); g.moveTo(x + dx * s, hy - 13 * s); g.lineTo(x + dx * 0.82 * s, hy - 8 * s); g.stroke(); }
    } else if (v === 6) { // frog back spots
      g.fillStyle = 'rgba(30,92,51,0.72)';
      for (const [dx, dy] of [[-11, -2], [11, -2], [-7, 9], [7, 9]]) { g.beginPath(); g.arc(x + dx * s, hy + dy * s, 2 * s, 0, 7); g.fill(); }
    } else if (v === 7) { // bear muzzle line
      g.beginPath(); g.moveTo(x, hy + 6.4 * s); g.lineTo(x, hy + 9.4 * s); g.stroke();
    } else { // human ears + nose bridge
      circ(g, x - 13.4 * s, hy + 1 * s, 3.2 * s, it.c2);
      circ(g, x + 13.4 * s, hy + 1 * s, 3.2 * s, it.c2);
      g.strokeStyle = 'rgba(122,74,53,0.78)';
      g.beginPath(); g.moveTo(x, hy + 1.5 * s); g.lineTo(x - 1.6 * s, hy + 5 * s); g.lineTo(x + 1.4 * s, hy + 5.4 * s); g.stroke();
    }
  },
  cat(g, it) {
    const x = it.x, y = it.y;
    shadow(g, x, y + 3, 20);
    g.fillStyle = it.c1; g.strokeStyle = OUT; g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(x, y - 14, 19, 15, 0, 0, 7); g.fill(); g.stroke();
    circ(g, x - 13, y - 30, 11.5, it.c1);
    g.fillStyle = it.c1;
    g.beginPath(); g.moveTo(x - 22, y - 36); g.lineTo(x - 20, y - 49); g.lineTo(x - 13, y - 40); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - 5, y - 40); g.lineTo(x - 2, y - 50); g.lineTo(x + 2, y - 38); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = shade(it.c1, -50); g.lineWidth = 3;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 2 + i * 7, y - 26); g.lineTo(x + 2 + i * 7, y - 14); g.stroke(); }
    g.strokeStyle = it.c1; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + 17, y - 12); g.quadraticCurveTo(x + 34, y - 26, x + 28, y - 42); g.stroke();
    circ(g, x - 17, y - 31, 2, '#1c1c2e', false); circ(g, x - 9, y - 31, 2, '#1c1c2e', false);
    circ(g, x - 13, y - 26.5, 1.8, '#c94f6d', false);
  },
  umbrella(g, it) {
    g.strokeStyle = '#4a2f1d'; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(it.x, it.y + 34); g.lineTo(it.x, it.y - 6); g.stroke();
    g.fillStyle = it.c1; g.strokeStyle = OUT; g.lineWidth = 2.4;
    g.beginPath(); g.arc(it.x, it.y - 4, 34, Math.PI, 0);
    for (let i = 0; i < 4; i++) g.arc(it.x - 25.5 + i * 17, it.y - 4, 8.5, Math.PI, 0, true);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.moveTo(it.x, it.y - 38); g.arc(it.x, it.y - 4, 34, Math.PI * 1.5, Math.PI * 1.78); g.lineTo(it.x, it.y - 4); g.closePath(); g.fill();
    circ(g, it.x, it.y - 40, 3.6, '#ffd23f');
  },
  telescope(g, it) {
    g.save(); g.translate(it.x, it.y); g.rotate(-0.62);
    g.fillStyle = it.c1; rr(g, -8, -9, 52, 18, 7); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = '#8a5a34'; rr(g, 34, -11, 14, 22, 5); g.fill(); g.stroke();
    circ(g, 48, 0, 7, '#aee9ff');
    g.restore();
    g.strokeStyle = '#4a2f1d'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(it.x, it.y + 8); g.lineTo(it.x - 14, it.y + 44); g.stroke();
    g.beginPath(); g.moveTo(it.x, it.y + 8); g.lineTo(it.x + 15, it.y + 44); g.stroke();
  },
  crate(g, it) {
    shadow(g, it.x, it.y + 3, 26);
    // top + side faces: volumetric box, not a flat square
    g.fillStyle = shade(it.c1, 42); g.strokeStyle = OUT; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(it.x - 21, it.y - 40); g.lineTo(it.x - 13, it.y - 50); g.lineTo(it.x + 29, it.y - 50); g.lineTo(it.x + 21, it.y - 40); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(it.c1, -34);
    g.beginPath(); g.moveTo(it.x + 21, it.y - 40); g.lineTo(it.x + 29, it.y - 50); g.lineTo(it.x + 29, it.y - 10); g.lineTo(it.x + 21, it.y); g.closePath(); g.fill(); g.stroke();
    const cg3 = g.createLinearGradient(it.x - 21, 0, it.x + 21, 0);
    cg3.addColorStop(0, shade(it.c1, 24)); cg3.addColorStop(1, shade(it.c1, -24));
    g.fillStyle = cg3; rr(g, it.x - 21, it.y - 40, 42, 40, 4); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
    g.strokeStyle = 'rgba(60,36,16,0.75)'; g.lineWidth = 3;
    g.strokeRect(it.x - 15, it.y - 34, 30, 28);
    g.beginPath(); g.moveTo(it.x - 21, it.y - 40); g.lineTo(it.x + 21, it.y); g.moveTo(it.x + 21, it.y - 40); g.lineTo(it.x - 21, it.y); g.stroke();
    g.strokeStyle = 'rgba(70,42,18,0.45)'; g.lineWidth = 1.6;
    for (const gy of [-30, -20, -10]) { g.beginPath(); g.moveTo(it.x - 18, it.y + gy); g.quadraticCurveTo(it.x, it.y + gy + 2.4, it.x + 18, it.y + gy); g.stroke(); }
    gloss(g, it.x - 10, it.y - 32, 9, 4);
  },
  dockCrate(g, it) { DRAW.crate(g, it); },
  barrel(g, it) {
    shadow(g, it.x, it.y + 3, 19);
    const grad = g.createLinearGradient(it.x - 16, 0, it.x + 16, 0);
    grad.addColorStop(0, shade(it.c1, -30)); grad.addColorStop(0.5, shade(it.c1, 26)); grad.addColorStop(1, shade(it.c1, -30));
    g.fillStyle = grad; g.strokeStyle = OUT; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(it.x - 14, it.y - 42); g.quadraticCurveTo(it.x - 19, it.y - 21, it.x - 14, it.y);
    g.lineTo(it.x + 14, it.y); g.quadraticCurveTo(it.x + 19, it.y - 21, it.x + 14, it.y - 42); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(it.c1, 34); g.beginPath(); g.ellipse(it.x, it.y - 42, 14, 5, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(52,30,14,0.55)'; g.lineWidth = 1.8;
    for (const sx of [-9, -4.5, 0, 4.5, 9]) { g.beginPath(); g.moveTo(it.x + sx, it.y - 41); g.quadraticCurveTo(it.x + sx * 1.28, it.y - 21, it.x + sx, it.y - 1); g.stroke(); }
    g.strokeStyle = '#37415e'; g.lineWidth = 3.4;
    for (const yy of [-34, -21, -8]) { g.beginPath(); g.moveTo(it.x - 16.5, it.y + yy); g.quadraticCurveTo(it.x, it.y + yy + 4, it.x + 16.5, it.y + yy); g.stroke(); }
    gloss(g, it.x - 6, it.y - 26, 4.4, 11);
  },
  sack(g, it) {
    shadow(g, it.x, it.y + 3, 18);
    g.fillStyle = it.c1; g.strokeStyle = OUT; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(it.x - 15, it.y); g.quadraticCurveTo(it.x - 19, it.y - 26, it.x - 7, it.y - 34);
    g.lineTo(it.x + 7, it.y - 34); g.quadraticCurveTo(it.x + 19, it.y - 26, it.x + 15, it.y); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#8a5a34'; g.lineWidth = 3; g.beginPath(); g.moveTo(it.x - 8, it.y - 32); g.lineTo(it.x + 8, it.y - 32); g.stroke();
    g.fillStyle = 'rgba(90,60,30,0.8)'; g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center';
    g.fillText('✉', it.x, it.y - 12);
    gloss(g, it.x - 7, it.y - 22, 5, 9);
  },
  lampPost(g, it) {
    g.strokeStyle = '#26304e'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(it.x, it.y + 60); g.lineTo(it.x, it.y - 64); g.stroke();
    g.beginPath(); g.moveTo(it.x, it.y - 64); g.quadraticCurveTo(it.x + 26, it.y - 70, it.x + 30, it.y - 48); g.stroke();
    const glow = g.createRadialGradient(it.x + 30, it.y - 34, 3, it.x + 30, it.y - 34, 44);
    glow.addColorStop(0, 'rgba(255,214,110,0.8)'); glow.addColorStop(1, 'rgba(255,214,110,0)');
    g.fillStyle = glow; g.fillRect(it.x - 16, it.y - 80, 92, 92);
    g.fillStyle = it.c1; rr(g, it.x + 19, it.y - 48, 22, 28, 6); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = '#26304e'; g.beginPath(); g.moveTo(it.x + 15, it.y - 48); g.lineTo(it.x + 30, it.y - 60); g.lineTo(it.x + 45, it.y - 48); g.closePath(); g.fill();
    circ(g, it.x + 30, it.y - 34, 6, '#fff3c4', false);
  },
  buoy(g, it) {
    shadow(g, it.x, it.y + 16, 24);
    g.fillStyle = it.c1; g.strokeStyle = OUT; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(it.x - 17, it.y + 14); g.lineTo(it.x - 9, it.y - 16); g.lineTo(it.x + 9, it.y - 16); g.lineTo(it.x + 17, it.y + 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff8e6'; g.fillRect(it.x - 13.5, it.y - 4, 27, 9);
    circ(g, it.x, it.y - 23, 7, '#ffe95e');
    g.strokeStyle = 'rgba(190,230,255,0.7)'; g.lineWidth = 2.6;
    g.beginPath(); g.ellipse(it.x, it.y + 17, 27, 6, 0, 0, 7); g.stroke();
    gloss(g, it.x - 7, it.y - 8, 4, 9);
  },
  fish(g, it) {
    const s = it.s || 1;
    g.save(); g.translate(it.x, it.y); g.rotate(-0.5); g.scale(s, s);
    g.fillStyle = it.c1; g.strokeStyle = OUT; g.lineWidth = 2.2;
    g.beginPath(); g.ellipse(0, 0, 21, 10, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(18, 0); g.lineTo(32, -11); g.lineTo(32, 11); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(it.c1, -36); g.beginPath(); g.moveTo(-4, -8); g.lineTo(4, -17); g.lineTo(9, -7); g.closePath(); g.fill();
    circ(g, -13, -2, 2.6, '#1c1c2e', false);
    g.restore();
    g.strokeStyle = 'rgba(190,230,255,0.8)'; g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(it.x, it.y + 16, 26, 5.5, 0, 0, 7); g.stroke();
    for (let i = 0; i < 4; i++) circ(g, it.x - 16 + i * 10, it.y + 8 - (i % 2) * 5, 2.2, 'rgba(220,245,255,0.9)', false);
  },
  reeds(g, it) {
    g.strokeStyle = it.c1; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = it.x + (i - 4) * 7, h = 52 + ((i * 29) % 34);
      g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, it.y + 14); g.quadraticCurveTo(x + (i % 3 - 1) * 7, it.y - h * 0.6, x + (i % 3 - 1) * 12, it.y - h); g.stroke();
      if (i % 3 === 0) { g.fillStyle = '#8a5a34'; rr(g, x + (i % 3 - 1) * 12 - 3.4, it.y - h - 15, 6.8, 19, 3.4); g.fill(); }
    }
  },
  bunting(g, it) {
    const n = it.n || 8, cols = ['#ff5d8f', '#ffd23f', '#4dd8ff', '#8dff6a'];
    g.strokeStyle = 'rgba(16,20,48,0.9)'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(it.x - 204, it.y - 22); g.quadraticCurveTo(it.x, it.y + 34, it.x + 204, it.y - 22); g.stroke();
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const x = (1 - t) * (1 - t) * (it.x - 204) + 2 * (1 - t) * t * it.x + t * t * (it.x + 204);
      const y = (1 - t) * (1 - t) * (it.y - 22) + 2 * (1 - t) * t * (it.y + 34) + t * t * (it.y - 22);
      g.fillStyle = it.c1 !== '#ff5d8f' ? it.c1 : cols[i % cols.length];
      g.strokeStyle = OUT; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.lineTo(x, y + 15); g.closePath(); g.fill(); g.stroke();
    }
  },
  starCluster(g, it) {
    const n = it.n || 5;
    for (let i = 0; i < n; i++) {
      const x = it.x + (i - (n - 1) / 2) * 34, y = it.y + (i % 2) * 16 - 8, s = 9;
      g.fillStyle = it.c1; g.strokeStyle = OUT; g.lineWidth = 1.6;
      g.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? s * 0.45 : s;
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.closePath(); g.fill(); g.stroke();
    }
  },
  deckLamps(g, it) {
    const n = it.n || 4;
    for (let i = 0; i < n; i++) {
      const x = it.x + (i - (n - 1) / 2) * 118, y = it.y;
      const glow = g.createRadialGradient(x, y - 12, 2, x, y - 12, 26);
      glow.addColorStop(0, 'rgba(255,214,110,0.75)'); glow.addColorStop(1, 'rgba(255,214,110,0)');
      g.fillStyle = glow; g.fillRect(x - 27, y - 39, 54, 54);
      g.fillStyle = it.c1; rr(g, x - 9, y - 24, 18, 22, 6); g.fill();
      g.strokeStyle = OUT; g.lineWidth = 2.2; g.stroke();
      g.fillStyle = '#26304e'; g.beginPath(); g.moveTo(x - 12, y - 24); g.lineTo(x, y - 34); g.lineTo(x + 12, y - 24); g.closePath(); g.fill();
      circ(g, x, y - 13, 4.6, '#fff3c4', false);
    }
  },
  reflection(g, it) {
    for (let i = 0; i < 6; i++) {
      g.globalAlpha = 0.5 - i * 0.06; g.fillStyle = it.c1;
      const w = 34 - i * 3.4;
      rr(g, it.x - w / 2 + Math.sin(i * 2.2) * 5, it.y + i * 15, w, 5.5, 2.8); g.fill();
    }
    g.globalAlpha = 1;
  },
};

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const cl = v => Math.max(0, Math.min(255, v));
  const r = cl((n >> 16) + amt), gg = cl(((n >> 8) & 255) + amt), b = cl((n & 255) + amt);
  return `rgb(${r},${gg},${b})`;
}

// Patterned/lit overlays, painted in item-local coords over the item so
// both tells read at a glance in play and in the codex proof cards.
function tellOverlay(g, it) {
  const cy = it.y + ({ passenger: -42, crate: -20, barrel: -21, sack: -18, umbrella: -18, lifering: 0, buoy: -6 }[it.type] || -14);
  if (it.lit) {
    const glow = g.createRadialGradient(it.x, cy, 4, it.x, cy, 62);
    glow.addColorStop(0, 'rgba(255,233,94,0.85)'); glow.addColorStop(0.45, 'rgba(255,184,77,0.38)'); glow.addColorStop(1, 'rgba(255,184,77,0)');
    g.fillStyle = glow; g.fillRect(it.x - 64, cy - 64, 128, 128);
    circ(g, it.x, cy, 9, '#fff6c9', false);
    g.strokeStyle = 'rgba(255,233,94,0.9)'; g.lineWidth = 3; g.lineCap = 'round';
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(it.x + Math.cos(a) * 16, cy + Math.sin(a) * 16); g.lineTo(it.x + Math.cos(a) * 27, cy + Math.sin(a) * 27); g.stroke(); }
  }
  if (it.pattern) {
    g.save(); g.beginPath(); g.ellipse(it.x, cy, 30, 36, 0, 0, 7); g.clip();
    for (let row = -3; row <= 3; row++) for (let col = -2; col <= 2; col++) {
      const px = it.x + col * 17 + (row % 2 ? 8 : 0), py = cy + row * 15;
      circ(g, px, py, 5.2, (row + col) % 2 ? '#ffe95e' : '#ffffff');
    }
    g.restore();
  }
}

export function drawPanel(g, scene, side, t) {
  const items = side === 'left' ? scene.left : scene.right;
  // backdrop is seeded/static per crossing: render once, blit both panels
  const bgKey = scene.seed || 1;
  if (!BG_CACHE.has(bgKey)) {
    const bg = document.createElement('canvas'); bg.width = PW; bg.height = PH;
    drawBackdrop(bg.getContext('2d'), scene.route, scene.seed, t);
    if (BG_CACHE.size > 8) BG_CACHE.clear();
    BG_CACHE.set(bgKey, bg);
  }
  g.drawImage(BG_CACHE.get(bgKey), 0, 0);
  // order: sky, landmark, ferry hull, then items by layer
  const layer = { moon: 1, cloud: 2, bird: 2, shooting: 2, starCluster: 2, landmark: 3, mast: 4, flag: 5, chimney: 5, smoke: 5, bunting: 5, bulbs: 6, sign: 7, wheel: 7, umbrella: 8, telescope: 8, passenger: 9, cat: 9, crate: 9, barrel: 9, sack: 9, lifering: 10, portholes: 10, anchor: 10, rope: 10, deckLamps: 10, lampPost: 11, buoy: 11, fish: 11, reeds: 12, reflection: 4, dockCrate: 11 };
  const sorted = [...items].sort((a, b) => (layer[a.type] || 8) - (layer[b.type] || 8));
  let hullDrawn = false;
  const paintHull = () => {
    const L = scene.layout || { dx: 0, dy: 0, sx: 1 };
    g.save();
    g.translate(300 + (L.flip ? -L.dx : L.dx), 330 + L.dy);
    g.scale(L.flip ? -L.sx : L.sx, 1); g.translate(-300, -330);
    drawFerryHull(g, scene.route);
    g.restore();
  };
  for (const it of sorted) {
    if (!hullDrawn && (layer[it.type] || 8) >= 4) { paintHull(); hullDrawn = true; }
    if (it.hidden) continue;
    const paint = (ox, oy, alpha) => {
      g.save();
      g.globalAlpha = alpha;
      if (it.grey) g.filter = 'grayscale(1)';
      g.translate(it.x + (it.dx || 0) + ox, it.y + (it.dy || 0) + oy);
      if (it.rot) g.rotate(it.rot);
      g.scale((it.mirror ? -1 : 1) * (it.flip < 0 ? -1 : 1) * (it.sx || 1), it.sy || 1);
      g.translate(-it.x, -it.y);
      DRAW[it.type](g, it, scene.route);
      tellOverlay(g, it);
      g.restore();
    };
    if (it.double) paint(34, -14, 0.92); // painted twice, offset twin
    paint(0, 0, it.alpha == null ? 1 : it.alpha);
  }
  if (!hullDrawn) paintHull();
  // v15 cast reflections: broken coat-colour streaks under the hull.
  // Drawn from this panel's own passengers, so a recoloured/vanished
  // passenger reflects truthfully instead of adding a second lie.
  g.save(); g.lineCap = 'round';
  for (const it of items) {
    if (it.type !== 'passenger' || it.hidden) continue;
    const rx = it.x + (it.dx || 0), ry = 416 + (scene.layout?.dy || 0);
    for (let k = 0; k < 6; k++) {
      const w = (26 - k * 3) * (it.sx || 1);
      g.strokeStyle = it.c1; g.globalAlpha = 0.27 - k * 0.036; g.lineWidth = 3.6;
      g.beginPath(); g.moveTo(rx - w / 2 + (k % 2 ? 4 : -4), ry + k * 8);
      g.lineTo(rx + w / 2 + (k % 2 ? 4 : -4), ry + k * 8); g.stroke();
    }
  }
  g.restore(); g.globalAlpha = 1;
  // v15 foreground deck rail in FRONT of the cast: the nearest ferry
  // layer, so passengers stand behind a rail instead of on a flat stage.
  {
    const L = scene.layout || { dx: 0, dy: 0, sx: 1 };
    g.save();
    g.translate(300 + (L.flip ? -L.dx : L.dx), 330 + L.dy);
    g.scale(L.flip ? -L.sx : L.sx, 1); g.translate(-300, -330);
    g.strokeStyle = 'rgba(16,18,44,0.92)'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(64, 324); g.lineTo(536, 324); g.stroke();
    g.strokeStyle = 'rgba(255,214,140,0.75)'; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(64, 322.4); g.lineTo(536, 322.4); g.stroke();
    g.strokeStyle = 'rgba(16,18,44,0.92)'; g.lineWidth = 3.4;
    for (let x = 78; x <= 528; x += 30) { g.beginPath(); g.moveTo(x, 324); g.lineTo(x, 338); g.stroke(); }
    g.restore();
  }
  // v24: foreground lantern/rope clutter retired for clean architecture.
  for (const fx of []) {
    const glow = g.createRadialGradient(fx, 448, 4, fx, 448, 62);
    glow.addColorStop(0, 'rgba(255,214,110,0.75)'); glow.addColorStop(1, 'rgba(255,214,110,0)');
    g.fillStyle = glow; g.fillRect(fx - 64, 384, 128, 128);
    g.strokeStyle = '#26304e'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(fx, PH); g.lineTo(fx, 466); g.stroke();
    g.fillStyle = '#ffd98a'; rr(g, fx - 15, 428, 30, 38, 8); g.fill();
    g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
    g.fillStyle = '#26304e'; g.beginPath(); g.moveTo(fx - 19, 428); g.lineTo(fx, 412); g.lineTo(fx + 19, 428); g.closePath(); g.fill();
    circ(g, fx, 447, 8, '#fff3c4', false);
  }
  g.strokeStyle = 'rgba(232,207,158,0.85)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(30, 492); g.quadraticCurveTo(300, 528, PW - 30, 492); g.stroke();
  g.strokeStyle = 'rgba(90,60,30,0.9)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(30, 496); g.quadraticCurveTo(300, 532, PW - 30, 496); g.stroke();
  // painted texture: seeded brush dabs + grain + vignette over the whole
  // plate (identical both manifests), pushing vector toward painted.
  // Cached per seed on an offscreen plate: ~1k strokes drawn once, then
  // blitted, so the painted class costs no per-frame time.
  const texKey = scene.seed || 1;
  if (TEX_CACHE.has(texKey)) {
    g.drawImage(TEX_CACHE.get(texKey), 0, 0);
    g.strokeStyle = 'rgba(255,238,194,0.74)'; g.lineWidth = 2.6; g.strokeRect(5, 5, PW - 10, PH - 10);
    return;
  }
  const realG = g;
  const texCanvas = document.createElement('canvas');
  texCanvas.width = PW; texCanvas.height = PH;
  g = texCanvas.getContext('2d');
  const pr = rng(texKey * 17 + 9);
  g.save(); g.beginPath(); g.rect(0, 0, PW, PH); g.clip();
  // directional brushwork: strokes follow the form — long horizontal
  // sweeps in sky/water, short dabs on the ferry band — with warm impasto
  // flecks on lit edges, so the plate reads painted, not filtered.
  for (let i = 0; i < 80; i++) { // v24 crisp: texture must not blur clean architecture
    const x = pr() * PW, y = pr() * PH;
    const band = y > 200 && y < 420;
    const len = band ? 7 + pr() * 18 : 22 + pr() * 54;
    const warm = pr() > 0.52;
    g.strokeStyle = warm ? `rgba(255,238,196,${0.028 + pr() * 0.035})` : `rgba(6,10,38,${0.035 + pr() * 0.04})`;
    g.lineWidth = 1.6 + pr() * 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y + (pr() - 0.5) * (band ? 9 : 4), x + len, y + (pr() - 0.5) * 6);
    g.stroke();
  }
  for (let i = 0; i < 52; i++) { // impasto flecks, denser near light band
    const x = pr() * PW, y = 120 + pr() * 330;
    g.fillStyle = `rgba(255,246,214,${0.045 + pr() * 0.06})`;
    g.beginPath(); g.ellipse(x, y, 1.8 + pr() * 3, 0.9 + pr() * 1.2, (pr() - 0.5) * 0.7, 0, 7); g.fill();
  }
  for (let i = 0; i < 50; i++) {
    g.fillStyle = pr() > 0.5 ? 'rgba(255,248,230,0.045)' : 'rgba(6,10,34,0.055)';
    g.fillRect(pr() * PW, pr() * PH, 1.3, 1.3);
  }
  // warm key-light glaze from the moon side, cool falloff opposite:
  // one consistent light across the whole plate (form, not flat fill).
  const key = g.createRadialGradient(90, 70, 60, 90, 70, 720);
  key.addColorStop(0, 'rgba(255,232,170,0.07)'); key.addColorStop(0.55, 'rgba(255,232,170,0)');
  key.addColorStop(1, 'rgba(8,12,54,0.09)');
  g.fillStyle = key; g.fillRect(0, 0, PW, PH);
  const vig = g.createRadialGradient(300, 250, 210, 300, 260, 470);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(4,6,26,0.18)');
  g.fillStyle = vig; g.fillRect(0, 0, PW, PH);
  const shaft = g.createLinearGradient(0, 0, PW, PH);
  shaft.addColorStop(0, 'rgba(255,236,180,0.05)'); shaft.addColorStop(0.5, 'rgba(255,255,255,0)'); shaft.addColorStop(1, 'rgba(10,10,50,0.07)');
  g.fillStyle = shaft; g.fillRect(0, 0, PW, PH);
  g.restore();
  if (TEX_CACHE.size > 8) TEX_CACHE.clear();
  TEX_CACHE.set(texKey, texCanvas);
  realG.drawImage(texCanvas, 0, 0);
  // paper manifest frame inner line
  realG.strokeStyle = 'rgba(255,238,194,0.74)'; realG.lineWidth = 2.6; realG.strokeRect(5, 5, PW - 10, PH - 10);
}
const TEX_CACHE = new Map();
const BG_CACHE = new Map();

// Codex proof: draw one real item before/after a tell, using the same
// DRAW + applyTell the game itself uses. Returns the example label.
const CODEX_ICON = {
  recoloured: ['passenger', '#e4572e', 'owl passenger', 1], vanished: ['lampPost', '#ffd98a', 'dock lantern', 0],
  swapped: ['crate', '#b07d4f', 'cargo crate', 0], turned: ['flag', '#ffd23f', 'ferry flag', 0],
  counted: ['bulbs', '#ffd23f', 'lantern string', 0], mirrored: ['fish', '#7fd8e8', 'jumping fish', 0],
  moved: ['buoy', '#ff6b5e', 'buoy', 0], inverted: ['umbrella', '#ffd23f', 'umbrella', 0],
  enlarged: ['cat', '#f4a259', 'ship cat', 0], shrunk: ['barrel', '#8a5a34', 'barrel', 0],
  faded: ['moon', '#ffedb3', 'moon', 0], tilted: ['sign', '#ffb84d', 'name board', 0],
  lifted: ['sack', '#c9b18c', 'mail sack', 0], doubled: ['lifering', '#ff6b5e', 'life ring', 0],
  stretched: ['passenger', '#2e86ab', 'frog passenger', 6], greyed: ['passenger', '#bc4b8c', 'fox passenger', 2],
  patterned: ['passenger', '#5e60ce', 'bear passenger', 7], shaped: ['cloud', '#f4f8ff', 'cloud', 0],
  lit: ['lampPost', '#ffd98a', 'dock lantern', 0], toppled: ['barrel', '#8a5a34', 'barrel', 0],
};
export function drawTellExample(g, tell, x, y, after) {
  const [type, c1, label, variant] = CODEX_ICON[tell];
  const it = { id: 0, type, x: 0, y: 0, s: 1.05, c1, c2: '#f2c79b', label, n: 7, flip: 1, rot: 0, hidden: false, dx: 0, dy: 0, sx: 1, sy: 1, alpha: 1, grey: false, double: false, variant, slot: true };
  // anchor each icon type so it sits centred in its codex cell
  const anchorY = { passenger: 44, lampPost: 36, crate: 24, flag: 4, bulbs: 24, fish: 0, buoy: 8, umbrella: 16, cat: 26, barrel: 24, moon: 0, sign: 0, sack: 36, lifering: 0 }[type] || 0;
  if (type === 'bulbs') { // lantern string is drawn at panel coords: recentre
    g.save(); g.translate(x, y); g.scale(0.5, 0.5); g.translate(0, -2);
    if (after) applyTell(it, tell, 1);
    if (!it.hidden) DRAW.bulbs(g, it, ROUTES[0]);
    g.restore(); return label;
  }
  if (after) {
    if (tell === 'swapped') it.dx = 26;
    else applyTell(it, tell, 1);
  }
  const paint = (ox, oy, alpha) => {
    g.save(); g.globalAlpha = alpha;
    if (it.grey) g.filter = 'grayscale(1)';
    g.translate(x + (it.dx || 0) + ox, y + anchorY + (it.dy || 0) + oy);
    if (it.rot) g.rotate(it.rot);
    // v19: fit every proof icon inside its cell — sign/cloud/moon used
    // to clip at the cell edges and read as blur, not as the tell.
    const fit = tell === 'enlarged' || tell === 'stretched' ? 0.72
      : type === 'passenger' ? 0.8 : type === 'sign' ? 0.68
      : type === 'cloud' ? 0.76 : type === 'moon' ? 0.82
      : type === 'umbrella' ? 0.9 : 1.05;
    g.scale((it.flip < 0 ? -1 : 1) * (it.sx || 1) * fit, (it.sy || 1) * fit);
    DRAW[type](g, it, ROUTES[0]);
    tellOverlay(g, it);
    g.restore();
  };
  if (it.double) paint(30, -12, 0.92);
  if (!it.hidden) paint(0, 0, it.alpha);
  return label;
}
