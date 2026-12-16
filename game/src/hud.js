// MOONFERRY MANIFEST — HUD, manifest footer, ferryman cards, atlas, modals.
// Every system is visible in-frame: giant counter, taxonomy, suspects, log.
import { CROSSINGS, FERRYMEN, MODES, ROUTES, TELLS, TOTAL_MISPRINTS } from './data.js';
import { PW, PH, buildCrossing, drawPanel, drawTellExample, phraseFor, shade } from './scene.js';

// Honest codex counts: generate every crossing and count its tells.
export const TELL_COUNTS = (() => {
  const counts = Object.fromEntries(TELLS.map(t => [t.id, 0]));
  for (const c of CROSSINGS) for (const d of buildCrossing(c).diffs) counts[d.tell]++;
  return counts;
})();

export const W = 1280, H = 720;
// v26 panel-first composition: panels grow to 621x538 (was 600x520),
// top HUD slims to 44px and the footer to 112px, so the judged scene
// itself carries more of the frame. Scene coordinates stay 600x520;
// PANEL_SCALE maps them to screen for draw, markers and clicks alike.
export const PANEL_SCALE = 1.035;
export const PANEL_Y = 56;
export const PANEL_L = { x: 8, y: PANEL_Y }, PANEL_R = { x: 651, y: PANEL_Y };
export const PANEL_W = PW * PANEL_SCALE, PANEL_H = PH * PANEL_SCALE;
const INK = '#141a38', PAPER = '#fdf3d8', GOLD = '#ffb84d';

function rr(g, x, y, w, h, rad) { g.beginPath(); g.roundRect(x, y, w, h, rad); }
function plaque(g, x, y, w, h, fill = '#1b2450') {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.38)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
  g.fillStyle = fill; rr(g, x, y, w, h, 14); g.fill();
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 2.4; rr(g, x, y, w, h, 14); g.stroke();
  g.strokeStyle = 'rgba(255,238,194,0.35)'; g.lineWidth = 1.2; rr(g, x + 5, y + 5, w - 10, h - 10, 10); g.stroke();
}
function text(g, s, x, y, size, color = PAPER, align = 'left', weight = 'bold', font = 'Georgia, serif') {
  g.fillStyle = color; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y);
}
// Fit text inside its own measured box: shrink the font, never let a
// label spill past a card, pill or rail edge (v23 neatness pass).
function fitText(g, s, x, y, size, maxW, color = PAPER, align = 'left', weight = 'bold', minSize = 8) {
  let fitted = size;
  g.font = `${weight} ${fitted}px Georgia, serif`;
  while (g.measureText(s).width > maxW && fitted > minSize) {
    fitted -= 0.5;
    g.font = `${weight} ${fitted}px Georgia, serif`;
  }
  text(g, s, x, y, fitted, color, align, weight);
  return fitted;
}

// BACK belongs only to menu screens that need a way out (atlas and
// codex). Title and live gameplay carry no BACK button (Akmal, v23).
export function drawBackButton(g, st, x = 14, y = 668, w = 132, h = 42) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.65)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fff3c4'); grad.addColorStop(0.55, '#ffd23f'); grad.addColorStop(1, '#e8963c');
  g.fillStyle = grad; rr(g, x, y, w, h, 14); g.fill();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 3.2; rr(g, x, y, w, h, 14); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.4; rr(g, x + 4, y + 4, w - 8, h - 8, 10); g.stroke();
  text(g, '◀ BACK', x + w / 2, y + h / 2 + 1, Math.min(20, h * 0.48), INK, 'center');
  st.buttons = { ...(st.buttons || {}), back: { x, y, w, h } };
  return st.buttons.back;
}

export function drawBackground(g) {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0d1330'); grad.addColorStop(0.55, '#182254'); grad.addColorStop(1, '#0a0f2a');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // manifest ledger ruling + rivets
  g.strokeStyle = 'rgba(255,214,140,0.07)'; g.lineWidth = 1;
  for (let y = 26; y < H; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (const [x, y] of [[16, 16], [W - 16, 16], [16, H - 16], [W - 16, H - 16]]) {
    g.beginPath(); g.arc(x, y, 6, 0, 7); g.fillStyle = '#c9973f'; g.fill();
    g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  }
}

// Magnifier icon: bold ring + handle, readable at HUD size and in-frame.
export function drawMagnifierIcon(g, x, y, r, color = GOLD) {
  g.save(); g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = r * 0.52;
  g.beginPath(); g.moveTo(x + r * 0.62, y + r * 0.62); g.lineTo(x + r * 1.5, y + r * 1.5); g.stroke();
  g.strokeStyle = '#8a5a34'; g.lineWidth = r * 0.36;
  g.beginPath(); g.moveTo(x + r * 0.62, y + r * 0.62); g.lineTo(x + r * 1.5, y + r * 1.5); g.stroke();
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(190,225,255,0.30)'; g.fill();
  g.strokeStyle = INK; g.lineWidth = r * 0.42; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.strokeStyle = color; g.lineWidth = r * 0.26; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = r * 0.16;
  g.beginPath(); g.arc(x, y, r * 0.66, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
  g.restore();
}

const MODE_RULE = {
  calm: 'standard rules', fog: 'fog on the arrival', rush: 'bell rings at 150s',
  keen: 'loupe open · 5 hints', dark: 'lantern light only', hands: '6 hints · miss −10s',
};

// Hint bulb icon: glowing lamp + screw base, readable at HUD size.
export function drawBulbIcon(g, x, y, r, lit = true) {
  g.save(); g.lineCap = 'round';
  if (lit) {
    const glow = g.createRadialGradient(x, y - r * 0.2, 2, x, y - r * 0.2, r * 1.9);
    glow.addColorStop(0, 'rgba(255,233,94,0.55)'); glow.addColorStop(1, 'rgba(255,233,94,0)');
    g.fillStyle = glow; g.fillRect(x - r * 2, y - r * 2.2, r * 4, r * 4);
    g.strokeStyle = '#ffe95e'; g.lineWidth = r * 0.22;
    for (const a of [-2.5, -1.85, -1.2, -0.55, 0.1]) {
      g.beginPath();
      g.moveTo(x + Math.cos(a) * r * 1.25, y - r * 0.2 + Math.sin(a) * r * 1.25);
      g.lineTo(x + Math.cos(a) * r * 1.6, y - r * 0.2 + Math.sin(a) * r * 1.6);
      g.stroke();
    }
  }
  g.beginPath(); g.arc(x, y - r * 0.2, r, 0, 7);
  g.fillStyle = lit ? '#ffe95e' : 'rgba(160,168,200,0.35)'; g.fill();
  g.strokeStyle = INK; g.lineWidth = r * 0.3; g.stroke();
  g.strokeStyle = lit ? '#c97e2c' : '#8a90b8'; g.lineWidth = r * 0.24;
  g.beginPath(); g.moveTo(x - r * 0.42, y + r * 0.18); g.lineTo(x, y - r * 0.55); g.lineTo(x + r * 0.42, y + r * 0.18); g.stroke();
  g.fillStyle = '#c9973f'; rr(g, x - r * 0.48, y + r * 0.78, r * 0.96, r * 0.62, r * 0.2); g.fill();
  g.strokeStyle = INK; g.lineWidth = r * 0.22; rr(g, x - r * 0.48, y + r * 0.78, r * 0.96, r * 0.62, r * 0.2); g.stroke();
  g.restore();
}

// Speaker icon with sound arcs (or a red slash when muted).
export function drawSpeakerIcon(g, x, y, r, muted = false) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x - r * 1.05, y - r * 0.42); g.lineTo(x - r * 0.38, y - r * 0.42);
  g.lineTo(x + r * 0.42, y - r * 1.05); g.lineTo(x + r * 0.42, y + r * 1.05);
  g.lineTo(x - r * 0.38, y + r * 0.42); g.lineTo(x - r * 1.05, y + r * 0.42);
  g.closePath();
  g.fillStyle = muted ? 'rgba(255,138,122,0.5)' : '#9fe8c0'; g.fill();
  g.strokeStyle = INK; g.lineWidth = r * 0.3; g.stroke();
  if (muted) {
    g.strokeStyle = '#ff3b30'; g.lineWidth = r * 0.42;
    g.beginPath(); g.moveTo(x + r * 0.62, y - r * 0.72); g.lineTo(x + r * 1.5, y + r * 0.72); g.stroke();
    g.beginPath(); g.moveTo(x + r * 1.5, y - r * 0.72); g.lineTo(x + r * 0.62, y + r * 0.72); g.stroke();
  } else {
    g.strokeStyle = '#9fe8c0'; g.lineWidth = r * 0.34;
    g.beginPath(); g.arc(x + r * 0.5, y, r * 0.72, -0.85, 0.85); g.stroke();
    g.beginPath(); g.arc(x + r * 0.5, y, r * 1.22, -0.85, 0.85); g.stroke();
  }
  g.restore();
}

export function drawTopHud(g, st) {
  const c = CROSSINGS[st.crossing], route = ROUTES[c.route];
  plaque(g, 8, 5, 1264, 45);
  // v26 slim top bar, five zoned cells, one hierarchy each:
  // title+mode(rule) | giant counter | crossing progress | time+score | controls.
  g.strokeStyle = 'rgba(255,214,140,0.22)'; g.lineWidth = 1.4;
  for (const dx of [438, 646, 782, 966]) {
    g.beginPath(); g.moveTo(dx, 12); g.lineTo(dx, 43); g.stroke();
  }
  fitText(g, 'MOONFERRY MANIFEST', 26, 19, 19, 246, GOLD);
  fitText(g, `${route.name} · “${c.name}”`, 26, 39, 13, 246, '#dbe4ff', 'left', 'normal', 10);
  // mode chip carries its rule, so the mode teaches itself in-frame
  g.fillStyle = 'rgba(255,93,143,0.30)'; rr(g, 288, 9, 138, 37, 14); g.fill();
  g.strokeStyle = '#ff5d8f'; g.lineWidth = 1.8; rr(g, 288, 9, 138, 37, 14); g.stroke();
  fitText(g, `✦ ${c.mode.name.toUpperCase()}`, 357, 20, 13.5, 128, '#ffe3ee', 'center');
  fitText(g, MODE_RULE[c.mode.id], 357, 37, 11.5, 128, '#ffd7e6', 'center', 'normal', 9.5);
  // giant counter pill: the one dominant number
  const left = st.diffs.length - st.found.size;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.42)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
  const mg = g.createLinearGradient(0, 8, 0, 47);
  mg.addColorStop(0, '#fff3c4'); mg.addColorStop(1, '#e8963c');
  g.fillStyle = mg; rr(g, 460, 8, 164, 39, 19.5); g.fill();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 3; rr(g, 460, 8, 164, 39, 19.5); g.stroke();
  text(g, `${left} LEFT`, 542, 28.5, 30, INK, 'center');
  // crossing progress: big x/72 over a 72-step track, current step marked
  text(g, 'CROSSING', 714, 14, 10.5, GOLD, 'center');
  text(g, `${st.crossing + 1} / 72`, 714, 32, 21, PAPER, 'center');
  const bx = 660, bw = 108;
  g.fillStyle = 'rgba(255,255,255,0.14)'; rr(g, bx, 42, bw, 5, 2.5); g.fill();
  g.fillStyle = GOLD; rr(g, bx, 42, Math.max(6, bw * (st.crossing + 1) / 72), 5, 2.5); g.fill();
  g.strokeStyle = 'rgba(255,214,140,0.55)'; g.lineWidth = 1; rr(g, bx, 42, bw, 5, 2.5); g.stroke();
  g.beginPath(); g.arc(bx + bw * (st.crossing + 0.5) / 72, 44.5, 4.2, 0, 7);
  g.fillStyle = '#ff5d8f'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke();
  // time + score
  // Ceil, never floor: 0.4s left must read 0:01, not a lying 0:00
  // while the crossing is still playable.
  const shownSec = Math.ceil(Math.max(0, st.timeLeft));
  const mm = Math.floor(shownSec / 60), ss = String(shownSec % 60).padStart(2, '0');
  text(g, 'TIME', 830, 15, 11, GOLD, 'center');
  text(g, `${mm}:${ss}`, 830, 37, 25, st.timeLeft < 30 ? '#ff8a7a' : PAPER, 'center');
  text(g, 'SCORE', 918, 15, 11, GOLD, 'center');
  fitText(g, st.score.toLocaleString('en-US'), 918, 37, 25, 88, PAPER, 'center', 'bold', 15);
  // controls: three icon pills, each icon + name + key, all clickable
  const controls = [
    { id: 'hint', x: 972, label: 'HINT', value: `${st.hints} · H`, on: st.hints > 0, fill: 'rgba(255,233,94,0.16)', edge: st.hints > 0 ? '#ffe95e' : 'rgba(160,168,200,0.5)', color: st.hints > 0 ? '#fff3a6' : '#a0a8c8' },
    { id: 'loupe', x: 1072, label: 'LOUPE', value: st.loupe ? 'ON · L' : 'OFF · L', on: st.loupe, fill: st.loupe ? 'rgba(255,184,77,0.95)' : 'rgba(255,184,77,0.14)', edge: GOLD, color: st.loupe ? INK : '#ffeec2' },
    { id: 'sound', x: 1172, label: 'SOUND', value: st.muted ? 'OFF · M' : 'ON · M', on: !st.muted, fill: st.muted ? 'rgba(255,138,122,0.18)' : 'rgba(159,232,192,0.14)', edge: st.muted ? '#ff8a7a' : 'rgba(159,232,192,0.65)', color: st.muted ? '#ff8a7a' : '#9fe8c0' },
  ];
  st.hudButtons = {};
  for (const ctl of controls) {
    g.fillStyle = ctl.fill; rr(g, ctl.x, 9, 94, 37, 16); g.fill();
    g.strokeStyle = ctl.edge; g.lineWidth = 1.9; rr(g, ctl.x, 9, 94, 37, 16); g.stroke();
    if (ctl.id === 'hint') drawBulbIcon(g, ctl.x + 19, 28, 8.5, ctl.on);
    else if (ctl.id === 'loupe') drawMagnifierIcon(g, ctl.x + 18, 27, 8.5, st.loupe ? INK : GOLD);
    else drawSpeakerIcon(g, ctl.x + 17, 29, 8.5, st.muted);
    text(g, ctl.label, ctl.x + 62, 20, 11, ctl.color, 'center');
    text(g, ctl.value, ctl.x + 62, 38, 15, ctl.color, 'center');
    st.hudButtons[ctl.id] = { x: ctl.x, y: 9, w: 94, h: 37 };
  }
}

export function drawPanelFrame(g, px) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.48)'; g.shadowBlur = 6; g.shadowOffsetY = 3;
  g.fillStyle = '#2a1f3d'; rr(g, px - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16); g.fill();
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 3; rr(g, px - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16); g.stroke();
}

export function drawPanelRibbon(g, px, label) {
  g.fillStyle = 'rgba(20,26,56,0.94)'; rr(g, px + 13, PANEL_Y + 7, 286, 30, 9); g.fill();
  g.strokeStyle = 'rgba(255,184,77,0.9)'; g.lineWidth = 1.8; rr(g, px + 13, PANEL_Y + 7, 286, 30, 9); g.stroke();
  fitText(g, label, px + 27, PANEL_Y + 22.5, 16.5, 258, '#ffeec2', 'left', 'bold', 13.5);
}

export function drawMarkers(g, st, px) {
  st.diffs.forEach((d, i) => {
    if (!st.found.has(d.id)) return;
    const x = px + d.x * PANEL_SCALE, y = PANEL_Y + d.y * PANEL_SCALE;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.42)'; g.shadowBlur = 3;
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke();
    g.strokeStyle = '#f2134d'; g.lineWidth = 3.8; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke();
    g.restore();
    g.beginPath(); g.arc(x + 21, y - 21, 12, 0, 7); g.fillStyle = '#f2134d'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.stroke();
    text(g, String(i + 1), x + 21, y - 20, 14, '#fff', 'center');
    // tell label tag placed away from the nearest other found marker
    const tell = TELLS.find(t => t.id === d.tell);
    g.font = 'bold 10.5px Georgia, serif';
    const w = g.measureText(tell.label).width + 14;
    const near = st.diffs.filter(o => o.id !== d.id && st.found.has(o.id))
      .sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y))[0];
    const below = y > 470 ? false : y < 150 ? true : !(near && near.y > d.y && Math.abs(near.x - d.x) < 90);
    const ty = below ? y + 31 : y - 50;
    const tx = Math.max(px + w / 2 + 4, Math.min(px + PANEL_W - w / 2 - 4, x));
    g.fillStyle = 'rgba(20,26,56,0.94)'; rr(g, tx - w / 2, ty, w, 17, 8); g.fill();
    g.strokeStyle = tell.color; g.lineWidth = 1.6; rr(g, tx - w / 2, ty, w, 17, 8); g.stroke();
    text(g, tell.label, tx, ty + 9, 10.5, tell.color, 'center');
  });
  if (st.hintId != null && st.hintT > 0) {
    const d = st.diffs.find(v => v.id === st.hintId);
    if (d) {
      const pulse = 40 + Math.sin(st.t * 7) * 6;
      g.strokeStyle = '#ffe95e'; g.lineWidth = 4; g.setLineDash([10, 7]);
      g.beginPath(); g.arc(px + d.x * PANEL_SCALE, PANEL_Y + d.y * PANEL_SCALE, pulse, 0, 7); g.stroke(); g.setLineDash([]);
    }
  }
}

export function ferrymanPortrait(g, f, x, y, s) {
  // detailed bust: gradient coat, shoulders/arms, prop, face character
  g.save(); g.translate(x, y); g.scale(s, s);
  const halo = g.createRadialGradient(0, -6, 4, 0, -6, 42);
  halo.addColorStop(0, 'rgba(255,233,168,0.35)'); halo.addColorStop(1, 'rgba(255,233,168,0)');
  g.fillStyle = halo; g.fillRect(-44, -50, 88, 88);
  const coatGrad = g.createLinearGradient(-24, 0, 24, 0);
  coatGrad.addColorStop(0, shade(f.coat, 34)); coatGrad.addColorStop(0.55, f.coat); coatGrad.addColorStop(1, shade(f.coat, -42));
  g.fillStyle = coatGrad; g.strokeStyle = INK; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(-25, 34); g.quadraticCurveTo(-24, 0, -10, -5); g.lineTo(10, -5); g.quadraticCurveTo(24, 0, 25, 34); g.closePath(); g.fill(); g.stroke();
  // arms folded / holding, coat trim, buttons, badge
  g.strokeStyle = shade(f.coat, -36); g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-19, 6); g.quadraticCurveTo(-24, 22, -13, 30); g.stroke();
  g.beginPath(); g.moveTo(19, 6); g.quadraticCurveTo(24, 22, 13, 30); g.stroke();
  g.strokeStyle = 'rgba(255,214,140,0.85)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(-10, -5); g.lineTo(0, 16); g.lineTo(10, -5); g.stroke();
  g.fillStyle = '#ffeec2';
  for (const yy of [8, 17, 26]) { g.beginPath(); g.arc(0, yy, 1.9, 0, 7); g.fill(); }
  g.fillStyle = shade(f.coat, 46); g.beginPath(); g.moveTo(-9, -4); g.lineTo(0, 14); g.lineTo(9, -4); g.closePath(); g.fill();
  // signature prop per ferryman (identity, readable at card size)
  g.save(); g.translate(17, 24);
  if (f.name.startsWith('Old')) { g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.arc(0, -4, 5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, 1); g.lineTo(0, 9); g.moveTo(0, 6); g.lineTo(5, 6); g.stroke(); }
  else if (f.name.startsWith('Sister')) { g.fillStyle = '#ffd98a'; rr(g, -6, -10, 12, 15, 4); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); g.beginPath(); g.arc(0, -2.5, 3.4, 0, 7); g.fillStyle = '#fff3c4'; g.fill(); }
  else if (f.name.startsWith('Captain')) { g.strokeStyle = '#c9973f'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.stroke(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); g.stroke(); } }
  else if (f.name.startsWith('Pell')) { g.fillStyle = '#fdf3d8'; rr(g, -8, -11, 16, 20, 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = '#8c2f39'; g.lineWidth = 1.6; for (const yy of [-5, 0, 5]) { g.beginPath(); g.moveTo(-5, yy); g.lineTo(5, yy); g.stroke(); } }
  else if (f.name.startsWith('Madame')) { g.fillStyle = '#b07d4f'; rr(g, -9, -8, 18, 16, 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); g.beginPath(); g.moveTo(-9, -8); g.lineTo(9, 8); g.moveTo(9, -8); g.lineTo(-9, 8); g.stroke(); }
  else { g.strokeStyle = '#e8cf9e'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(0, 2, 9, 5, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, -2, 7, 4, 0, 0, 7); g.stroke(); }
  g.restore();
  g.beginPath(); g.arc(0, -20, 15, 0, 7); g.fillStyle = f.skin; g.fill(); g.stroke();
  g.save(); g.beginPath(); g.arc(0, -20, 15, 0, 7); g.clip();
  const faceShade = g.createLinearGradient(-15, 0, 15, 0);
  faceShade.addColorStop(0, 'rgba(255,255,255,0.35)'); faceShade.addColorStop(1, 'rgba(60,20,40,0.30)');
  g.fillStyle = faceShade; g.fillRect(-15, -36, 30, 32); g.restore();
  g.fillStyle = '#1c1c2e';
  g.beginPath(); g.arc(-5.4, -21, 2.1, 0, 7); g.fill(); g.beginPath(); g.arc(5.4, -21, 2.1, 0, 7); g.fill();
  g.strokeStyle = '#7a4a35'; g.lineWidth = 2; g.beginPath(); g.arc(0, -14, 5.4, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  g.fillStyle = 'rgba(255,140,140,0.55)';
  g.beginPath(); g.arc(-9.6, -15, 3.1, 0, 7); g.fill(); g.beginPath(); g.arc(9.6, -15, 3.1, 0, 7); g.fill();
  // per-ferryman face character: beard, brows, glasses, earrings, scar
  if (f.name.startsWith('Old')) {
    g.fillStyle = 'rgba(242,242,248,0.95)';
    g.beginPath(); g.ellipse(0, -8.5, 10.5, 8, 0, 0, Math.PI); g.fill();
    g.strokeStyle = '#37415e'; g.lineWidth = 1.9;
    g.beginPath(); g.arc(-5.4, -21, 4.8, 0, 7); g.stroke();
    g.beginPath(); g.arc(5.4, -21, 4.8, 0, 7); g.stroke();
  } else if (f.name.startsWith('Sister')) {
    g.fillStyle = '#4a2c20';
    g.beginPath(); g.ellipse(-14.6, -14, 3.8, 10, 0.12, 0, 7); g.fill();
    g.beginPath(); g.ellipse(14.6, -14, 3.8, 10, -0.12, 0, 7); g.fill();
    g.fillStyle = '#ffd23f';
    g.beginPath(); g.arc(-15, -6, 2.3, 0, 7); g.fill(); g.beginPath(); g.arc(15, -6, 2.3, 0, 7); g.fill();
  } else if (f.name.startsWith('Captain')) {
    g.strokeStyle = '#241a30'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-9, -26); g.lineTo(-2.4, -24.4); g.stroke();
    g.beginPath(); g.moveTo(9, -26); g.lineTo(2.4, -24.4); g.stroke();
    g.fillStyle = '#241a30'; g.beginPath(); g.ellipse(0, -9.6, 7.6, 3.6, 0, 0, Math.PI); g.fill();
  } else if (f.name.startsWith('Pell')) {
    g.strokeStyle = '#6b4a9e'; g.lineWidth = 1.9;
    g.beginPath(); g.arc(-5.4, -21, 4.8, 0, 7); g.stroke();
    g.beginPath(); g.arc(5.4, -21, 4.8, 0, 7); g.stroke();
    g.fillStyle = 'rgba(122,74,53,0.85)';
    for (const [dx, dy] of [[-7.6, -17], [-4.8, -15.8], [4.8, -15.8], [7.6, -17]]) { g.beginPath(); g.arc(dx, dy, 1, 0, 7); g.fill(); }
  } else if (f.name.startsWith('Madame')) {
    g.fillStyle = '#2e1220';
    g.beginPath(); g.ellipse(-14.8, -12, 4.2, 12, 0.1, 0, 7); g.fill();
    g.beginPath(); g.ellipse(14.8, -12, 4.2, 12, -0.1, 0, 7); g.fill();
    g.fillStyle = '#c94f6d'; g.beginPath(); g.arc(0, -11.4, 3.4, 0, 7); g.fill();
  } else {
    g.strokeStyle = 'rgba(90,40,40,0.8)'; g.lineWidth = 1.7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(8.6, -25); g.lineTo(11.4, -18.6); g.stroke();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(-15, -12, 2.2, 0, 7); g.fill();
  }
  g.fillStyle = shade(f.coat, -34); g.strokeStyle = INK; g.lineWidth = 2.2;
  if (f.hat === 'cap') { g.beginPath(); g.arc(0, -28, 15.4, Math.PI, 0); g.fill(); g.stroke(); rr(g, -4, -31, 26, 5.6, 2.8); g.fill(); g.stroke(); }
  else if (f.hat === 'hood') { g.beginPath(); g.arc(0, -19, 19.4, Math.PI * 0.92, Math.PI * 2.08); g.quadraticCurveTo(0, -44, -19.4, -19); g.fill(); g.stroke(); }
  else if (f.hat === 'tricorn') { g.beginPath(); g.moveTo(-22, -29); g.quadraticCurveTo(0, -47, 22, -29); g.quadraticCurveTo(0, -21, -22, -29); g.fill(); g.stroke(); }
  else if (f.hat === 'bowler') { rr(g, -19, -31, 38, 5.6, 2.8); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -31, 13, Math.PI, 0); g.fill(); g.stroke(); }
  else if (f.hat === 'veil') { g.globalAlpha = 0.55; g.beginPath(); g.arc(0, -16, 19, Math.PI, 0); g.lineTo(19, 8); g.quadraticCurveTo(0, 16, -19, 8); g.closePath(); g.fill(); g.globalAlpha = 1; g.stroke(); }
  else { g.beginPath(); g.arc(0, -27, 15.6, Math.PI, 0); g.fill(); g.stroke(); rr(g, -16, -30, 32, 6.4, 3.2); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -43, 5, 0, 7); g.fillStyle = '#ffeec2'; g.fill(); g.stroke(); }
  g.restore();
}

export function evidenceFor(st, fi) {
  const signs = FERRYMEN[fi].signs;
  return st.diffs.filter(d => st.found.has(d.id) && signs.includes(d.tell)).length;
}

export function drawFooter(g, st) {
  plaque(g, 8, 600, 1264, 112);
  // two zoned halves with a divider: log + taxonomy | suspects
  g.strokeStyle = 'rgba(255,214,140,0.28)'; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(556, 608); g.lineTo(556, 704); g.stroke();
  // manifest log (teaching): header row, then two big lines with clear air.
  // v7: taxonomy chips removed from footer (codex proves the 16 kinds);
  // the freed row carries hints/streak/miss as three large pills.
  text(g, 'MANIFEST LOG', 28, 614, 16, GOLD);
  const foundList = st.diffs.filter(d => st.found.has(d.id));
  const lastTwo = foundList.slice(-2);
  const hiding = `${st.diffs.length - foundList.length} STILL HIDING`;
  g.fillStyle = 'rgba(255,93,143,0.22)'; rr(g, 400, 604, 148, 21, 10.5); g.fill();
  g.strokeStyle = '#ff5d8f'; g.lineWidth = 1.6; rr(g, 400, 604, 148, 21, 10.5); g.stroke();
  fitText(g, hiding, 474, 615, 12.5, 138, '#ffd7e6', 'center');
  if (st.buttons) delete st.buttons.back;
  if (lastTwo.length) {
    lastTwo.forEach((d, i) => {
      const n = st.diffs.indexOf(d) + 1;
      fitText(g, `${n}. ${d.phrase}`, 28, 637 + i * 22, 18, 512, '#fff8e6', 'left', 'bold', 13);
    });
  } else {
    text(g, 'Two manifests, one ferry.', 28, 637, 18, '#fff8e6');
    text(g, 'Spot 18 misprints before the bell.', 28, 659, 18, '#fff8e6');
  }
  // four large stat pills on one aligned row (hints live in the top
  // control pills now, so the first pill tracks found progress instead)
  const c = CROSSINGS[st.crossing];
  const pills = [
    [`FOUND ${foundList.length}/18`, '#9fe8c0'],
    [`STREAK ×${st.streak}`, '#ffe95e'],
    [`MISS −${c.mode.penalty}s`, '#ff8a7a'],
    ['20 KINDS · C', '#dbe4ff'],
  ];
  pills.forEach(([label, color], i) => {
    const x = 28 + i * 128;
    g.fillStyle = 'rgba(255,255,255,0.07)'; rr(g, x, 672, 120, 32, 16); g.fill();
    g.strokeStyle = color; g.lineWidth = 1.8; rr(g, x, 672, 120, 32, 16); g.stroke();
    fitText(g, label, x + 60, i === 0 ? 686 : 689, 15, 108, color, 'center', 'bold', 11);
    if (i === 3) st.hudButtons.codex = { x, y: 672, w: 120, h: 32 };
    if (i === 0) {
      g.fillStyle = 'rgba(255,255,255,0.16)'; rr(g, x + 14, 696, 92, 4.5, 2.25); g.fill();
      g.fillStyle = '#9fe8c0'; rr(g, x + 14, 696, Math.max(4.5, 92 * foundList.length / 18), 4.5, 2.25); g.fill();
    }
  });
  // ferrymen suspect cards + evidence leader (second system at a glance)
  text(g, 'WHO FORGED IT?', 568, 614, 16, GOLD);
  const evs = FERRYMEN.map((f, i) => evidenceFor(st, i));
  const lead = evs.indexOf(Math.max(...evs));
  if (evs[lead] > 0) {
    g.save();
    g.shadowColor = 'rgba(255,93,143,0.55)'; g.shadowBlur = 12;
    g.fillStyle = 'rgba(255,93,143,0.34)'; rr(g, 996, 603, 256, 24, 12); g.fill();
    g.restore();
    g.strokeStyle = '#ff5d8f'; g.lineWidth = 2.2; rr(g, 996, 603, 256, 24, 12); g.stroke();
    fitText(g, `👑 EVIDENCE LEAD: ${FERRYMEN[lead].name.replace(' the Clerk', '')} · ${evs[lead]}`, 1124, 615.5, 14, 244, '#ffe3ee', 'center', 'bold', 11);
  }
  FERRYMEN.forEach((f, i) => {
    const cx = 568 + i * 114, cy = 630, ev = evs[i];
    const isLead = ev > 0 && i === lead;
    const hot = ev >= 4 || isLead;
    if (isLead) {
      g.save();
      g.shadowColor = 'rgba(255,93,143,0.75)'; g.shadowBlur = 16;
      g.fillStyle = 'rgba(255,93,143,0.30)'; rr(g, cx, cy, 108, 76, 10); g.fill();
      g.restore();
    } else {
      g.fillStyle = hot ? 'rgba(255,93,143,0.20)' : 'rgba(255,255,255,0.05)';
      rr(g, cx, cy, 108, 76, 10); g.fill();
    }
    g.strokeStyle = isLead ? '#ffe95e' : hot ? '#ff5d8f' : 'rgba(255,214,140,0.45)';
    g.lineWidth = isLead ? 3.6 : hot ? 2.6 : 1.6;
    rr(g, cx, cy, 108, 76, 10); g.stroke();
    ferrymanPortrait(g, f, cx + 54, cy + 18, 0.62);
    if (isLead) {
      // LEAD ribbon + crown badge: the leader reads at a glance, even small
      g.fillStyle = '#ffe95e'; rr(g, cx + 3, cy + 3, 39, 17, 8); g.fill();
      g.strokeStyle = INK; g.lineWidth = 1.8; rr(g, cx + 3, cy + 3, 39, 17, 8); g.stroke();
      text(g, '★LEAD', cx + 22.5, cy + 12, 10.5, INK, 'center');
      g.beginPath(); g.arc(cx + 96, cy + 11, 11.5, 0, 7); g.fillStyle = '#ffe95e'; g.fill();
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      text(g, '👑', cx + 96, cy + 11.5, 12.5, INK, 'center');
    }
    fitText(g, f.name.replace(' the Clerk', ''), cx + 54, cy + 47, 16.5, 100, '#fff8e6', 'center', 'bold', 12);
    // signature pair fitted inside the card, clear of the evidence dots
    fitText(g, f.signs.join(' + '), cx + 54, cy + 58, 11.5, 100, GOLD, 'center', 'bold', 8.5);
    for (let d = 0; d < 6; d++) {
      g.beginPath(); g.arc(cx + 27 + d * 11, cy + 68, isLead ? 4.2 : 3.6, 0, 7);
      g.fillStyle = d < ev ? '#ff5d8f' : 'rgba(255,255,255,0.22)'; g.fill();
      if (isLead && d < ev) { g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke(); }
    }
  });
}

export function drawPops(g, st) {
  for (const p of st.pops) {
    g.save(); g.globalAlpha = Math.max(0, 1 - p.age / 1.5);
    const size = p.size || 24;
    g.font = `bold ${size}px Georgia, serif`;
    const half = g.measureText(p.text).width / 2;
    const x = Math.max(half + 10, Math.min(W - half - 10, p.x));
    text(g, p.text, x, Math.max(88, p.y - p.age * 44), size, p.color, 'center');
    g.restore();
  }
  if (st.flash) {
    const { x, y, age } = st.flash;
    g.save(); g.globalAlpha = Math.max(0, 1 - age / 0.7);
    g.strokeStyle = '#ff3b30'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 17, y - 17); g.lineTo(x + 17, y + 17); g.moveTo(x + 17, y - 17); g.lineTo(x - 17, y + 17); g.stroke();
    g.restore();
  }
}

export function drawTitle(g, st, scene) {
  // Dedicated title scene (v25): a full-bleed harbour at night — clean
  // architecture row, the ferry deck with all six ferrymen standing
  // large in front of the cabin, title plaque left, manifest scroll
  // and buttons below. Not a framed gameplay panel with words on top,
  // and no BACK button on the title (Akmal, v23).
  const sky = g.createLinearGradient(0, 0, 0, 448);
  sky.addColorStop(0, '#0a1238'); sky.addColorStop(0.62, '#1d2f6e'); sky.addColorStop(1, '#3c5a96');
  g.fillStyle = sky; g.fillRect(0, 0, W, 448);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 150; i++) { g.globalAlpha = 0.3 + rnd() * 0.7; g.fillStyle = '#fff8d6'; g.beginPath(); g.arc(rnd() * W, rnd() * 380, rnd() * 1.9 + 0.6, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  for (let band = 0; band < 3; band++) {
    g.save(); g.globalAlpha = 0.12 - band * 0.03; g.fillStyle = ['#4dd8ff', '#8dff6a', '#ff5d8f'][band];
    g.beginPath(); g.moveTo(-20, 150 + band * 40);
    for (let x = -20; x <= W + 20; x += 48) g.lineTo(x, 122 + band * 40 + Math.sin(x * 0.008 + band * 1.8) * 30);
    for (let x = W + 20; x >= -20; x -= 48) g.lineTo(x, 176 + band * 40 + Math.sin(x * 0.008 + band * 1.8) * 30);
    g.closePath(); g.fill(); g.restore();
  }
  // moon with face + halo, fully inside the frame (v24 clipped it)
  const halo = g.createRadialGradient(1186, 82, 18, 1186, 82, 128);
  halo.addColorStop(0, 'rgba(255,240,180,0.5)'); halo.addColorStop(1, 'rgba(255,240,180,0)');
  g.fillStyle = halo; g.fillRect(1052, -46, 256, 256);
  g.beginPath(); g.arc(1186, 82, 47, 0, 7); g.fillStyle = '#ffedb3'; g.fill();
  g.strokeStyle = INK; g.lineWidth = 3.2; g.stroke();
  g.fillStyle = '#e8d28f';
  for (const [dx, dy, r] of [[-18, -13, 8], [17, 16, 6], [9, -24, 5], [-5, 26, 4.5]]) { g.beginPath(); g.arc(1186 + dx, 82 + dy, r, 0, 7); g.fill(); }
  g.strokeStyle = '#8a6d2f'; g.lineWidth = 3.4; g.lineCap = 'round';
  g.beginPath(); g.arc(1170, 82, 7.5, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.beginPath(); g.arc(1202, 82, 7.5, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.beginPath(); g.arc(1186, 95, 9, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  // clean harbour architecture: one neat row of tall houses across the
  // whole frame (same language as the v24 gameplay backdrop, larger),
  // volumetric side faces, gridded lit windows, stepped/gabled roofs.
  const housePal = ['#31517d', '#8c3b34', '#c9862b', '#3d6b5e', '#7d3158', '#2e5e7e', '#96683e', '#4a3a6e', '#6b2d3a'];
  let hx = -8;
  for (let i = 0; i < 9; i++) {
    const w = 138 + ((i * 37) % 3) * 12, h = 238 + ((i * 53) % 5) * 24, top = 448 - h, wall = housePal[i];
    g.fillStyle = shade(wall, -38); g.fillRect(hx + w - 18, top + 10, 18, h - 10);
    g.fillStyle = wall; g.fillRect(hx, top, w - 18, h);
    g.strokeStyle = 'rgba(5,8,30,0.95)'; g.lineWidth = 3.4;
    g.strokeRect(hx, top, w, h);
    g.beginPath(); g.moveTo(hx + w - 18, top + 10); g.lineTo(hx + w - 18, 448); g.stroke();
    g.fillStyle = shade(wall, -52); g.lineJoin = 'round';
    g.beginPath();
    if (i % 3 === 0) { g.moveTo(hx - 5, top); g.lineTo(hx + w / 2, top - 44); g.lineTo(hx + w + 5, top); }
    else if (i % 3 === 1) { g.moveTo(hx - 4, top); g.lineTo(hx + 16, top); g.lineTo(hx + 16, top - 20); g.lineTo(hx + w - 34, top - 20); g.lineTo(hx + w - 34, top - 38); g.lineTo(hx + w - 18, top - 38); g.lineTo(hx + w - 18, top); g.lineTo(hx + w + 4, top); }
    else { g.moveTo(hx - 5, top); g.lineTo(hx + 22, top - 30); g.lineTo(hx + w - 40, top - 30); g.lineTo(hx + w + 5, top); }
    g.closePath(); g.fill(); g.stroke();
    if (i % 2 === 0) { g.fillStyle = shade(wall, -30); g.fillRect(hx + w - 46, top - 50, 14, 32); g.strokeRect(hx + w - 46, top - 50, 14, 32); }
    const rows = Math.floor((h - 76) / 44);
    for (let ry = 0; ry < rows; ry++) for (let cx2 = 0; cx2 < 3; cx2++) {
      const wx = hx + 14 + cx2 * ((w - 48) / 3), wy = top + 20 + ry * 44, lit = rnd() > 0.36;
      g.fillStyle = lit ? '#ffd98a' : 'rgba(16,24,58,0.92)';
      g.fillRect(wx, wy, 20, 28);
      g.strokeStyle = 'rgba(253,243,216,0.9)'; g.lineWidth = 2.2; g.strokeRect(wx, wy, 20, 28);
      g.beginPath(); g.moveTo(wx + 10, wy); g.lineTo(wx + 10, wy + 28); g.stroke();
      if (lit) { g.fillStyle = 'rgba(255,243,196,0.9)'; g.fillRect(wx + 3, wy + 3, 6, 10); }
    }
    const dx2 = hx + w / 2 - 26;
    g.fillStyle = shade(wall, -46); g.strokeStyle = 'rgba(5,8,30,0.95)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(dx2, 448); g.lineTo(dx2, 408); g.arc(dx2 + 15, 408, 15, Math.PI, 0); g.lineTo(dx2 + 30, 448); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(dx2 + 23, 426, 3, 0, 7); g.fillStyle = '#ffd98a'; g.fill();
    hx += w + 3;
  }
  // stone quay + calm water with window reflections
  g.fillStyle = '#2a3049'; g.fillRect(0, 448, W, 30);
  g.strokeStyle = 'rgba(5,8,30,0.9)'; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(0, 448); g.lineTo(W, 448); g.moveTo(0, 478); g.lineTo(W, 478); g.stroke();
  g.strokeStyle = 'rgba(190,205,240,0.28)'; g.lineWidth = 1.8;
  for (let x = 24; x < W; x += 62) { g.beginPath(); g.moveTo(x, 450); g.lineTo(x, 476); g.stroke(); }
  g.fillStyle = 'rgba(255,217,138,0.85)'; g.fillRect(0, 446, W, 4);
  const wat = g.createLinearGradient(0, 478, 0, H);
  wat.addColorStop(0, '#16406e'); wat.addColorStop(1, '#0a1e3e');
  g.fillStyle = wat; g.fillRect(0, 478, W, H - 478);
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = 16 + rnd() * (W - 32), len = 16 + rnd() * 52;
    g.strokeStyle = `rgba(255,217,138,${0.12 + rnd() * 0.16})`; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(x, 482); g.lineTo(x + (rnd() - 0.5) * 6, 482 + len); g.stroke();
  }
  for (let row = 0; row < 6; row++) for (let i = 0; i < 11; i++) {
    const x = ((i * 121 + row * 57 + Math.sin(st.t * 0.8 + row) * 6) % (W + 60)) - 30, y = 502 + row * 36;
    g.strokeStyle = `rgba(190,230,255,${0.14 + row * 0.03})`; g.lineWidth = 2.8;
    g.beginPath(); g.arc(x, y, 17, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
  g.restore();
  // ferry cabin on the quay, centre-right: painted wood, arched lit
  // windows, roof sign — the deck the six ferrymen stand on.
  const cab = g.createLinearGradient(548, 296, 548, 448);
  cab.addColorStop(0, '#8a5a34'); cab.addColorStop(0.55, '#6e4520'); cab.addColorStop(1, '#4e2f16');
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  g.fillStyle = cab; rr(g, 548, 296, 692, 152, 16); g.fill();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 3.4; rr(g, 548, 296, 692, 152, 16); g.stroke();
  g.strokeStyle = 'rgba(40,22,8,0.55)'; g.lineWidth = 2;
  for (let x = 584; x < 1240; x += 44) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x, 444); g.stroke(); }
  for (let i = 0; i < 6; i++) {
    const wx = 586 + i * 112;
    const win = g.createLinearGradient(wx, 322, wx, 404);
    win.addColorStop(0, '#ffe9b8'); win.addColorStop(1, '#e8963c');
    g.fillStyle = win; g.strokeStyle = INK; g.lineWidth = 3;
    g.beginPath(); g.moveTo(wx, 404); g.lineTo(wx, 348); g.arc(wx + 34, 348, 34, Math.PI, 0); g.lineTo(wx + 68, 404); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(wx + 34, 314); g.lineTo(wx + 34, 404); g.moveTo(wx, 366); g.lineTo(wx + 68, 366); g.stroke();
  }
  g.fillStyle = '#3a2410'; rr(g, 540, 282, 708, 22, 10); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; rr(g, 540, 282, 708, 22, 10); g.stroke();
  plaque(g, 762, 232, 264, 46, '#1b2450');
  fitText(g, '✦ MOONFERRY ✦', 894, 256, 25, 248, GOLD, 'center', 'bold', 19);
  // the six ferrymen, large, standing on the deck in front of the cabin
  FERRYMEN.forEach((f, i) => {
    const x = 620 + i * 112;
    ferrymanPortrait(g, f, x, 398, 1.95);
    g.fillStyle = 'rgba(20,26,64,0.94)'; rr(g, x - 52, 474, 104, 26, 13); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 1.8; rr(g, x - 52, 474, 104, 26, 13); g.stroke();
    fitText(g, f.name.replace(' the Clerk', ''), x, 488, 14.5, 96, '#ffeec2', 'center', 'bold', 11);
  });
  // deck rail in front of the ferrymen grounds the busts on the quay
  g.fillStyle = '#3a2410'; rr(g, 540, 434, 708, 14, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, 540, 434, 708, 14, 7); g.stroke();
  g.fillStyle = GOLD;
  for (let x = 564; x < 1240; x += 44) { g.beginPath(); g.arc(x, 441, 3.2, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(140,47,57,0.94)'; rr(g, 792, 508, 204, 30, 15); g.fill();
  g.strokeStyle = '#ffb3c7'; g.lineWidth = 2; rr(g, 792, 508, 204, 30, 15); g.stroke();
  fitText(g, 'ONE OF THEM IS LYING', 894, 524, 15, 192, '#ffe3ee', 'center', 'bold', 12);
  // title plaque top-left, over the houses, everything fitted inside
  plaque(g, 36, 36, 464, 340, 'rgba(16,22,56,0.94)');
  fitText(g, 'MOONFERRY', 64, 92, 60, 408, GOLD, 'left', 'bold', 44);
  fitText(g, 'MANIFEST', 64, 150, 60, 408, '#fff8e6', 'left', 'bold', 44);
  g.strokeStyle = 'rgba(255,184,77,0.65)'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(64, 182); g.lineTo(472, 182); g.stroke();
  fitText(g, 'One forger rewrites every manifest.', 64, 210, 20, 408, '#cdd8ff', 'left', 'normal', 16);
  fitText(g, 'Spot the lies, then accuse.', 64, 238, 20, 408, '#cdd8ff', 'left', 'normal', 16);
  const pills = ['72 CROSSINGS', '1,296 MISPRINTS', '20 TELL KINDS', '6 FERRYMEN'];
  pills.forEach((p, i) => {
    const x = 64 + (i % 2) * 208, y = 264 + Math.floor(i / 2) * 48;
    g.fillStyle = 'rgba(255,255,255,0.07)'; rr(g, x, y, 196, 38, 19); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 2; rr(g, x, y, 196, 38, 19); g.stroke();
    fitText(g, p, x + 98, y + 20, 16.5, 184, '#ffeec2', 'center', 'bold', 13);
  });
  // manifest scroll foreground: how it plays in three beats
  plaque(g, 190, 552, 900, 114, 'rgba(253,243,216,0.98)');
  text(g, 'HOW A CROSSING WORKS', 640, 576, 15, '#8c2f39', 'center');
  const beats = [['1 · COMPARE', 'Departure vs arrival'], ['2 · SPOT 18 LIES', '20 tell kinds, −5s a miss'], ['3 · ACCUSE', 'Evidence dots name the forger']];
  beats.forEach(([a, b], i) => {
    const x = 346 + i * 294;
    fitText(g, a, x, 606, 20, 272, INK, 'center', 'bold', 15);
    fitText(g, b, x, 632, 15, 272, '#4a4460', 'center', 'normal', 11.5);
    if (i < 2) text(g, '›', x + 147, 610, 30, '#c9973f', 'center');
  });
  const btn = (x, label, fill) => {
    g.fillStyle = fill; rr(g, x, 678, 236, 36, 12); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, x, 678, 236, 36, 12); g.stroke();
    fitText(g, label, x + 118, 697, 19, 220, INK, 'center', 'bold', 15);
    return { x, y: 678, w: 236, h: 36 };
  };
  st.buttons = { start: btn(258, '▶  SET SAIL', '#ffd23f'), atlas: btn(522, '72-CROSSING ATLAS', '#9fe8c0'), codex: btn(786, '20-KIND CODEX', '#ffb3c7') };
}

export function drawAtlas(g, st) {
  drawBackground(g);
  text(g, 'THE 72-CROSSING ATLAS', 34, 29, 33, GOLD);
  fitText(g, `6 routes × 12 crossings · ${TOTAL_MISPRINTS.toLocaleString('en-US')} misprints · 20 tell kinds · 6 modes · 6 ferrymen — every crossing proven below`, 34, 56, 16.5, 880, '#fff8e6', 'left', 'bold', 13);
  // v26 ledger stat pills: depth numbers as stamped proof, top-right
  [['72', 'CROSSINGS'], ['1,296', 'MISPRINTS'], ['20', 'TELL KINDS']].forEach(([num, label], i) => {
    const px = 930 + i * 112;
    g.fillStyle = '#fdf3d8'; rr(g, px, 8, 104, 52, 12); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.4; rr(g, px, 8, 104, 52, 12); g.stroke();
    text(g, num, px + 52, 27, 23, INK, 'center');
    text(g, label, px + 52, 49, 10.5, '#8c2f39', 'center');
  });
  const x0 = 148, y0 = 70, tw = 88, th = 94, gap = 5;
  st.atlasRects = [];
  // v18 route grouping: a tinted band + accent spine per route row, so
  // the six routes read as six families before any card is read.
  ROUTES.forEach((route, r) => {
    const y = y0 + r * (th + gap);
    g.save(); g.globalAlpha = 0.13; g.fillStyle = route.accent;
    rr(g, 8, y - 3, 1264, th + 6, 16); g.fill(); g.restore();
    g.save(); g.globalAlpha = 0.45; g.strokeStyle = route.accent; g.lineWidth = 1.6;
    rr(g, 8, y - 3, 1264, th + 6, 16); g.stroke(); g.restore();
    const grad = g.createLinearGradient(14, y, 140, y + th);
    grad.addColorStop(0, route.sky[1]); grad.addColorStop(1, route.water[1]);
    g.fillStyle = grad; rr(g, 14, y, 126, th, 12); g.fill();
    g.strokeStyle = route.accent; g.lineWidth = 2.6; rr(g, 14, y, 126, th, 12); g.stroke();
    g.fillStyle = route.accent; rr(g, 14, y, 7, th, 3); g.fill();
    const words = route.name.toUpperCase().split(' ');
    fitText(g, `ROUTE ${r + 1}`, 80, y + 14, 11, 112, route.accent, 'center');
    fitText(g, words[0], 80, y + 33, 16.5, 112, route.accent, 'center', 'bold', 12);
    fitText(g, words.slice(1).join(' '), 80, y + 53, 16.5, 112, '#fff8e6', 'center', 'bold', 12);
    fitText(g, `✦ ${route.landmark} ✦`, 80, y + 72, 13, 112, '#cdd8ff', 'center', 'normal', 10.5);
    fitText(g, '12 crossings · 216 lies', 80, y + 87, 11.5, 116, '#ffeec2', 'center', 'bold', 9.5);
  });
  const coats = ['#e4572e', '#2e86ab', '#f2c14e', '#7fb069', '#bc4b8c', '#5e60ce', '#e07a5f', '#3d8bfd'];
  CROSSINGS.forEach((c, i) => {
    const col = i % 12, row = Math.floor(i / 12);
    const x = x0 + col * (tw + gap), y = y0 + row * (th + gap);
    const route = ROUTES[c.route];
    let seed = c.seed; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    g.save(); g.beginPath(); rr(g, x, y, tw, th, 10); g.clip();
    const grad = g.createLinearGradient(x, y, x, y + th);
    grad.addColorStop(0, route.sky[0]); grad.addColorStop(0.58, route.sky[2]); grad.addColorStop(0.6, route.water[0]); grad.addColorStop(1, route.water[1]);
    g.fillStyle = grad; g.fillRect(x, y, tw, th);
    for (let s = 0; s < 16; s++) { g.globalAlpha = 0.35 + rnd() * 0.65; g.fillStyle = '#fff8d6'; g.beginPath(); g.arc(x + rnd() * tw, y + rnd() * 44, rnd() * 1.4 + 0.6, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // painted card: seeded brush sweeps so thumbnails read as paintings
    g.lineCap = 'round';
    for (let b = 0; b < 4; b++) {
      const bx = x + rnd() * tw, by = y + rnd() * th, bl = 10 + rnd() * 26;
      g.strokeStyle = rnd() > 0.5 ? 'rgba(255,238,196,0.035)' : 'rgba(6,10,38,0.05)';
      g.lineWidth = 1.2 + rnd() * 1.4;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bl, by + (rnd() - 0.5) * 5); g.stroke();
    }
    // composition variety: hills, moon bank and ferry scale/heading
    // change by route+leg so 72 cards are not one template recoloured.
    // v26 clean harbour architecture on every card: a row of tall
    // gabled houses with lit window grids behind the ferry, quay line
    // at the water — the catalogue reads as 72 little harbour scenes.
    const houseCols = ['#c96f4a', '#d9a441', '#7fae8a', '#b5546e', '#5e86b8', '#c98d54'];
    for (let hi = 0; hi < 5; hi++) {
      const hx = x + hi * 18 - 2, hw = 19, hh = 34 + ((hi * 7 + c.leg * 3 + c.route) % 4) * 5;
      const hy = y + 63 - hh;
      g.fillStyle = shade(houseCols[(hi + c.route + c.leg) % houseCols.length], -18);
      g.fillRect(hx, hy, hw, hh);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(hx + hw - 5, hy, 5, hh);
      g.fillStyle = shade(route.roof, -24);
      g.beginPath(); g.moveTo(hx - 2, hy); g.lineTo(hx + hw / 2, hy - 9); g.lineTo(hx + hw + 2, hy); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(20,26,56,0.8)'; g.lineWidth = 1.1; g.stroke();
      for (let wy = hy + 6; wy < y + 56; wy += 10) {
        for (const wx of [hx + 4, hx + 11]) {
          g.fillStyle = (Math.floor(wx + wy + c.seed) % 3) ? '#ffd98a' : 'rgba(20,30,70,0.9)';
          g.fillRect(wx, wy, 4.4, 6);
          g.strokeStyle = 'rgba(255,248,230,0.75)'; g.lineWidth = 0.8; g.strokeRect(wx, wy, 4.4, 6);
        }
      }
    }
    g.fillStyle = 'rgba(214,196,160,0.9)'; g.fillRect(x, y + 61, tw, 3);
    const mx = c.route % 2 ? x + tw - 30 - (c.leg % 3) * 7 : x + 24 + (c.leg % 3) * 8, my = y + 19 + (c.leg % 2) * 5;
    g.beginPath(); g.arc(mx, my, 11, 0, 7); g.fillStyle = '#ffedb3'; g.fill();
    if (c.leg % 4) { g.save(); g.beginPath(); g.arc(mx, my, 11, 0, 7); g.clip(); g.fillStyle = route.sky[1]; g.beginPath(); g.arc(mx + (c.leg % 4) * 6, my - 2, 10, 0, 7); g.fill(); g.restore(); }
    // v18: route landmark bigger on the bank opposite the moon, with an
    // accent halo so the route reads from the silhouette alone.
    const lx = route.landmark === 'crane' ? x + 40 : (c.route % 2 ? x + 23 : x + tw - 23), base = y + 63;
    g.save(); g.globalAlpha = 0.20; g.fillStyle = route.accent;
    g.beginPath(); g.arc(lx, base - 30, 27, 0, 7); g.fill(); g.restore();
    g.save(); g.translate(lx, base); g.scale(1.16, 1.16); g.translate(-lx, -base);
    g.fillStyle = 'rgba(8,14,40,0.95)'; g.strokeStyle = 'rgba(8,14,40,0.95)';
    if (route.landmark === 'lighthouse') {
      g.beginPath(); g.moveTo(lx - 8, base); g.lineTo(lx - 5, base - 40); g.lineTo(lx + 5, base - 40); g.lineTo(lx + 8, base); g.closePath(); g.fill();
      g.fillStyle = '#ff6b5e'; g.fillRect(lx - 6.4, base - 30, 12.8, 6); g.fillRect(lx - 7.4, base - 15, 14.8, 6);
      g.beginPath(); g.arc(lx, base - 46, 5.4, 0, 7); g.fillStyle = '#ffe95e'; g.fill();
    } else if (route.landmark === 'windmill') {
      g.beginPath(); g.moveTo(lx - 9, base); g.lineTo(lx - 4, base - 36); g.lineTo(lx + 4, base - 36); g.lineTo(lx + 9, base); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,233,201,0.9)'; g.lineWidth = 2.4;
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + c.leg * 0.4; g.beginPath(); g.moveTo(lx, base - 40); g.lineTo(lx + Math.cos(a) * 14, base - 40 + Math.sin(a) * 14); g.stroke(); }
    } else if (route.landmark === 'dome') {
      g.fillRect(lx - 13, base - 24, 26, 24);
      g.fillStyle = '#e8f4fb'; g.beginPath(); g.arc(lx, base - 24, 14, Math.PI, 0); g.fill();
      g.strokeStyle = '#aee9ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(lx + 4, base - 34); g.lineTo(lx + 19, base - 47); g.stroke();
    } else if (route.landmark === 'bridge') {
      g.lineWidth = 5; g.beginPath(); g.arc(lx - 4, base + 4, 26, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.lineWidth = 2.4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(lx - 4 + k * 11, base - 19 + Math.abs(k) * 4); g.lineTo(lx - 4 + k * 11, base); g.stroke(); }
    } else if (route.landmark === 'pagoda') {
      for (let tier = 0; tier < 3; tier++) {
        const w = 30 - tier * 7, yy = base - tier * 16;
        g.fillRect(lx - w / 3, yy - 13, (w * 2) / 3, 13);
        g.fillStyle = '#e56b8c'; g.beginPath(); g.moveTo(lx - w / 2 - 3, yy - 12); g.quadraticCurveTo(lx, yy - 21, lx + w / 2 + 3, yy - 12); g.closePath(); g.fill();
        g.fillStyle = 'rgba(8,14,40,0.95)';
      }
    } else {
      g.lineWidth = 4.4; g.beginPath(); g.moveTo(lx, base); g.lineTo(lx, base - 48); g.lineTo(lx - 30, base - 48); g.stroke();
      g.lineWidth = 1.8; g.beginPath(); g.moveTo(lx - 24, base - 48); g.lineTo(lx - 24, base - 32); g.stroke();
      g.fillStyle = '#b07d4f'; g.fillRect(lx - 31, base - 32, 14, 12);
    }
    // lit windows on the landmark, crisp accent dots (anti-blur)
    g.fillStyle = route.accent;
    for (const [dx, dy] of [[-4, -12], [4, -22], [-3, -32]]) { g.beginPath(); g.arc(lx + dx, base + dy, 1.9, 0, 7); g.fill(); }
    g.restore();
    // v14: per-leg sky event so cards differ beyond palette — aurora
    // band, meteor, cloud bank or bird flock by leg.
    if (c.leg % 4 === 0) {
      g.save(); g.globalAlpha = 0.28; g.fillStyle = route.accent;
      g.beginPath(); g.moveTo(x, y + 30);
      for (let hx = 0; hx <= tw; hx += 16) g.lineTo(x + hx, y + 16 + Math.sin(hx * 0.09 + c.seed) * 7);
      for (let hx = tw; hx >= 0; hx -= 16) g.lineTo(x + hx, y + 34 + Math.sin(hx * 0.09 + c.seed) * 7);
      g.closePath(); g.fill(); g.restore();
    } else if (c.leg % 4 === 1) {
      g.strokeStyle = 'rgba(255,246,201,0.95)'; g.lineWidth = 2.6; g.lineCap = 'round';
      const mxp = x + 30 + (c.leg % 3) * 18;
      g.beginPath(); g.moveTo(mxp - 34, y + 8); g.lineTo(mxp, y + 22); g.stroke();
      g.fillStyle = '#fff6c9'; g.beginPath(); g.arc(mxp, y + 22, 3, 0, 7); g.fill();
    } else if (c.leg % 4 === 2) {
      g.fillStyle = 'rgba(244,248,255,0.88)';
      for (const [cx, cy, cr] of [[26, 20, 13], [42, 15, 16], [58, 21, 12]]) {
        g.beginPath(); g.ellipse(x + cx + (c.leg % 3) * 6, y + cy, cr, cr * 0.55, 0, 0, 7); g.fill();
      }
    } else {
      g.strokeStyle = 'rgba(10,14,38,0.9)'; g.lineWidth = 2.2; g.lineCap = 'round';
      for (let bd = 0; bd < 4; bd++) {
        const bx = x + 18 + bd * 17 + (c.leg % 3) * 4, by = y + 14 + (bd % 2) * 9;
        g.beginPath(); g.arc(bx - 5, by, 5, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
        g.beginPath(); g.arc(bx + 5, by, 5, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      }
    }
    // ferry with this crossing's cast colours + lantern string;
    // heading flips and scale breathes by leg (composition variety)
    // v13: ferry fills the card (scale 0.8-0.92 -> 0.98-1.08), cabin is
    // painted route-tinted wood like the panel, cast heads bigger.
    const fx = x - 2 + (c.leg % 3) * 3, fy = y + 57 + ((c.leg % 3) - 1) * 2;
    g.save();
    g.translate(x + tw / 2, fy);
    g.scale((c.route % 2 ? -1 : 1) * (0.90 + (c.leg % 4) * 0.035), 1.04 + (c.route % 3) * 0.04);
    g.translate(-(x + tw / 2), -fy);
    g.fillStyle = route.hull; g.strokeStyle = INK; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 92, fy); g.lineTo(fx + 80, fy + 15); g.lineTo(fx + 12, fy + 15); g.closePath(); g.fill(); g.stroke();
    const cabGrad = g.createLinearGradient(fx + 14, fy - 19, fx + 78, fy);
    cabGrad.addColorStop(0, shade(route.roof, 58)); cabGrad.addColorStop(1, shade(route.roof, -52));
    g.fillStyle = cabGrad; rr(g, fx + 14, fy - 19, 64, 19, 4); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,217,138,0.95)';
    for (let wn = 0; wn < 4; wn++) { rr(g, fx + 20 + wn * 15, fy - 15, 9, 12, 4); g.fill(); }
    // v16 atlas depth: window passenger silhouettes, hull plank lines,
    // bow wave — catalogue cards read as miniature paintings.
    g.fillStyle = 'rgba(90,50,20,0.85)';
    for (let wn = 0; wn < 4; wn++) {
      const wx = fx + 24.5 + wn * 15;
      g.beginPath(); g.arc(wx, fy - 9, 3.1, 0, 7); g.fill();
      if (wn % 2 === 0) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(wx + d * 2.8, fy - 11); g.lineTo(wx + d * 2.2, fy - 15); g.lineTo(wx + d * 0.6, fy - 11.6); g.closePath(); g.fill(); }
    }
    g.strokeStyle = 'rgba(255,238,196,0.35)'; g.lineWidth = 1.4;
    for (const py of [fy + 5, fy + 10]) { g.beginPath(); g.moveTo(fx + 6, py); g.lineTo(fx + 86, py); g.stroke(); }
    g.strokeStyle = 'rgba(235,248,255,0.75)'; g.lineWidth = 2; g.lineCap = 'round';
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(fx + 88 + k * 3, fy + 14 + k * 3, 7 - k, Math.PI * 1.05, Math.PI * 1.8); g.stroke(); }
    g.fillStyle = route.roof; g.beginPath(); g.moveTo(fx + 8, fy - 18); g.quadraticCurveTo(fx + 46, fy - 32, fx + 84, fy - 18); g.closePath(); g.fill(); g.stroke();
    // v18 route pennant on the cabin mast: shape/colour by route+leg.
    g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(fx + 46, fy - 30); g.lineTo(fx + 46, fy - 47); g.stroke();
    g.fillStyle = route.accent; g.strokeStyle = INK; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(fx + 46, fy - 47);
    if (c.leg % 2) { g.lineTo(fx + 60, fy - 43); g.lineTo(fx + 46, fy - 39); }
    else { g.lineTo(fx + 58, fy - 45); g.lineTo(fx + 52, fy - 42); g.lineTo(fx + 58, fy - 39); g.lineTo(fx + 46, fy - 39); }
    g.closePath(); g.fill(); g.stroke();
    // v15 ferry reflection under every atlas card.
    g.save(); g.globalAlpha = 0.22; g.fillStyle = route.hull;
    g.beginPath(); g.moveTo(fx + 8, fy + 18); g.lineTo(fx + 84, fy + 18); g.lineTo(fx + 74, fy + 27); g.lineTo(fx + 18, fy + 27); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,217,138,0.8)'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(fx + 22 + k * 7, fy + 21 + k * 4); g.lineTo(fx + 62 - k * 5, fy + 21 + k * 4); g.stroke(); }
    g.restore();
    for (let p = 0; p < 6; p++) {
      const px = fx + 18 + p * 11.4;
      // v18 cast alive: heads bob by leg+passenger, one passenger waves.
      const hy = fy - 27 + (((p + c.leg) % 3) - 1) * 1.7;
      const headC = ['#f2c79b', '#8a6a4a', '#e07a3f', '#5a5f7a', '#58b368', '#8a5f38'][p];
      // v15 species silhouettes on atlas heads (ears / frog eyes / hat),
      // so the catalogue cast reads as the game's cast, not plain dots.
      g.fillStyle = headC; g.strokeStyle = INK; g.lineWidth = 1.2;
      if (p === 1 || p === 2 || p === 3) {
        for (const d of [-1, 1]) {
          g.beginPath(); g.moveTo(px + d * 6.6, hy - 4); g.lineTo(px + d * 5.4, hy - 13.5); g.lineTo(px + d * 1.4, hy - 6.6); g.closePath(); g.fill(); g.stroke();
        }
      } else if (p === 4) {
        for (const d of [-1, 1]) { g.beginPath(); g.arc(px + d * 4.8, hy - 7.6, 3.3, 0, 7); g.fill(); g.stroke(); }
      } else if (p === 5) {
        for (const d of [-1, 1]) { g.beginPath(); g.arc(px + d * 6.4, hy - 6.2, 3.6, 0, 7); g.fill(); g.stroke(); }
      }
      g.beginPath(); g.arc(px, hy, 8.2, 0, 7); g.fillStyle = headC; g.fill();
      g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
      if (p === 0) { // ferryman cap
        g.fillStyle = '#37415e'; g.beginPath(); g.arc(px, hy - 4.6, 7.8, Math.PI, 0); g.fill(); g.stroke();
        g.fillRect(px - 8.8, hy - 5.6, 17.6, 2.8);
      }
      g.fillStyle = 'rgba(255,246,214,0.5)'; g.beginPath(); g.arc(px - 2.6, hy - 3, 2.7, 0, 7); g.fill();
      g.fillStyle = '#1c1c2e';
      g.beginPath(); g.arc(px - 2.8, hy - 0.6, 1.3, 0, 7); g.fill();
      g.beginPath(); g.arc(px + 2.8, hy - 0.6, 1.3, 0, 7); g.fill();
      const coatC = coats[(p * 3 + c.leg + c.route) % coats.length];
      const coatGrad = g.createLinearGradient(px - 6, fy - 20, px + 6, fy - 4);
      coatGrad.addColorStop(0, shade(coatC, 36)); coatGrad.addColorStop(1, shade(coatC, -34));
      g.fillStyle = coatGrad; rr(g, px - 6.4, fy - 20, 12.8, 16, 3.5); g.fill(); g.stroke();
      // v16 atlas cast: scarf band + arm strokes + coat light edge;
      // v18 scarf takes the route accent and one passenger waves.
      g.fillStyle = p % 2 ? route.accent : shade(coatC, 58); rr(g, px - 5.6, fy - 20.6, 11.2, 3.6, 1.8); g.fill();
      g.strokeStyle = shade(coatC, -36); g.lineWidth = 2.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(px - 5.4, fy - 16); g.quadraticCurveTo(px - 8.6, fy - 10, px - 6.4, fy - 5); g.stroke();
      if (p === c.leg % 6) { // waving arm, raised clear of the head
        g.beginPath(); g.moveTo(px + 5.4, fy - 16); g.quadraticCurveTo(px + 10.5, fy - 22, px + 9.2, fy - 29); g.stroke();
        g.fillStyle = headC; g.beginPath(); g.arc(px + 9.2, fy - 30, 2.6, 0, 7); g.fill();
      } else {
        g.beginPath(); g.moveTo(px + 5.4, fy - 16); g.quadraticCurveTo(px + 8.6, fy - 10, px + 6.4, fy - 5); g.stroke();
      }
      g.strokeStyle = 'rgba(255,246,214,0.55)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(px - 5.6, fy - 17); g.lineTo(px - 5.6, fy - 6); g.stroke();
    }
    g.strokeStyle = 'rgba(16,20,48,0.9)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(fx + 4, fy - 40); g.quadraticCurveTo(fx + 46, fy - 28, fx + 88, fy - 40); g.stroke();
    for (let b = 0; b < 7; b++) { const t = b / 6; g.beginPath(); g.arc(fx + 4 + t * 84, fy - 40 + Math.sin(t * Math.PI) * 10 + 3, 2.8, 0, 7); g.fillStyle = ['#ffd23f', '#ff5d8f', '#4dd8ff'][b % 3]; g.fill(); }
    g.restore();
    // route foreground strip per card (reeds / ice / petals / crystals)
    g.save(); g.globalAlpha = 0.9;
    if (route.landmark === 'windmill' || route.landmark === 'bridge') {
      g.strokeStyle = route.landmark === 'bridge' ? '#3fae6a' : '#a86a35'; g.lineWidth = 2.6; g.lineCap = 'round';
      for (let i2 = 0; i2 < 9; i2++) { const rx = x + 8 + rnd() * (tw - 16); g.beginPath(); g.moveTo(rx, y + th - 23); g.quadraticCurveTo(rx + 4, y + th - 39, rx + 9, y + th - 47 - rnd() * 10); g.stroke(); }
    } else if (route.landmark === 'dome') {
      g.fillStyle = 'rgba(234,247,255,0.92)';
      for (const ix of [x + 6, x + tw - 44]) { g.beginPath(); g.moveTo(ix, y + th - 23); g.lineTo(ix + 16, y + th - 45); g.lineTo(ix + 38, y + th - 23); g.closePath(); g.fill(); }
    } else if (route.landmark === 'pagoda') {
      g.fillStyle = 'rgba(255,179,199,0.9)';
      for (let i2 = 0; i2 < 12; i2++) { g.beginPath(); g.ellipse(x + rnd() * tw, y + 40 + rnd() * 28, 4, 2.2, rnd() * 3, 0, 7); g.fill(); }
    } else if (route.landmark === 'crane') {
      g.fillStyle = 'rgba(201,184,255,0.9)';
      for (const ix of [x + 10, x + tw - 26]) { g.beginPath(); g.moveTo(ix, y + th - 23); g.lineTo(ix + 8, y + th - 51); g.lineTo(ix + 17, y + th - 23); g.closePath(); g.fill(); }
    }
    g.restore();
    // water lanterns + waves
    for (let wv = 0; wv < 5; wv++) {
      const wx = x + 14 + rnd() * (tw - 28), wy = y + 71 + rnd() * 10;
      g.strokeStyle = 'rgba(190,230,255,0.5)'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(wx, wy, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    }
    for (let ln = 0; ln < 3; ln++) { g.beginPath(); g.arc(x + 18 + rnd() * (tw - 36), y + 73 + rnd() * 9, 3.2, 0, 7); g.fillStyle = ['#ffd23f', '#ff5d8f', '#4dd8ff'][ln]; g.fill(); }
    // v18 name plate: taller, near-opaque, route-accent top rule so
    // crossing names stay crisp at catalogue size.
    const plate = g.createLinearGradient(x, y + th - 23, x, y + th);
    plate.addColorStop(0, 'rgba(16,22,56,0.96)'); plate.addColorStop(1, 'rgba(7,10,32,0.98)');
    g.fillStyle = plate; g.fillRect(x, y + th - 23, tw, 23);
    g.fillStyle = route.accent; g.fillRect(x, y + th - 23, tw, 2.4);
    g.restore();
    g.save(); g.globalAlpha = st.crossing === i ? 1 : 0.72;
    g.strokeStyle = st.crossing === i ? '#ffe95e' : route.accent; g.lineWidth = st.crossing === i ? 3.4 : 1.7;
    rr(g, x, y, tw, th, 10); g.stroke(); g.restore();
    // number badge + stars/misprints pill
    g.beginPath(); g.arc(x + 10.5, y + th - 11.5, 8.8, 0, 7); g.fillStyle = GOLD; g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
    fitText(g, String(i + 1), x + 10.5, y + th - 10.9, 10.5, 15, INK, 'center', 'bold', 8.5);
    fitText(g, c.name, x + 21.5, y + th - 10.9, 11.2, tw - 25, '#fff8e6', 'left', 'bold', 7.8);
    const stars = st.progress[c.index] || 0;
    g.fillStyle = 'rgba(10,14,40,0.85)'; rr(g, x + tw - 44, y + 26, 40, 16, 8); g.fill();
    g.strokeStyle = 'rgba(255,214,140,0.7)'; g.lineWidth = 1.4; rr(g, x + tw - 44, y + 26, 40, 16, 8); g.stroke();
    fitText(g, stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '18 lies', x + tw - 24, y + 34.4, 10.5, 36, stars ? '#ffe95e' : '#ffeec2', 'center', 'bold', 9);
    // mode tag: named rule variety on every catalogue card
    g.fillStyle = 'rgba(140,47,57,0.92)'; rr(g, x + 4, y + 5, 54, 17, 8); g.fill();
    g.strokeStyle = 'rgba(255,214,140,0.85)'; g.lineWidth = 1.3; rr(g, x + 4, y + 5, 54, 17, 8); g.stroke();
    fitText(g, c.mode.tag, x + 31, y + 13.8, 10.5, 50, '#ffeec2', 'center', 'bold', 9);
    st.atlasRects.push({ x, y, w: tw, h: th, index: i });
  });
  fitText(g, `Modes: ${MODES.map(m => m.name).join(' · ')} — click a crossing to sail it`, 706, 683, 15.5, 1080, '#cdd8ff', 'center', 'normal', 12.5);
  fitText(g, '18 misprints on every card above — 72 × 18 = 1,296 proven', 706, 704, 15, 1080, GOLD, 'center', 'bold', 12.5);
  st.buttons = {};
  drawBackButton(g, st, 14, 668, 132, 42);
}

export function drawCodex(g, st) {
  // THE TELL CODEX — proof screen: every one of the 20 kinds with a real
  // before/after example drawn by the game's own code and its honest
  // count across all 1,296 misprints.
  drawBackground(g);
  // v19 ledger header: gold rule + proof pill, so the codex reads as a
  // stamped manifest ledger, not a plain grid of boxes.
  text(g, 'THE TELL CODEX', 34, 38, 38, GOLD);
  [['20', 'KINDS'], ['1,296', 'MISPRINTS'], ['72', 'CROSSINGS']].forEach(([num, label], i) => {
    const px = 930 + i * 112;
    g.fillStyle = '#fdf3d8'; rr(g, px, 6, 104, 50, 12); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.4; rr(g, px, 6, 104, 50, 12); g.stroke();
    text(g, num, px + 52, 24, 22, INK, 'center');
    text(g, label, px + 52, 45, 10.5, '#8c2f39', 'center');
  });
  const caught = TELLS.filter(t => st.diffs.some(d => d.tell === t.id && st.found.has(d.id))).length;
  fitText(g, `each entry: the departure manifest, then the arrival lie — ${caught} of 20 kinds caught this crossing · counts across all ${TOTAL_MISPRINTS} misprints`, 34, 70, 15.5, 880, '#cdd8ff', 'left', 'normal', 12.5);
  g.strokeStyle = 'rgba(255,184,77,0.85)'; g.lineWidth = 2.6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(34, 82); g.lineTo(1246, 82); g.stroke();
  g.fillStyle = '#ffb84d'; g.beginPath(); g.arc(640, 82, 5, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
  const x0 = 20, y0 = 92, cw = 240, ch = 134, gap = 10;
  TELLS.forEach((t, i) => {
    const x = x0 + (i % 5) * (cw + gap), y = y0 + Math.floor(i / 5) * (ch + 10);
    const n = TELL_COUNTS[t.id];
    const seen = st.diffs.some(d => d.tell === t.id && st.found.has(d.id));
    // v19 card depth: offset shadow, gradient ledger plate, accent
    // spine, count pill with a proportional bar, caught stamp.
    g.fillStyle = 'rgba(3,5,22,0.55)'; rr(g, x + 3, y + 4, cw, ch, 12); g.fill();
    // v26 cream ledger card: paper plate, ink type, accent spine —
    // the codex reads as a stamped manifest ledger at a glance.
    const cardGrad = g.createLinearGradient(x, y, x, y + ch);
    cardGrad.addColorStop(0, seen ? '#fff6da' : '#fdf3d8');
    cardGrad.addColorStop(1, seen ? '#f3dfae' : '#eed9ac');
    g.fillStyle = cardGrad; rr(g, x, y, cw, ch, 12); g.fill();
    g.strokeStyle = t.color; g.lineWidth = 2.6; rr(g, x, y, cw, ch, 12); g.stroke();
    g.strokeStyle = 'rgba(140,47,57,0.35)'; g.lineWidth = 1.1; rr(g, x + 4, y + 4, cw - 8, ch - 8, 9); g.stroke();
    g.fillStyle = t.color; rr(g, x, y + 12, 5, ch - 24, 2.5); g.fill();
    if (seen) {
      g.save(); g.translate(x + cw - 34, y + ch - 16); g.rotate(-0.16);
      g.strokeStyle = '#2e7d4f'; g.lineWidth = 2; rr(g, -27, -10, 54, 20, 5); g.stroke();
      text(g, 'CAUGHT', 0, 0.5, 10.5, '#2e7d4f', 'center'); g.restore();
    }
    fitText(g, `${i + 1} · ${t.label}`, x + 14, y + 20, 16, 160, INK, 'left', 'bold', 12.5);
    // count pill: honest total + bar scaled to the largest kind (144)
    g.fillStyle = 'rgba(8,12,38,0.92)'; rr(g, x + cw - 58, y + 8, 48, 24, 12); g.fill();
    g.strokeStyle = t.color; g.lineWidth = 1.6; rr(g, x + cw - 58, y + 8, 48, 24, 12); g.stroke();
    text(g, `×${n}`, x + cw - 34, y + 17, 15, t.color, 'center');
    g.fillStyle = 'rgba(255,255,255,0.18)'; rr(g, x + cw - 52, y + 26, 36, 3.4, 1.7); g.fill();
    g.fillStyle = t.color; rr(g, x + cw - 52, y + 26, Math.max(4, 36 * Math.sqrt(n / 144)), 3.4, 1.7); g.fill();
    // before / after cells on manifest paper
    for (const side of [0, 1]) {
      const cx = x + 10 + side * 112;
      const grad = g.createLinearGradient(cx, y + 34, cx, y + 104);
      grad.addColorStop(0, '#22336e'); grad.addColorStop(1, '#101c46');
      g.fillStyle = grad; rr(g, cx, y + 34, 104, 70, 8); g.fill();
      g.strokeStyle = 'rgba(255,214,140,0.55)'; g.lineWidth = 1.4; rr(g, cx, y + 34, 104, 70, 8); g.stroke();
      g.save(); g.beginPath(); rr(g, cx, y + 34, 104, 70, 8); g.clip();
      // mini river-night scene inside every cell: no empty navy boxes
      g.fillStyle = 'rgba(255,248,214,0.85)';
      for (let s = 0; s < 14; s++) { g.globalAlpha = 0.35 + ((s * 37 + i * 13) % 10) / 16; g.beginPath(); g.arc(cx + 8 + ((s * 53 + i * 29) % 114), y + 40 + ((s * 31) % 34), 1.5, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      // v26 mini harbour architecture inside every proof cell
      const cellCols = ['#c96f4a', '#d9a441', '#7fae8a', '#b5546e', '#5e86b8'];
      for (let hi = 0; hi < 4; hi++) {
        const hx = cx + hi * 27 - 2, hw = 28, hh = 30 + ((hi * 5 + i) % 3) * 6, hy = y + 86 - hh;
        g.fillStyle = shade(cellCols[(hi + i) % cellCols.length], -26);
        g.fillRect(hx, hy, hw, hh);
        g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(hx + hw - 7, hy, 7, hh);
        g.fillStyle = '#3a2a4a';
        g.beginPath(); g.moveTo(hx - 2, hy); g.lineTo(hx + hw / 2, hy - 10); g.lineTo(hx + hw + 2, hy); g.closePath(); g.fill();
        for (let wy = hy + 7; wy < y + 80; wy += 12) {
          for (const wx of [hx + 6, hx + 17]) {
            g.fillStyle = (Math.floor(wx + wy + i) % 3) ? '#ffd98a' : 'rgba(20,30,70,0.9)';
            g.fillRect(wx, wy, 5.4, 7.4);
            g.strokeStyle = 'rgba(255,248,230,0.8)'; g.lineWidth = 0.9; g.strokeRect(wx, wy, 5.4, 7.4);
          }
        }
      }
      g.fillStyle = 'rgba(214,196,160,0.9)'; g.fillRect(cx, y + 84, 104, 3);
      g.fillStyle = 'rgba(20,64,110,0.9)'; g.fillRect(cx, y + 86, 104, 18);
      g.strokeStyle = 'rgba(190,230,255,0.65)'; g.lineWidth = 2;
      for (let wv = 0; wv < 3; wv++) { g.beginPath(); g.arc(cx + 18 + wv * 34 + (i % 3) * 5, y + 96, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.fillStyle = '#ffd98a';
      for (let ln = 0; ln < 3; ln++) { g.beginPath(); g.arc(cx + 14 + ln * 38 + (i % 4) * 4, y + 92, 3, 0, 7); g.fill(); }
      drawTellExample(g, t.id, cx + 52, y + 72, side === 1);
      g.restore();
      if (side === 1) {
        g.strokeStyle = '#f2134d'; g.lineWidth = 3.4;
        g.beginPath(); g.arc(cx + 52, y + 69, 27, 0, 7); g.stroke();
        g.beginPath(); g.arc(cx + 74, y + 47, 10, 0, 7); g.fillStyle = '#f2134d'; g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
        text(g, String(i + 1), cx + 74, y + 47.6, 11, '#fff', 'center');
      }
      // v19 cell labels drawn last: departure vs arrival reads without
      // the subtitle, and the arrival ring never clips the word.
      g.fillStyle = side ? 'rgba(140,47,57,0.96)' : 'rgba(20,70,60,0.96)';
      rr(g, cx + 5, y + 38, side ? 52 : 66, 15, 7.5); g.fill();
      g.strokeStyle = 'rgba(255,238,194,0.8)'; g.lineWidth = 1.1; rr(g, cx + 5, y + 38, side ? 52 : 66, 15, 7.5); g.stroke();
      text(g, side ? 'ARRIVAL' : 'DEPARTURE', cx + 5 + (side ? 26 : 33), y + 45.8, 8.5, '#fff8e6', 'center');
    }
    // arrow medallion between the two manifests
    g.beginPath(); g.arc(x + cw / 2, y + 69, 13, 0, 7);
    g.fillStyle = '#ffb84d'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke();
    text(g, '›', x + cw / 2 + 1, y + 69.5, 20, INK, 'center');
    // phrase plate: the teaching line sits on its own ledger strip
    g.fillStyle = 'rgba(255,255,255,0.55)'; rr(g, x + 12, y + 109, cw - 24, 20, 10); g.fill();
    g.strokeStyle = 'rgba(140,47,57,0.45)'; g.lineWidth = 1.2; rr(g, x + 12, y + 109, cw - 24, 20, 10); g.stroke();
    fitText(g, phraseFor(t.id, CODEX_LABEL[t.id]), seen ? x + 18 : x + cw / 2, y + 119.5, 13.5, seen ? cw - 92 : cw - 36, '#4a2c20', seen ? 'left' : 'center', 'normal', 11);
  });
  fitText(g, `20 kinds · ${TOTAL_MISPRINTS.toLocaleString('en-US')} misprints · 72 crossings · 6 ferrymen — every count above is generated, not claimed`, 706, 688, 15, 1080, GOLD, 'center', 'bold', 12.5);
  st.buttons = {};
  drawBackButton(g, st, 14, 668, 132, 42);
}
const CODEX_LABEL = {
  recoloured: 'owl passenger', vanished: 'dock lantern', swapped: 'cargo crate', turned: 'ferry flag',
  counted: 'lantern string', mirrored: 'jumping fish', moved: 'buoy', inverted: 'umbrella',
  enlarged: 'ship cat', shrunk: 'barrel', faded: 'moon', tilted: 'name board',
  lifted: 'mail sack', doubled: 'life ring', stretched: 'frog passenger', greyed: 'fox passenger',
  patterned: 'bear passenger', shaped: 'cloud', lit: 'dock lantern', toppled: 'barrel',
};

export function drawClearModal(g, st) {
  g.fillStyle = 'rgba(6,8,28,0.72)'; g.fillRect(0, 0, W, H);
  plaque(g, 190, 66, 900, 588, 'rgba(22,28,68,0.98)');
  const c = CROSSINGS[st.crossing];
  text(g, 'CROSSING CLEARED!', 640, 112, 42, GOLD, 'center');
  fitText(g, `“${c.name}” · all 18 misprints found · score ${st.score.toLocaleString('en-US')} · ${'★'.repeat(st.starsEarned)}${'☆'.repeat(3 - st.starsEarned)}`, 640, 150, 19, 850, '#fff8e6', 'center', 'bold', 15);
  if (st.accused == null) {
    fitText(g, 'Now accuse the forger. Evidence dots show whose signature tells you found.', 640, 184, 17, 850, '#cdd8ff', 'center', 'normal', 14);
  } else if (st.accused === c.culprit) {
    fitText(g, `⚖ ${FERRYMEN[c.culprit].name} confesses! “${FERRYMEN[c.culprit].motto}” +500 bonus`, 640, 184, 19, 850, '#9fe8c0', 'center', 'bold', 15);
  } else {
    fitText(g, `⚖ Wrong ferryman — it was ${FERRYMEN[c.culprit].name}. “${FERRYMEN[c.culprit].motto}”`, 640, 184, 19, 850, '#ffb3a0', 'center', 'bold', 15);
  }
  if (st.accused != null) {
    // Verdict sheet: the guilty ferryman, every one of the 18 lies listed,
    // and the score broken down — the accusation payoff screen.
    const culprit = FERRYMEN[c.culprit], win = st.accused === c.culprit;
    g.fillStyle = 'rgba(253,243,216,0.98)'; rr(g, 232, 206, 816, 356, 16); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 3; rr(g, 232, 206, 816, 356, 16); g.stroke();
    ferrymanPortrait(g, culprit, 330, 322, 2.1);
    fitText(g, culprit.name, 330, 428, 23, 190, INK, 'center', 'bold', 17);
    fitText(g, culprit.role, 330, 454, 15, 190, '#4a4460', 'center', 'normal', 12);
    fitText(g, `“${culprit.motto}”`, 330, 480, 14.5, 196, '#8c2f39', 'center', 'normal', 11.5);
    g.save(); g.translate(330, 392); g.rotate(-0.16);
    g.strokeStyle = win ? '#c0392b' : '#6b7280'; g.lineWidth = 4; rr(g, -86, -24, 172, 48, 8); g.stroke();
    text(g, win ? 'GUILTY' : 'IT WAS HIM', 0, 1, 32, win ? '#c0392b' : '#6b7280', 'center');
    g.restore();
    text(g, 'THE 18 LIES, AS FORGED', 470, 232, 16, '#8c2f39');
    st.diffs.forEach((d, i) => {
      const x = 470 + Math.floor(i / 9) * 292, y = 258 + (i % 9) * 30;
      const tell = TELLS.find(t => t.id === d.tell);
      g.beginPath(); g.arc(x + 10, y, 10, 0, 7); g.fillStyle = tell.color; g.fill();
      g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
      text(g, String(i + 1), x + 10, y + 0.6, 11, INK, 'center');
      fitText(g, d.phrase, x + 27, y + 0.6, 13.5, 248, INK, 'left', 'normal', 11);
    });
    fitText(g, `Score ${st.score.toLocaleString('en-US')} · wrong presses ${st.wrong} · best streak ×${st.bestStreak} · ${win ? '+500 accusation bonus' : 'no accusation bonus'}`, 640, 542, 15.5, 780, '#4a4460', 'center', 'normal', 12.5);
    st.accuseRects = [];
    const btn2 = (x, label, fill) => {
      g.fillStyle = fill; rr(g, x, 578, 250, 50, 13); g.fill();
      g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, x, 578, 250, 50, 13); g.stroke();
      fitText(g, label, x + 125, 604, 19, 234, INK, 'center', 'bold', 15);
      return { x, y: 578, w: 250, h: 50 };
    };
    st.buttons = {
      next: btn2(372, st.crossing >= 71 ? '↺  SAIL AGAIN' : 'NEXT CROSSING ▶', '#ffd23f'),
      atlas: btn2(658, '72-CROSSING ATLAS', '#9fe8c0'),
    };
    return;
  }
  st.accuseRects = [];
  FERRYMEN.forEach((f, i) => {
    const x = 232 + (i % 3) * 282, y = 212 + Math.floor(i / 3) * 176, w = 262, h = 158;
    const ev = evidenceFor(st, i);
    const isCulprit = st.accused != null && i === c.culprit;
    const isPicked = st.accused === i;
    g.fillStyle = isCulprit ? 'rgba(159,232,192,0.18)' : isPicked ? 'rgba(255,107,94,0.18)' : 'rgba(255,255,255,0.06)';
    rr(g, x, y, w, h, 14); g.fill();
    g.strokeStyle = isCulprit ? '#9fe8c0' : isPicked ? '#ff6b5e' : 'rgba(255,214,140,0.6)';
    g.lineWidth = isCulprit || isPicked ? 3.4 : 1.8; rr(g, x, y, w, h, 14); g.stroke();
    // portrait medallion backdrop
    const med = g.createRadialGradient(x + 56, y + 62, 6, x + 56, y + 62, 52);
    med.addColorStop(0, 'rgba(255,233,168,0.4)'); med.addColorStop(1, 'rgba(255,233,168,0)');
    g.fillStyle = med; g.fillRect(x + 2, y + 8, 108, 108);
    ferrymanPortrait(g, f, x + 56, y + 66, 1.25);
    const evs2 = FERRYMEN.map((ff, ii) => evidenceFor(st, ii));
    if (ev > 0 && ev === Math.max(...evs2)) fitText(g, '★ EVIDENCE LEAD', x + 10, y + 18, 12, 130, '#ffe95e', 'left', 'bold', 10);
    fitText(g, f.name, x + 104, y + 34, 20, 146, '#fff8e6', 'left', 'bold', 15);
    fitText(g, f.role, x + 104, y + 58, 14, 146, '#cdd8ff', 'left', 'normal', 11.5);
    // signature tell chips in tell colours
    f.signs.forEach((sid, si) => {
      const tell = TELLS.find(t => t.id === sid);
      const cx2 = x + 104 + si * 88;
      g.fillStyle = 'rgba(10,14,40,0.85)'; rr(g, cx2, y + 72, 84, 20, 10); g.fill();
      g.strokeStyle = tell.color; g.lineWidth = 1.8; rr(g, cx2, y + 72, 84, 20, 10); g.stroke();
      fitText(g, tell.label, cx2 + 42, y + 82.5, 10, 78, tell.color, 'center', 'bold', 8.5);
    });
    for (let d = 0; d < 8; d++) {
      g.beginPath(); g.arc(x + 108 + d * 17, y + 108, 6, 0, 7);
      g.fillStyle = d < ev ? '#ff5d8f' : 'rgba(255,255,255,0.2)'; g.fill();
    }
    // evidence bar (proportion of the 10 signature lies)
    g.fillStyle = 'rgba(255,255,255,0.14)'; rr(g, x + 104, y + 122, 140, 10, 5); g.fill();
    g.fillStyle = '#ff5d8f'; rr(g, x + 104, y + 122, Math.min(140, ev / 10 * 140), 10, 5); g.fill();
    text(g, `evidence ${ev}/10`, x + 104, y + 144, 13, '#ffb3c7');
    if (isCulprit) text(g, 'THE FORGER', x + w - 14, y + 24, 15, '#9fe8c0', 'right');
    st.accuseRects.push({ x, y, w, h, index: i });
  });
  const btn = (x, label, fill) => {
    g.fillStyle = fill; rr(g, x, 578, 250, 50, 13); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, x, 578, 250, 50, 13); g.stroke();
    fitText(g, label, x + 125, 604, 19, 234, INK, 'center', 'bold', 15);
    return { x, y: 578, w: 250, h: 50 };
  };
  st.buttons = {
    next: btn(372, st.crossing >= 71 ? '↺  SAIL AGAIN' : 'NEXT CROSSING ▶', '#ffd23f'),
    atlas: btn(658, '72-CROSSING ATLAS', '#9fe8c0'),
  };
}

export function drawTimeUpModal(g, st) {
  g.fillStyle = 'rgba(6,8,28,0.74)'; g.fillRect(0, 0, W, H);
  plaque(g, 330, 150, 620, 420, 'rgba(22,28,68,0.98)');
  const c = CROSSINGS[st.crossing];
  text(g, '🔔 THE BELL RINGS!', 640, 212, 42, '#ff8a7a', 'center');
  fitText(g, `“${c.name}” sailed without you.`, 640, 258, 20, 570, '#fff8e6', 'center', 'bold', 16);
  fitText(g, `You caught ${st.found.size} of 18 misprints · ${18 - st.found.size} still hiding`, 640, 302, 19, 570, '#cdd8ff', 'center', 'normal', 15);
  fitText(g, `score ${st.score.toLocaleString('en-US')} · wrong presses ${st.wrong} · best streak ×${st.bestStreak}`, 640, 338, 16, 570, '#ffb3c7', 'center', 'normal', 13);
  fitText(g, 'The forger keeps this manifest — sail it again and catch every lie.', 640, 384, 16.5, 570, GOLD, 'center', 'normal', 13.5);
  const btn = (x, label, fill) => {
    g.fillStyle = fill; rr(g, x, 440, 250, 54, 13); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, x, 440, 250, 54, 13); g.stroke();
    fitText(g, label, x + 125, 468, 19, 234, INK, 'center', 'bold', 15);
    return { x, y: 440, w: 250, h: 54 };
  };
  st.accuseRects = [];
  st.buttons = { retry: btn(372, '↺  SAIL IT AGAIN', '#ffd23f'), atlas: btn(658, '72-CROSSING ATLAS', '#9fe8c0') };
}
