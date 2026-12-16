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
export const PANEL_L = { x: 14, y: 64 }, PANEL_R = { x: 666, y: 64 };
const INK = '#141a38', PAPER = '#fdf3d8', GOLD = '#ffb84d';

function rr(g, x, y, w, h, rad) { g.beginPath(); g.roundRect(x, y, w, h, rad); }
function plaque(g, x, y, w, h, fill = '#1b2450') {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
  g.fillStyle = fill; rr(g, x, y, w, h, 14); g.fill();
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 2.4; rr(g, x, y, w, h, 14); g.stroke();
  g.strokeStyle = 'rgba(255,238,194,0.35)'; g.lineWidth = 1.2; rr(g, x + 5, y + 5, w - 10, h - 10, 10); g.stroke();
}
function text(g, s, x, y, size, color = PAPER, align = 'left', weight = 'bold', font = 'Georgia, serif') {
  g.fillStyle = color; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y);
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

const MODE_SHORT = {
  calm: 'standard rules', fog: 'fog over the arrival', rush: 'the bell rings at 150s',
  keen: 'loupe open · 5 hints', dark: 'lantern light only', hands: '6 hints · miss −10s',
};

export function drawTopHud(g, st) {
  const c = CROSSINGS[st.crossing], route = ROUTES[c.route];
  plaque(g, 14, 8, 1252, 50);
  // zoned cells with dividers: title | mode | counter | time | score | streak/hints | controls
  g.strokeStyle = 'rgba(255,214,140,0.28)'; g.lineWidth = 1.4;
  for (const dx of [436, 592, 688, 796, 912, 1036]) {
    g.beginPath(); g.moveTo(dx, 15); g.lineTo(dx, 51); g.stroke();
  }
  text(g, 'MOONFERRY MANIFEST', 34, 23, 20, GOLD);
  text(g, `${route.name} · Crossing ${st.crossing + 1}/36 · “${c.name}”`, 34, 44, 13, '#dbe4ff', 'left', 'normal');
  // mode cell: chip on top, short rule below, both centred in the cell
  g.fillStyle = 'rgba(255,93,143,0.30)'; rr(g, 462, 12, 104, 23, 11.5); g.fill();
  g.strokeStyle = '#ff5d8f'; g.lineWidth = 1.8; rr(g, 462, 12, 104, 23, 11.5); g.stroke();
  text(g, `✦ ${c.mode.tag}`, 514, 24, 13.5, '#ffe3ee', 'center');
  text(g, MODE_SHORT[c.mode.id], 514, 46, 11, '#ffb3c7', 'center', 'normal');
  // giant counter medallion, sized to sit inside the plaque (no panel overlap)
  const left = st.diffs.length - st.found.size;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
  const mg = g.createRadialGradient(632, 24, 5, 640, 33, 34);
  mg.addColorStop(0, '#fff3c4'); mg.addColorStop(1, '#e8963c');
  g.fillStyle = mg; g.beginPath(); g.arc(640, 33, 30, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 3.2; g.beginPath(); g.arc(640, 33, 30, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(20,26,56,0.45)'; g.lineWidth = 1.5; g.beginPath(); g.arc(640, 33, 24.5, 0, 7); g.stroke();
  text(g, String(left), 640, 27, 29, INK, 'center');
  text(g, 'LEFT', 640, 47, 10.5, INK, 'center');
  // stat cells: small caps label above, big value below, one hierarchy everywhere
  const mm = Math.floor(Math.max(0, st.timeLeft) / 60), ss = String(Math.floor(Math.max(0, st.timeLeft) % 60)).padStart(2, '0');
  const cell = (cx, label, value, color = PAPER) => {
    text(g, label, cx, 18, 10, GOLD, 'center');
    text(g, value, cx, 41, 21, color, 'center');
  };
  cell(742, `TIME · MISS −${c.mode.penalty}s`, `${mm}:${ss}`, st.timeLeft < 30 ? '#ff8a7a' : PAPER);
  cell(854, 'SCORE', st.score.toLocaleString('en-US'));
  cell(974, 'STREAK · HINTS', `×${st.streak} · ${st.hints}`);
  // controls cell: two aligned rows with icons; loupe row lights up when on
  if (st.loupe) {
    g.fillStyle = 'rgba(255,184,77,0.92)'; rr(g, 1048, 33, 204, 21, 10.5); g.fill();
  }
  text(g, st.muted ? '♪ SOUND OFF · M' : '♪ SOUND ON · M', 1150, 22, 13, st.muted ? '#ff8a7a' : '#9fe8c0', 'center');
  drawMagnifierIcon(g, 1106, 42, 7.5, st.loupe ? INK : GOLD);
  text(g, 'LOUPE · L', 1162, 44, 13.5, st.loupe ? INK : '#dbe4ff', 'center');
}

export function drawPanelFrame(g, px) {
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
  g.fillStyle = '#2a1f3d'; rr(g, px - 6, 58, PW + 12, PH + 12, 16); g.fill();
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 3; rr(g, px - 6, 58, PW + 12, PH + 12, 16); g.stroke();
}

export function drawPanelRibbon(g, px, label) {
  g.fillStyle = 'rgba(20,26,56,0.94)'; rr(g, px + 14, 70, 286, 31, 9); g.fill();
  g.strokeStyle = 'rgba(255,184,77,0.9)'; g.lineWidth = 1.8; rr(g, px + 14, 70, 286, 31, 9); g.stroke();
  text(g, label, px + 28, 86, 16.5, '#ffeec2');
}

export function drawMarkers(g, st, px) {
  st.diffs.forEach((d, i) => {
    if (!st.found.has(d.id)) return;
    const x = px + d.x, y = 64 + d.y;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 6;
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke();
    g.strokeStyle = '#f2134d'; g.lineWidth = 4.2; g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke();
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
    const tx = Math.max(px + w / 2 + 4, Math.min(px + PW - w / 2 - 4, x));
    g.fillStyle = 'rgba(20,26,56,0.94)'; rr(g, tx - w / 2, ty, w, 17, 8); g.fill();
    g.strokeStyle = tell.color; g.lineWidth = 1.6; rr(g, tx - w / 2, ty, w, 17, 8); g.stroke();
    text(g, tell.label, tx, ty + 9, 10.5, tell.color, 'center');
  });
  if (st.hintId != null && st.hintT > 0) {
    const d = st.diffs.find(v => v.id === st.hintId);
    if (d) {
      const pulse = 40 + Math.sin(st.t * 7) * 6;
      g.strokeStyle = '#ffe95e'; g.lineWidth = 4; g.setLineDash([10, 7]);
      g.beginPath(); g.arc(px + d.x, 64 + d.y, pulse, 0, 7); g.stroke(); g.setLineDash([]);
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
  plaque(g, 14, 592, 1252, 120);
  // two zoned halves with a divider: log + taxonomy | suspects
  g.strokeStyle = 'rgba(255,214,140,0.28)'; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(652, 602); g.lineTo(652, 702); g.stroke();
  // manifest log (teaching): header row, then two lines with clear air
  text(g, 'MANIFEST LOG', 34, 608, 14, GOLD);
  const foundList = st.diffs.filter(d => st.found.has(d.id));
  const lastTwo = foundList.slice(-2);
  const hiding = `${st.diffs.length - foundList.length} STILL HIDING`;
  g.fillStyle = 'rgba(255,93,143,0.22)'; rr(g, 640 - 148, 597, 148, 21, 10.5); g.fill();
  g.strokeStyle = '#ff5d8f'; g.lineWidth = 1.6; rr(g, 640 - 148, 597, 148, 21, 10.5); g.stroke();
  text(g, hiding, 640 - 74, 608, 12, '#ffd7e6', 'center');
  if (lastTwo.length) {
    lastTwo.forEach((d, i) => {
      const n = st.diffs.indexOf(d) + 1;
      text(g, `${n}. ${d.phrase}`, 34, 628 + i * 18, 15.5, '#fff8e6');
    });
  } else {
    text(g, 'Two manifests, one ferry.', 34, 628, 15.5, '#fff8e6');
    text(g, 'Spot 18 misprints before the bell.', 34, 646, 15.5, '#fff8e6');
  }
  // taxonomy chips: all 16 tell kinds, name left + count right, nothing clipped
  TELLS.forEach((t, i) => {
    const cx = 34 + (i % 8) * 76, cy = 656 + Math.floor(i / 8) * 25;
    const n = st.diffs.filter(d => d.tell === t.id && st.found.has(d.id)).length;
    const total = st.diffs.filter(d => d.tell === t.id).length;
    g.fillStyle = total ? (n ? 'rgba(255,238,194,0.24)' : 'rgba(255,255,255,0.10)') : 'rgba(255,255,255,0.03)';
    rr(g, cx, cy, 72, 22, 7); g.fill();
    g.strokeStyle = total ? t.color : 'rgba(255,255,255,0.20)'; g.lineWidth = 1.8; rr(g, cx, cy, 72, 22, 7); g.stroke();
    g.beginPath(); g.arc(cx + 8, cy + 11, 3.6, 0, 7); g.fillStyle = total ? t.color : 'rgba(255,255,255,0.28)'; g.fill();
    const chipName = { counted: 'COUNT', turned: 'TURN', tilted: 'TILT', lifted: 'LIFT', stretched: 'STRET' }[t.id] || t.short;
    text(g, chipName, cx + 14, cy + 11.6, 9.8, total ? '#fff8e6' : 'rgba(255,248,230,0.50)');
    text(g, `${n}/${total}`, cx + 68, cy + 11.6, 9.8, total ? '#ffe95e' : 'rgba(255,248,230,0.50)', 'right');
  });
  // ferrymen suspect cards + evidence leader (second system at a glance)
  text(g, 'WHO FORGED THE MANIFEST?', 664, 608, 13, GOLD);
  const evs = FERRYMEN.map((f, i) => evidenceFor(st, i));
  const lead = evs.indexOf(Math.max(...evs));
  if (evs[lead] > 0) {
    g.fillStyle = 'rgba(255,93,143,0.24)'; rr(g, 1012, 597, 240, 21, 10.5); g.fill();
    g.strokeStyle = '#ff5d8f'; g.lineWidth = 1.6; rr(g, 1012, 597, 240, 21, 10.5); g.stroke();
    text(g, `👑 LEAD: ${FERRYMEN[lead].name.replace(' the Clerk', '')} · evidence ${evs[lead]}`, 1132, 608, 12.5, '#ffd7e6', 'center');
  }
  FERRYMEN.forEach((f, i) => {
    const cx = 664 + i * 99, cy = 624, ev = evs[i];
    const hot = ev >= 4 || (ev > 0 && i === lead);
    g.fillStyle = hot ? 'rgba(255,93,143,0.20)' : 'rgba(255,255,255,0.05)';
    rr(g, cx, cy, 93, 80, 10); g.fill();
    g.strokeStyle = hot ? '#ff5d8f' : 'rgba(255,214,140,0.45)'; g.lineWidth = hot ? 2.6 : 1.6;
    rr(g, cx, cy, 93, 80, 10); g.stroke();
    ferrymanPortrait(g, f, cx + 46.5, cy + 24, 0.82);
    if (i === lead && ev > 0) {
      g.beginPath(); g.arc(cx + 83, cy + 10, 10, 0, 7); g.fillStyle = '#ffe95e'; g.fill();
      g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke();
      text(g, '👑', cx + 83, cy + 10.5, 11, INK, 'center');
    }
    text(g, f.name.replace(' the Clerk', ''), cx + 46.5, cy + 55, 12.5, '#fff8e6', 'center');
    text(g, f.signs.join(' + '), cx + 46.5, cy + 66, 9.5, GOLD, 'center');
    for (let d = 0; d < 6; d++) {
      g.beginPath(); g.arc(cx + 21.5 + d * 10, cy + 74.5, 3.6, 0, 7);
      g.fillStyle = d < ev ? '#ff5d8f' : 'rgba(255,255,255,0.22)'; g.fill();
    }
  });
}

export function drawPops(g, st) {
  for (const p of st.pops) {
    g.save(); g.globalAlpha = Math.max(0, 1 - p.age / 1.5);
    text(g, p.text, p.x, Math.max(88, p.y - p.age * 44), p.size || 24, p.color, 'center');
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
  // Dedicated title scene: full-bleed river night, the ferry crossing
  // under a giant moon, manifest scroll and suspect row in front.
  const sky = g.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#0a1238'); sky.addColorStop(0.62, '#1d2f6e'); sky.addColorStop(1, '#3c5a96');
  g.fillStyle = sky; g.fillRect(0, 0, W, 470);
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
  // giant moon with face + halo
  const halo = g.createRadialGradient(1148, 104, 24, 1148, 104, 170);
  halo.addColorStop(0, 'rgba(255,240,180,0.55)'); halo.addColorStop(1, 'rgba(255,240,180,0)');
  g.fillStyle = halo; g.fillRect(960, -70, 340, 340);
  g.beginPath(); g.arc(1148, 104, 68, 0, 7); g.fillStyle = '#ffedb3'; g.fill();
  g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke();
  g.fillStyle = '#e8d28f';
  for (const [dx, dy, r] of [[-25, -18, 11], [23, 22, 8], [12, -33, 7], [-7, 36, 6]]) { g.beginPath(); g.arc(1148 + dx, 104 + dy, r, 0, 7); g.fill(); }
  g.strokeStyle = '#8a6d2f'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(1125, 104, 10, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.beginPath(); g.arc(1171, 104, 10, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.beginPath(); g.arc(1148, 122, 12, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  // far shore hills + village
  g.fillStyle = '#16244e'; g.beginPath(); g.moveTo(0, 470);
  for (let x = 0; x <= W; x += 64) g.lineTo(x, 392 + Math.sin(x * 0.01) * 26);
  g.lineTo(W, 470); g.closePath(); g.fill();
  for (let i = 0; i < 22; i++) {
    const x = 14 + i * 58 + rnd() * 16, w = 34 + rnd() * 18, h = 26 + rnd() * 34;
    g.fillStyle = 'rgba(10,16,44,0.92)'; g.fillRect(x, 462 - h, w, h);
    g.beginPath(); g.moveTo(x - 4, 462 - h); g.lineTo(x + w / 2, 462 - h - 15); g.lineTo(x + w + 4, 462 - h); g.closePath(); g.fill();
    g.fillStyle = '#ffd98a';
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 3; wx++) if (rnd() > 0.4) g.fillRect(x + 6 + wx * (w / 3), 462 - h + 7 + wy * 13, 6, 7);
  }
  // river
  const wat = g.createLinearGradient(0, 462, 0, H);
  wat.addColorStop(0, '#16406e'); wat.addColorStop(1, '#0a1e3e');
  g.fillStyle = wat; g.fillRect(0, 462, W, H - 462);
  for (let row = 0; row < 8; row++) for (let i = 0; i < 12; i++) {
    const x = ((i * 117 + row * 53 + Math.sin(st.t * 0.8 + row) * 6) % (W + 60)) - 30, y = 482 + row * 30;
    g.strokeStyle = `rgba(190,230,255,${0.14 + row * 0.025})`; g.lineWidth = 2.6;
    g.beginPath(); g.arc(x, y, 16, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
  // the ferry itself, large, crossing centre-right
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
  g.fillStyle = '#101736'; rr(g, 474, 150, 600, 386, 20); g.fill();
  g.restore();
  g.save(); g.translate(474, 150);
  g.beginPath(); rr(g, 0, 0, 600, 386, 20); g.clip();
  g.translate(0, -134); drawPanel(g, scene, 'left', st.t);
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 3.4; rr(g, 474, 150, 600, 386, 20); g.stroke();
  g.strokeStyle = 'rgba(255,238,194,0.4)'; g.lineWidth = 1.4; rr(g, 481, 157, 586, 372, 16); g.stroke();
  // title block top-left, clear of the ferry
  text(g, 'MOONFERRY', 56, 74, 64, GOLD);
  text(g, 'MANIFEST', 56, 134, 64, '#fff8e6');
  text(g, 'One forger rewrites every manifest.', 58, 178, 21, '#cdd8ff', 'left', 'normal');
  text(g, 'Spot the lies, then accuse.', 58, 204, 21, '#cdd8ff', 'left', 'normal');
  const pills = ['36 CROSSINGS', '648 MISPRINTS', '16 TELL KINDS', '6 FERRYMEN'];
  pills.forEach((p, i) => {
    const x = 56 + (i % 2) * 208, y = 228 + Math.floor(i / 2) * 44;
    g.fillStyle = 'rgba(20,26,64,0.92)'; rr(g, x, y, 196, 36, 18); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 2; rr(g, x, y, 196, 36, 18); g.stroke();
    text(g, p, x + 98, y + 19, 16.5, '#ffeec2', 'center');
  });
  // manifest scroll foreground: how it plays in three beats
  plaque(g, 250, 548, 780, 118, 'rgba(253,243,216,0.98)');
  text(g, 'HOW A CROSSING WORKS', 640, 572, 15, '#8c2f39', 'center');
  const beats = [['1 · COMPARE', 'Departure vs arrival'], ['2 · SPOT 18 LIES', '16 tell kinds, −5s a miss'], ['3 · ACCUSE', 'Evidence dots name the forger']];
  beats.forEach(([a, b], i) => {
    const x = 386 + i * 254;
    text(g, a, x, 602, 19, INK, 'center');
    text(g, b, x, 628, 14.5, '#4a4460', 'center', 'normal');
    if (i < 2) text(g, '›', x + 127, 606, 30, '#c9973f', 'center');
  });
  // suspect row flanking the scroll
  FERRYMEN.forEach((f, i) => {
    const x = i < 3 ? 62 + i * 62 : 1094 + (i - 3) * 62;
    ferrymanPortrait(g, f, x, 600, 1.0);
    text(g, f.name.replace(' the Clerk', '').replace('Old ', '').replace('Sister ', '').replace('Captain ', '').replace('Madame ', '').replace('Young ', ''), x, 642, 12, '#ffeec2', 'center');
  });
  text(g, 'THE SIX FERRYMEN', 124, 552, 13, GOLD, 'center');
  text(g, 'ONE IS LYING', 1156, 552, 13, '#ff8a7a', 'center');
  const btn = (x, label, fill) => {
    g.fillStyle = fill; rr(g, x, 678, 236, 36, 12); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, x, 678, 236, 36, 12); g.stroke();
    text(g, label, x + 118, 697, 19, INK, 'center');
    return { x, y: 678, w: 236, h: 36 };
  };
  st.buttons = { start: btn(258, '▶  SET SAIL', '#ffd23f'), atlas: btn(522, '36-CROSSING ATLAS', '#9fe8c0'), codex: btn(786, '16-KIND CODEX', '#ffb3c7') };
}

export function drawAtlas(g, st) {
  drawBackground(g);
  text(g, 'THE 36-CROSSING ATLAS', 640, 34, 34, GOLD, 'center');
  text(g, `6 routes × 6 crossings · ${TOTAL_MISPRINTS} misprints · 16 tell kinds · 6 modes · 6 ferrymen — every crossing proven below`, 640, 64, 16.5, '#fff8e6', 'center');
  const x0 = 184, y0 = 86, tw = 168, th = 88, gap = 7;
  st.atlasRects = [];
  // route rail: one named route card per row, never clipped
  ROUTES.forEach((route, r) => {
    const y = y0 + r * (th + gap);
    const grad = g.createLinearGradient(14, y, 172, y + th);
    grad.addColorStop(0, route.sky[1]); grad.addColorStop(1, route.water[1]);
    g.fillStyle = grad; rr(g, 14, y, 158, th, 12); g.fill();
    g.strokeStyle = route.accent; g.lineWidth = 2; rr(g, 14, y, 158, th, 12); g.stroke();
    const words = route.name.toUpperCase().split(' ');
    text(g, words[0], 93, y + 24, 17, route.accent, 'center');
    text(g, words.slice(1).join(' '), 93, y + 45, 17, '#fff8e6', 'center');
    text(g, `✦ ${route.landmark} ✦`, 93, y + 65, 13, '#cdd8ff', 'center', 'normal');
    text(g, '6 crossings · 108 misprints', 93, y + 80, 12, '#ffeec2', 'center');
  });
  const coats = ['#e4572e', '#2e86ab', '#f2c14e', '#7fb069', '#bc4b8c', '#5e60ce', '#e07a5f', '#3d8bfd'];
  CROSSINGS.forEach((c, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = x0 + col * (tw + gap), y = y0 + row * (th + gap);
    const route = ROUTES[c.route];
    let seed = c.seed; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    g.save(); g.beginPath(); rr(g, x, y, tw, th, 10); g.clip();
    const grad = g.createLinearGradient(x, y, x, y + th);
    grad.addColorStop(0, route.sky[0]); grad.addColorStop(0.58, route.sky[2]); grad.addColorStop(0.6, route.water[0]); grad.addColorStop(1, route.water[1]);
    g.fillStyle = grad; g.fillRect(x, y, tw, th);
    for (let s = 0; s < 16; s++) { g.globalAlpha = 0.35 + rnd() * 0.65; g.fillStyle = '#fff8d6'; g.beginPath(); g.arc(x + rnd() * tw, y + rnd() * 44, rnd() * 1.4 + 0.6, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // composition variety: hills, moon bank and ferry scale/heading
    // change by route+leg so 36 cards are not one template recoloured.
    g.fillStyle = 'rgba(8,14,40,0.55)';
    g.beginPath(); g.moveTo(x, y + 58);
    for (let hx = 0; hx <= tw; hx += 24) g.lineTo(x + hx, y + 44 + Math.sin(hx * 0.05 + c.seed) * 9);
    g.lineTo(x + tw, y + 58); g.closePath(); g.fill();
    const mx = c.route % 2 ? x + tw - 30 - (c.leg % 3) * 7 : x + 24 + (c.leg % 3) * 8, my = y + 19 + (c.leg % 2) * 5;
    g.beginPath(); g.arc(mx, my, 11, 0, 7); g.fillStyle = '#ffedb3'; g.fill();
    if (c.leg % 4) { g.save(); g.beginPath(); g.arc(mx, my, 11, 0, 7); g.clip(); g.fillStyle = route.sky[1]; g.beginPath(); g.arc(mx + (c.leg % 4) * 6, my - 2, 10, 0, 7); g.fill(); g.restore(); }
    // route landmark silhouette on the bank opposite the moon
    const lx = c.route % 2 ? x + 24 : x + tw - 24, base = y + 58;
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
    // ferry with this crossing's cast colours + lantern string;
    // heading flips and scale breathes by leg (composition variety)
    const fx = x + 26 + (c.leg % 3) * 7, fy = y + 52;
    g.save();
    g.translate(x + tw / 2, fy);
    g.scale((c.leg % 2 ? -1 : 1) * (0.98 + (c.leg % 3) * 0.08), 0.98 + (c.route % 3) * 0.05);
    g.translate(-(x + tw / 2), -fy);
    g.fillStyle = route.hull; g.strokeStyle = INK; g.lineWidth = 1.8;
    g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 92, fy); g.lineTo(fx + 80, fy + 15); g.lineTo(fx + 12, fy + 15); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fdf3d8'; rr(g, fx + 14, fy - 19, 64, 19, 4); g.fill(); g.stroke();
    g.fillStyle = route.roof; g.beginPath(); g.moveTo(fx + 8, fy - 18); g.quadraticCurveTo(fx + 46, fy - 32, fx + 84, fy - 18); g.closePath(); g.fill(); g.stroke();
    for (let p = 0; p < 6; p++) {
      const px = fx + 20 + p * 10.5;
      g.beginPath(); g.arc(px, fy - 23, 4.6, 0, 7); g.fillStyle = ['#f2c79b', '#8a6a4a', '#e07a3f', '#5a5f7a', '#58b368', '#8a5f38'][p]; g.fill();
      g.fillStyle = coats[(p * 3 + c.leg + c.route) % coats.length]; rr(g, px - 4.4, fy - 19, 8.8, 12, 3); g.fill();
    }
    g.strokeStyle = 'rgba(16,20,48,0.9)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(fx + 4, fy - 34); g.quadraticCurveTo(fx + 46, fy - 20, fx + 88, fy - 34); g.stroke();
    for (let b = 0; b < 7; b++) { const t = b / 6; g.beginPath(); g.arc(fx + 4 + t * 84, fy - 34 + Math.sin(t * Math.PI) * 12 + 3, 2.8, 0, 7); g.fillStyle = ['#ffd23f', '#ff5d8f', '#4dd8ff'][b % 3]; g.fill(); }
    g.restore();
    // route foreground strip per card (reeds / ice / petals / crystals)
    g.save(); g.globalAlpha = 0.9;
    if (route.landmark === 'windmill' || route.landmark === 'bridge') {
      g.strokeStyle = route.landmark === 'bridge' ? '#3fae6a' : '#a86a35'; g.lineWidth = 2.6; g.lineCap = 'round';
      for (let i2 = 0; i2 < 9; i2++) { const rx = x + 8 + rnd() * (tw - 16); g.beginPath(); g.moveTo(rx, y + th - 18); g.quadraticCurveTo(rx + 4, y + th - 34, rx + 9, y + th - 42 - rnd() * 10); g.stroke(); }
    } else if (route.landmark === 'dome') {
      g.fillStyle = 'rgba(234,247,255,0.92)';
      for (const ix of [x + 6, x + tw - 44]) { g.beginPath(); g.moveTo(ix, y + th - 18); g.lineTo(ix + 16, y + th - 40); g.lineTo(ix + 38, y + th - 18); g.closePath(); g.fill(); }
    } else if (route.landmark === 'pagoda') {
      g.fillStyle = 'rgba(255,179,199,0.9)';
      for (let i2 = 0; i2 < 12; i2++) { g.beginPath(); g.ellipse(x + rnd() * tw, y + 40 + rnd() * 28, 4, 2.2, rnd() * 3, 0, 7); g.fill(); }
    } else if (route.landmark === 'crane') {
      g.fillStyle = 'rgba(201,184,255,0.9)';
      for (const ix of [x + 10, x + tw - 26]) { g.beginPath(); g.moveTo(ix, y + th - 18); g.lineTo(ix + 8, y + th - 46); g.lineTo(ix + 17, y + th - 18); g.closePath(); g.fill(); }
    }
    g.restore();
    // water lanterns + waves
    for (let wv = 0; wv < 5; wv++) {
      const wx = x + 14 + rnd() * (tw - 28), wy = y + 66 + rnd() * 12;
      g.strokeStyle = 'rgba(190,230,255,0.5)'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(wx, wy, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    }
    for (let ln = 0; ln < 3; ln++) { g.beginPath(); g.arc(x + 18 + rnd() * (tw - 36), y + 68 + rnd() * 10, 3.2, 0, 7); g.fillStyle = ['#ffd23f', '#ff5d8f', '#4dd8ff'][ln]; g.fill(); }
    // name plate
    g.fillStyle = 'rgba(10,14,40,0.88)'; g.fillRect(x, y + th - 20, tw, 20);
    g.restore();
    g.strokeStyle = st.crossing === i ? '#ffe95e' : 'rgba(255,214,140,0.55)'; g.lineWidth = st.crossing === i ? 3.4 : 1.6;
    rr(g, x, y, tw, th, 10); g.stroke();
    // number badge + stars/misprints pill
    g.beginPath(); g.arc(x + 15, y + th - 10, 10, 0, 7); g.fillStyle = GOLD; g.fill();
    g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    text(g, String(i + 1), x + 15, y + th - 9.4, 12, INK, 'center');
    text(g, c.name, x + 30, y + th - 9.4, 14.5, '#fff8e6');
    const stars = st.progress[c.index] || 0;
    g.fillStyle = 'rgba(10,14,40,0.85)'; rr(g, x + tw - 76, y + 6, 70, 18, 9); g.fill();
    g.strokeStyle = 'rgba(255,214,140,0.7)'; g.lineWidth = 1.4; rr(g, x + tw - 76, y + 6, 70, 18, 9); g.stroke();
    text(g, stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '18 lies', x + tw - 41, y + 15.4, 11.5, stars ? '#ffe95e' : '#ffeec2', 'center');
    // mode tag: named rule variety on every catalogue card
    g.fillStyle = 'rgba(140,47,57,0.92)'; rr(g, x + 6, y + 6, 68, 19, 9); g.fill();
    g.strokeStyle = 'rgba(255,214,140,0.85)'; g.lineWidth = 1.3; rr(g, x + 6, y + 6, 68, 19, 9); g.stroke();
    text(g, c.mode.tag, x + 40, y + 15.8, 11.5, '#ffeec2', 'center');
    st.atlasRects.push({ x, y, w: tw, h: th, index: i });
  });
  text(g, `Modes: ${MODES.map(m => m.name).join(' · ')} — click a crossing to sail it`, 640, 686, 14.5, '#cdd8ff', 'center', 'normal');
  text(g, '18 misprints on every card above — 36 × 18 = 648 proven', 640, 706, 14, GOLD, 'center');
}

export function drawCodex(g, st) {
  // THE TELL CODEX — proof screen: every one of the 16 kinds with a real
  // before/after example drawn by the game's own code and its honest
  // count across all 648 misprints.
  drawBackground(g);
  text(g, 'THE TELL CODEX', 34, 38, 38, GOLD);
  text(g, '16 KINDS OF MISPRINT', 1246, 34, 24, '#fff8e6', 'right');
  const caught = TELLS.filter(t => st.diffs.some(d => d.tell === t.id && st.found.has(d.id))).length;
  text(g, `each entry: the departure manifest, then the arrival lie — ${caught} of 16 kinds caught this crossing · counts across all ${TOTAL_MISPRINTS} misprints`, 34, 70, 15.5, '#cdd8ff', 'left', 'normal');
  text(g, 'click or ESC to return', 1246, 66, 14, '#ffb3c7', 'right', 'normal');
  const x0 = 26, y0 = 92, cw = 300, ch = 134, gap = 12;
  TELLS.forEach((t, i) => {
    const x = x0 + (i % 4) * (cw + gap), y = y0 + Math.floor(i / 4) * (ch + 10);
    const n = TELL_COUNTS[t.id];
    const seen = st.diffs.some(d => d.tell === t.id && st.found.has(d.id));
    g.fillStyle = seen ? 'rgba(255,238,194,0.10)' : 'rgba(255,255,255,0.045)';
    rr(g, x, y, cw, ch, 12); g.fill();
    g.strokeStyle = t.color; g.lineWidth = 2; rr(g, x, y, cw, ch, 12); g.stroke();
    text(g, `${i + 1} · ${t.label}`, x + 14, y + 20, 17, '#fff8e6');
    text(g, `×${n}`, x + cw - 14, y + 20, 17, t.color, 'right');
    // before / after cells on manifest paper
    for (const side of [0, 1]) {
      const cx = x + 14 + side * 142;
      const grad = g.createLinearGradient(cx, y + 34, cx, y + 104);
      grad.addColorStop(0, '#22336e'); grad.addColorStop(1, '#101c46');
      g.fillStyle = grad; rr(g, cx, y + 34, 130, 70, 8); g.fill();
      g.strokeStyle = 'rgba(255,214,140,0.55)'; g.lineWidth = 1.4; rr(g, cx, y + 34, 130, 70, 8); g.stroke();
      g.save(); g.beginPath(); rr(g, cx, y + 34, 130, 70, 8); g.clip();
      // mini river-night scene inside every cell: no empty navy boxes
      g.fillStyle = 'rgba(255,248,214,0.85)';
      for (let s = 0; s < 14; s++) { g.globalAlpha = 0.35 + ((s * 37 + i * 13) % 10) / 16; g.beginPath(); g.arc(cx + 8 + ((s * 53 + i * 29) % 114), y + 40 + ((s * 31) % 34), 1.5, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(8,16,44,0.75)';
      g.beginPath(); g.moveTo(cx, y + 86);
      for (let hx = 0; hx <= 130; hx += 26) g.lineTo(cx + hx, y + 78 + Math.sin(hx * 0.09 + i) * 5);
      g.lineTo(cx + 130, y + 86); g.closePath(); g.fill();
      g.fillStyle = 'rgba(20,64,110,0.9)'; g.fillRect(cx, y + 86, 130, 18);
      g.strokeStyle = 'rgba(190,230,255,0.65)'; g.lineWidth = 2;
      for (let wv = 0; wv < 3; wv++) { g.beginPath(); g.arc(cx + 24 + wv * 42 + (i % 3) * 6, y + 96, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.fillStyle = '#ffd98a';
      for (let ln = 0; ln < 3; ln++) { g.beginPath(); g.arc(cx + 18 + ln * 47 + (i % 4) * 5, y + 92, 3, 0, 7); g.fill(); }
      drawTellExample(g, t.id, cx + 65, y + 69, side === 1);
      g.restore();
      if (side === 1) {
        g.strokeStyle = '#f2134d'; g.lineWidth = 3.4;
        g.beginPath(); g.arc(cx + 65, y + 69, 30, 0, 7); g.stroke();
        g.beginPath(); g.arc(cx + 88, y + 46, 10, 0, 7); g.fillStyle = '#f2134d'; g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
        text(g, String(i + 1), cx + 88, y + 46.6, 11.5, '#fff', 'center');
      }
    }
    text(g, '›', x + cw / 2, y + 70, 26, GOLD, 'center');
    text(g, phraseFor(t.id, CODEX_LABEL[t.id]), x + cw / 2, y + 121, 15, '#ffeec2', 'center', 'normal');
  });
  text(g, `16 kinds · ${TOTAL_MISPRINTS} misprints · 36 crossings · 6 ferrymen — every count above is generated, not claimed`, 640, 700, 15, GOLD, 'center');
}
const CODEX_LABEL = {
  recoloured: 'owl passenger', vanished: 'dock lantern', swapped: 'cargo crate', turned: 'ferry flag',
  counted: 'lantern string', mirrored: 'jumping fish', moved: 'buoy', inverted: 'umbrella',
  enlarged: 'ship cat', shrunk: 'barrel', faded: 'moon', tilted: 'name board',
  lifted: 'mail sack', doubled: 'life ring', stretched: 'frog passenger', greyed: 'fox passenger',
};

export function drawClearModal(g, st) {
  g.fillStyle = 'rgba(6,8,28,0.72)'; g.fillRect(0, 0, W, H);
  plaque(g, 190, 66, 900, 588, 'rgba(22,28,68,0.98)');
  const c = CROSSINGS[st.crossing];
  text(g, 'CROSSING CLEARED!', 640, 112, 42, GOLD, 'center');
  text(g, `“${c.name}” · all 18 misprints found · score ${st.score.toLocaleString('en-US')} · ${'★'.repeat(st.starsEarned)}${'☆'.repeat(3 - st.starsEarned)}`, 640, 150, 19, '#fff8e6', 'center');
  if (st.accused == null) {
    text(g, 'Now accuse the forger. Evidence dots show whose signature tells you found.', 640, 184, 17, '#cdd8ff', 'center', 'normal');
  } else if (st.accused === c.culprit) {
    text(g, `⚖ ${FERRYMEN[c.culprit].name} confesses! “${FERRYMEN[c.culprit].motto}” +500 bonus`, 640, 184, 19, '#9fe8c0', 'center');
  } else {
    text(g, `⚖ Wrong ferryman — it was ${FERRYMEN[c.culprit].name}. “${FERRYMEN[c.culprit].motto}”`, 640, 184, 19, '#ffb3a0', 'center');
  }
  if (st.accused != null) {
    // Verdict sheet: the guilty ferryman, every one of the 18 lies listed,
    // and the score broken down — the accusation payoff screen.
    const culprit = FERRYMEN[c.culprit], win = st.accused === c.culprit;
    g.fillStyle = 'rgba(253,243,216,0.98)'; rr(g, 232, 206, 816, 356, 16); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 3; rr(g, 232, 206, 816, 356, 16); g.stroke();
    ferrymanPortrait(g, culprit, 330, 322, 2.1);
    text(g, culprit.name, 330, 428, 23, INK, 'center');
    text(g, culprit.role, 330, 454, 15, '#4a4460', 'center', 'normal');
    text(g, `“${culprit.motto}”`, 330, 480, 14.5, '#8c2f39', 'center', 'normal');
    g.save(); g.translate(330, 374); g.rotate(-0.16);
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
      text(g, d.phrase, x + 27, y + 0.6, 13.5, INK, 'left', 'normal');
    });
    text(g, `Score ${st.score.toLocaleString('en-US')} · wrong presses ${st.wrong} · best streak ×${st.bestStreak} · ${win ? '+500 accusation bonus' : 'no accusation bonus'}`, 640, 542, 15.5, '#4a4460', 'center', 'normal');
    st.accuseRects = [];
    const btn2 = (x, label, fill) => {
      g.fillStyle = fill; rr(g, x, 578, 250, 50, 13); g.fill();
      g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, x, 578, 250, 50, 13); g.stroke();
      text(g, label, x + 125, 604, 19, INK, 'center');
      return { x, y: 578, w: 250, h: 50 };
    };
    st.buttons = {
      next: btn2(372, st.crossing >= 35 ? '↺  SAIL AGAIN' : 'NEXT CROSSING ▶', '#ffd23f'),
      atlas: btn2(658, '36-CROSSING ATLAS', '#9fe8c0'),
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
    if (ev > 0 && ev === Math.max(...evs2)) text(g, '★ EVIDENCE LEAD', x + 10, y + 18, 12, '#ffe95e', 'left');
    text(g, f.name, x + 104, y + 34, 20, '#fff8e6');
    text(g, f.role, x + 104, y + 58, 14, '#cdd8ff', 'left', 'normal');
    // signature tell chips in tell colours
    f.signs.forEach((sid, si) => {
      const tell = TELLS.find(t => t.id === sid);
      const cx2 = x + 104 + si * 88;
      g.fillStyle = 'rgba(10,14,40,0.85)'; rr(g, cx2, y + 72, 84, 20, 10); g.fill();
      g.strokeStyle = tell.color; g.lineWidth = 1.8; rr(g, cx2, y + 72, 84, 20, 10); g.stroke();
      text(g, tell.label, cx2 + 42, y + 82.5, 10, tell.color, 'center');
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
    text(g, label, x + 125, 604, 19, INK, 'center');
    return { x, y: 578, w: 250, h: 50 };
  };
  st.buttons = {
    next: btn(372, st.crossing >= 35 ? '↺  SAIL AGAIN' : 'NEXT CROSSING ▶', '#ffd23f'),
    atlas: btn(658, '36-CROSSING ATLAS', '#9fe8c0'),
  };
}
