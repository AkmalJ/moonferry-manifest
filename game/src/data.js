// MOONFERRY MANIFEST — data: routes, ferrymen, tell kinds, seeded crossings.
// 72 crossings (6 routes x 12), 18 misprints each = 1296 proven differences,
// 20 tell kinds (every one a real visible transform, counted in the codex),
// 6 crossing modes that change the rules, 6 ferrymen to accuse.

export const TELLS = [
  { id: 'recoloured', label: 'RECOLOURED', short: 'RECOL', color: '#ff5d8f' },
  { id: 'vanished',   label: 'VANISHED',   short: 'VANISH', color: '#4dd8ff' },
  { id: 'swapped',    label: 'SWAPPED',    short: 'SWAP',  color: '#ffd23f' },
  { id: 'turned',     label: 'TURNED',     short: 'TURNED',   color: '#8dff6a' },
  { id: 'counted',    label: 'COUNTED',    short: 'COUNTED',  color: '#ff9f43' },
  { id: 'mirrored',   label: 'MIRRORED',   short: 'MIRROR', color: '#c792ff' },
  { id: 'moved',      label: 'MOVED',      short: 'MOVED',    color: '#4dffc3' },
  { id: 'inverted',   label: 'INVERTED',   short: 'INVERT', color: '#ff6b5e' },
  { id: 'enlarged',   label: 'ENLARGED',   short: 'ENLARG', color: '#ffe95e' },
  { id: 'shrunk',     label: 'SHRUNK',     short: 'SHRUNK',   color: '#7fd8e8' },
  { id: 'faded',      label: 'FADED',      short: 'FADED',    color: '#ffb3c7' },
  { id: 'tilted',     label: 'TILTED',     short: 'TILTED',   color: '#aef2b0' },
  { id: 'lifted',     label: 'LIFTED',     short: 'LIFTED',   color: '#ffd98a' },
  { id: 'doubled',    label: 'DOUBLED',    short: 'DOUBLE',  color: '#ff8a7a' },
  { id: 'stretched',  label: 'STRETCHED',  short: 'STRETCH',  color: '#c9b8ff' },
  { id: 'greyed',     label: 'GREYED',     short: 'GREYED',   color: '#cfd8ea' },
  { id: 'patterned',  label: 'PATTERNED',  short: 'PATTERN',  color: '#ff7ab6' },
  { id: 'shaped',     label: 'SHAPED',     short: 'SHAPED',   color: '#6ee7ff' },
  { id: 'lit',        label: 'LIT',        short: 'LIT',      color: '#ffe95e' },
  { id: 'toppled',    label: 'TOPPLED',    short: 'TOPPLE',   color: '#b8ff8a' },
];

// Crossing modes: a named rule change per leg, shown in HUD and atlas.
export const MODES = [
  { id: 'calm',  name: 'Calm Crossing', tag: 'CALM',  time: 240, hints: 3, penalty: 5,  desc: 'standard manifest rules' },
  { id: 'fog',   name: 'Lantern Fog',   tag: 'FOG',   time: 270, hints: 4, penalty: 5,  desc: 'fog bands drift over the arrival manifest' },
  { id: 'rush',  name: 'Bell Rush',     tag: 'RUSH',  time: 150, hints: 3, penalty: 5,  desc: 'the bell rings early — 150 seconds' },
  { id: 'keen',  name: 'Keen Eye',      tag: 'KEEN',  time: 240, hints: 5, penalty: 5,  desc: 'loupe starts open, five hints' },
  { id: 'dark',  name: 'Dark Water',    tag: 'DARK',  time: 270, hints: 3, penalty: 5,  desc: 'both manifests dimmed to lantern light' },
  { id: 'hands', name: 'Two Hands',     tag: '2 HANDS', time: 240, hints: 6, penalty: 10, desc: 'six hints, but a miss costs −10s' },
];

export const FERRYMEN = [
  { name: 'Old Bram',   role: 'Harbourmaster', coat: '#31517d', hat: 'cap',    skin: '#f2c79b', signs: ['counted', 'moved'],       motto: 'Counts every lantern twice.' },
  { name: 'Sister Wren', role: 'Lantern Keeper', coat: '#7d3158', hat: 'hood', skin: '#e8b08a', signs: ['recoloured', 'mirrored'], motto: 'Paints by moonlight only.' },
  { name: 'Captain Ilo', role: 'Night Captain', coat: '#1f6f5b', hat: 'tricorn', skin: '#c98a5e', signs: ['turned', 'inverted'],  motto: 'Sails the river backwards.' },
  { name: 'Pell the Clerk', role: 'Manifest Clerk', coat: '#6b4a9e', hat: 'bowler', skin: '#f6d7b0', signs: ['swapped', 'counted'], motto: 'Never signs his own name.' },
  { name: 'Madame Sable', role: 'Cargo Widow', coat: '#8c2f39', hat: 'veil',   skin: '#d99e73', signs: ['vanished', 'recoloured'], motto: 'Her crates arrive lighter.' },
  { name: 'Young Tov',  role: 'Deckhand',       coat: '#b96a1e', hat: 'beanie', skin: '#a96b42', signs: ['moved', 'vanished'],    motto: 'Always somewhere else.' },
];

export const ROUTES = [
  { name: 'Moonlit Harbour', landmark: 'lighthouse', sky: ['#101c4e', '#27407e', '#4a6fa5'], water: ['#123a5e', '#0b2742'], hill: '#1b2c56', trim: '#ffb84d', hull: '#7a3b2e', roof: '#2e8f86', accent: '#ffd23f' },
  { name: 'Ember Marsh',     landmark: 'windmill',   sky: ['#2b1035', '#5e2144', '#a34a3a'], water: ['#3a1c33', '#22102a'], hill: '#3c1a38', trim: '#ff9f43', hull: '#5e2f4e', roof: '#d96f32', accent: '#ffe29a' },
  { name: 'Glacier Reach',   landmark: 'dome',       sky: ['#0a1e3c', '#173f6e', '#3f7fae'], water: ['#0f3550', '#081f33'], hill: '#cfe8f5', trim: '#ff7a66', hull: '#274b73', roof: '#e8f4fb', accent: '#aee9ff' },
  { name: 'Verdant Canal',   landmark: 'bridge',     sky: ['#0c2b26', '#17503f', '#2f7d5a'], water: ['#0e3d33', '#07251f'], hill: '#123d2e', trim: '#ffd23f', hull: '#6e4520', roof: '#3fae6a', accent: '#d8ffb0' },
  { name: 'Rosewater Bay',   landmark: 'pagoda',     sky: ['#33102e', '#66204e', '#a34a6e'], water: ['#401a3d', '#260f2c'], hill: '#471b40', trim: '#ffc2d4', hull: '#71304a', roof: '#e56b8c', accent: '#fff0c9' },
  { name: 'Starfall Strait', landmark: 'crane',      sky: ['#160b38', '#33206e', '#5a3fae'], water: ['#1c1450', '#0e0a33'], hill: '#241557', trim: '#4dd8ff', hull: '#3a2f73', roof: '#7a5cff', accent: '#ffe95e' },
];

const CROSSING_NAMES = [
  'First Bell', 'Low Water', 'Gull Post', 'Amber Wake', 'Quiet Manifest', 'Last Lantern',
  'Second Bell', 'Harbour Ink', 'Tide Petition', 'Lantern Audit', 'Salt Ledger', 'Moon Post',
  'Reed Smoke', 'Ember Drift', 'Frog Choir', 'Copper Dusk', 'Marsh Ledger', 'Slow Sparks',
  'Cinder Wake', 'Reed Petition', 'Ember Audit', 'Frog Ledger', 'Copper Post', 'Marsh Bell',
  'Ice Bell', 'Pale Crossing', 'Aurora Toll', 'Frozen Ink', 'North Manifest', 'Thaw Line',
  'Glacier Ink', 'Ice Petition', 'Aurora Audit', 'Pale Ledger', 'North Post', 'Thaw Bell',
  'Willow Gate', 'Green Ledger', 'Firefly Toll', 'Canal Hymn', 'Moss Manifest', 'Verdant Bell',
  'Willow Ink', 'Canal Petition', 'Firefly Audit', 'Moss Ledger', 'Green Post', 'Verdant Wake',
  'Rose Wake', 'Petal Ledger', 'Blush Crossing', 'Velvet Toll', 'Rose Manifest', 'Dawn Petition',
  'Rose Ink', 'Petal Petition', 'Blush Audit', 'Velvet Ledger', 'Rose Post', 'Dawn Bell',
  'Starfall Bell', 'Comet Ledger', 'Meteor Toll', 'Violet Wake', 'Astral Manifest', 'Final Crossing',
  'Comet Ink', 'Meteor Petition', 'Star Audit', 'Violet Ledger', 'Astral Post', 'Last Manifest',
];

export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];

export const CROSSINGS = CROSSING_NAMES.map((name, i) => ({
  index: i,
  name,
  route: Math.floor(i / 12),
  leg: (i % 12) + 1,
  mode: MODES[i % 6],
  misprints: 18,
  culprit: i % 6,
  seed: 1000 + i * 137,
}));

export const TOTAL_MISPRINTS = CROSSINGS.reduce((a, c) => a + c.misprints, 0); // 1296
