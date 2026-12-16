// MOONFERRY MANIFEST — HUD, manifest footer, ferryman cards, atlas, modals.
// Every system is visible in-frame: giant counter, taxonomy, suspects, log.
import { CROSSINGS, FERRYMEN, ROUTES, TELLS, TOTAL_MISPRINTS } from './data.js';
import { PW, PH, drawPanel, shade } from './scene.js';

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

export function drawTopHud(g, st) {
  const c = CROSSINGS[st.crossing], route = ROUTES[c.route];
  plaque(g, 14, 8, 1252, 50);
  text(g, 'MOONFERRY MANIFEST', 34, 24, 21, GOLD);
  text(g, `${route.name} · Crossing ${st.crossing + 1} of 36 · “${c.name}” · ${TOTAL_MISPRINTS} misprints · 8 tells · 6 ferrymen`, 34, 45, 13.5, '#cdd8ff', 'left', 'normal');
  // giant counter medallion centre
  const left = st.diffs.length - st.found.size;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 12; g.shadowOffsetY = 4;
  const mg = g.createRadialGradient(640, 30, 6, 640, 34, 52);
  mg.addColorStop(0, '#ffe9a8'); mg.addColorStop(1, '#e8963c');
  g.fillStyle = mg; g.beginPath(); g.arc(640, 34, 40, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); g.arc(640, 34, 40, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(20,26,56,0.5)'; g.lineWidth = 1.6; g.beginPath(); g.arc(640, 34, 33, 0, 7); g.stroke();
  text(g, String(left), 640, 26, 36, INK, 'center');
  text(g, 'LEFT', 640, 51, 12, INK, 'center');
  // right stats
  const mm = Math.floor(Math.max(0, st.timeLeft) / 60), ss = String(Math.floor(Math.max(0, st.timeLeft) % 60)).padStart(2, '0');
  text(g, `⏱ ${mm}:${ss}`, 862, 26, 22, st.timeLeft < 30 ? '#ff8a7a' : PAPER, 'center');
  text(g, 'WRONG −5s', 862, 47, 11, '#ffb3a0', 'center');
  text(g, `SCORE ${st.score.toLocaleString('en-US')}`, 1010, 26, 21, PAPER, 'center');
  text(g, `STREAK ×${st.streak} · HINTS ${st.hints}`, 1010, 47, 12.5, '#cdd8ff', 'center');
  text(g, st.muted ? 'SOUND OFF · M' : 'SOUND ON · M', 1196, 26, 14, '#9fe8c0', 'center');
  text(g, 'LOUPE · L', 1196, 47, 12.5, '#cdd8ff', 'center');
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
    g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke();
    g.strokeStyle = '#f2134d'; g.lineWidth = 4.6; g.beginPath(); g.arc(x, y, 30, 0, 7); g.stroke();
    g.restore();
    g.beginPath(); g.arc(x + 24, y - 24, 13, 0, 7); g.fillStyle = '#f2134d'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.stroke();
    text(g, String(i + 1), x + 24, y - 23, 15, '#fff', 'center');
    // tell label tag
    const tell = TELLS.find(t => t.id === d.tell);
    g.font = 'bold 10.5px Georgia, serif';
    const w = g.measureText(tell.label).width + 14;
    const ty = y > 470 ? y - 52 : y + 33;
    g.fillStyle = 'rgba(20,26,56,0.92)'; rr(g, x - w / 2, ty, w, 17, 8); g.fill();
    g.strokeStyle = tell.color; g.lineWidth = 1.6; rr(g, x - w / 2, ty, w, 17, 8); g.stroke();
    text(g, tell.label, x, ty + 9, 10.5, tell.color, 'center');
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
  // bust portrait: coat, head, hat, scarf
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = f.coat; g.strokeStyle = INK; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(-24, 34); g.quadraticCurveTo(-22, 2, -9, -4); g.lineTo(9, -4); g.quadraticCurveTo(22, 2, 24, 34); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = shade(f.coat, 46); g.beginPath(); g.moveTo(-9, -4); g.lineTo(0, 14); g.lineTo(9, -4); g.closePath(); g.fill();
  g.beginPath(); g.arc(0, -20, 15, 0, 7); g.fillStyle = f.skin; g.fill(); g.stroke();
  g.fillStyle = '#1c1c2e';
  g.beginPath(); g.arc(-5.4, -21, 2.1, 0, 7); g.fill(); g.beginPath(); g.arc(5.4, -21, 2.1, 0, 7); g.fill();
  g.strokeStyle = '#7a4a35'; g.lineWidth = 2; g.beginPath(); g.arc(0, -14, 5.4, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  g.fillStyle = 'rgba(255,140,140,0.55)';
  g.beginPath(); g.arc(-9.6, -15, 3.1, 0, 7); g.fill(); g.beginPath(); g.arc(9.6, -15, 3.1, 0, 7); g.fill();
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
  // manifest log (teaching)
  text(g, 'MANIFEST LOG', 34, 610, 13, GOLD);
  const foundList = st.diffs.filter(d => st.found.has(d.id));
  const last = foundList.slice(-2).map((d, i) => `${foundList.length - 1 + i > 0 ? '' : ''}${d.phrase}`).join(' · ');
  const log = foundList.length
    ? `Found: ${last} — ${st.diffs.length - foundList.length} still hiding.`
    : 'Two manifests, one ferry. Spot 18 misprints before the bell.';
  text(g, log.length > 74 ? log.slice(0, 74) + '…' : log, 34, 632, 16.5, '#fff8e6', 'left', 'bold', 'Georgia, serif');
  // taxonomy chips
  TELLS.forEach((t, i) => {
    const cx = 34 + (i % 4) * 152, cy = 650 + Math.floor(i / 4) * 30;
    const n = st.diffs.filter(d => d.tell === t.id && st.found.has(d.id)).length;
    const total = st.diffs.filter(d => d.tell === t.id).length;
    g.fillStyle = n ? 'rgba(255,238,194,0.16)' : 'rgba(255,255,255,0.05)';
    rr(g, cx, cy, 144, 25, 8); g.fill();
    g.strokeStyle = t.color; g.lineWidth = 1.8; rr(g, cx, cy, 144, 25, 8); g.stroke();
    g.beginPath(); g.arc(cx + 14, cy + 12.5, 5.4, 0, 7); g.fillStyle = t.color; g.fill();
    text(g, `${t.label} ${n}/${total}`, cx + 26, cy + 13, 12.5, '#fff8e6');
  });
  // ferrymen suspect cards
  text(g, 'WHO FORGED THE MANIFEST?', 664, 610, 13, GOLD);
  FERRYMEN.forEach((f, i) => {
    const cx = 664 + i * 100, cy = 622, ev = evidenceFor(st, i);
    const hot = ev >= 4;
    g.fillStyle = hot ? 'rgba(255,93,143,0.20)' : 'rgba(255,255,255,0.05)';
    rr(g, cx, cy, 94, 82, 10); g.fill();
    g.strokeStyle = hot ? '#ff5d8f' : 'rgba(255,214,140,0.45)'; g.lineWidth = hot ? 2.6 : 1.6;
    rr(g, cx, cy, 94, 82, 10); g.stroke();
    ferrymanPortrait(g, f, cx + 47, cy + 36, 0.72);
    text(g, f.name.replace(' the Clerk', ''), cx + 47, cy + 66, 11.5, '#fff8e6', 'center');
    for (let d = 0; d < 6; d++) {
      g.beginPath(); g.arc(cx + 24 + d * 9.4, cy + 77, 3.4, 0, 7);
      g.fillStyle = d < ev ? '#ff5d8f' : 'rgba(255,255,255,0.22)'; g.fill();
    }
  });
}

export function drawPops(g, st) {
  for (const p of st.pops) {
    g.save(); g.globalAlpha = Math.max(0, 1 - p.age / 1.5);
    text(g, p.text, p.x, p.y - p.age * 44, p.size || 24, p.color, 'center');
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
  drawBackground(g);
  g.save();
  g.beginPath(); rr(g, 90, 56, 1100, 470, 22); g.clip();
  g.translate(90, 56); g.scale(1100 / PW, 470 / PH);
  drawPanel(g, scene, 'left', st.t);
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 3.4; rr(g, 90, 56, 1100, 470, 22); g.stroke();
  plaque(g, 240, 468, 800, 196, 'rgba(20,26,64,0.96)');
  text(g, 'MOONFERRY MANIFEST', 640, 512, 47, GOLD, 'center');
  text(g, '36 crossings · 648 misprints · 8 tell kinds · 6 ferrymen', 640, 552, 21, '#fff8e6', 'center');
  text(g, 'One forger rewrites every manifest. Spot the lies, then accuse.', 640, 584, 17, '#cdd8ff', 'center', 'normal');
  // buttons
  const btn = (x, label, fill) => {
    g.fillStyle = fill; rr(g, x, 606, 230, 46, 13); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.6; rr(g, x, 606, 230, 46, 13); g.stroke();
    text(g, label, x + 115, 630, 20, INK, 'center');
    return { x, y: 606, w: 230, h: 46 };
  };
  st.buttons = { start: btn(384, '▶  SET SAIL', '#ffd23f'), atlas: btn(666, '36-CROSSING ATLAS', '#9fe8c0') };
}

export function drawAtlas(g, st) {
  drawBackground(g);
  text(g, 'THE 36-CROSSING ATLAS', 640, 40, 36, GOLD, 'center');
  text(g, `36 crossings · ${TOTAL_MISPRINTS} misprints · 8 tell kinds · 6 ferrymen — every crossing proven below`, 640, 72, 17, '#fff8e6', 'center');
  const x0 = 158, y0 = 94, tw = 178, th = 92, gap = 8;
  st.atlasRects = [];
  CROSSINGS.forEach((c, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = x0 + col * (tw + gap), y = y0 + row * (th + gap);
    const route = ROUTES[c.route];
    if (col === 0) {
      text(g, route.name.toUpperCase(), 146, y + th / 2 - 10, 14.5, route.accent, 'right');
      text(g, `6 crossings`, 146, y + th / 2 + 12, 12, '#cdd8ff', 'right', 'normal');
    }
    const grad = g.createLinearGradient(x, y, x, y + th);
    grad.addColorStop(0, route.sky[1]); grad.addColorStop(0.62, route.sky[2]); grad.addColorStop(0.63, route.water[0]); grad.addColorStop(1, route.water[1]);
    g.fillStyle = grad; rr(g, x, y, tw, th, 10); g.fill();
    g.strokeStyle = st.crossing === i ? '#ffe95e' : 'rgba(255,214,140,0.55)'; g.lineWidth = st.crossing === i ? 3.4 : 1.6;
    rr(g, x, y, tw, th, 10); g.stroke();
    // mini ferry
    g.beginPath(); g.arc(x + 26, y + 22, 10, 0, 7); g.fillStyle = '#ffedb3'; g.fill();
    g.fillStyle = route.hull;
    g.beginPath(); g.moveTo(x + 34, y + 56); g.lineTo(x + tw - 34, y + 56); g.lineTo(x + tw - 48, y + 70); g.lineTo(x + 48, y + 70); g.closePath(); g.fill();
    g.fillStyle = '#fdf3d8'; rr(g, x + 58, y + 34, tw - 116, 22, 5); g.fill();
    g.fillStyle = route.roof; g.beginPath(); g.moveTo(x + 52, y + 36); g.quadraticCurveTo(x + tw / 2, y + 20, x + tw - 52, y + 36); g.closePath(); g.fill();
    for (let b = 0; b < 7; b++) { g.beginPath(); g.arc(x + 44 + b * ((tw - 88) / 6), y + 30 + Math.sin(b / 6 * Math.PI) * 7, 3.2, 0, 7); g.fillStyle = ['#ffd23f', '#ff5d8f', '#4dd8ff'][b % 3]; g.fill(); }
    text(g, `${i + 1}. ${c.name}`, x + tw / 2, y + th - 17, 13.5, '#fff8e6', 'center');
    const stars = st.progress[c.index] || 0;
    text(g, stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '18 misprints', x + tw / 2, y + 14, 12, stars ? '#ffe95e' : 'rgba(255,248,230,0.85)', 'center');
    st.atlasRects.push({ x, y, w: tw, h: th, index: i });
  });
  text(g, 'Click a crossing to sail it · ESC for title', 640, 706, 15, '#cdd8ff', 'center', 'normal');
}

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
    ferrymanPortrait(g, f, x + 56, y + 66, 1.25);
    text(g, f.name, x + 104, y + 34, 20, '#fff8e6');
    text(g, f.role, x + 104, y + 58, 14, '#cdd8ff', 'left', 'normal');
    text(g, `signs: ${f.signs.join(' + ')}`, x + 104, y + 82, 13.5, GOLD);
    for (let d = 0; d < 8; d++) {
      g.beginPath(); g.arc(x + 108 + d * 17, y + 108, 6, 0, 7);
      g.fillStyle = d < ev ? '#ff5d8f' : 'rgba(255,255,255,0.2)'; g.fill();
    }
    text(g, `evidence ${ev}`, x + 104, y + 132, 13, '#ffb3c7');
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
