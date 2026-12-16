// MOONFERRY MANIFEST — game state, input, loupe, scoring, screens.
// 72 crossings x 18 misprints = 1296, 20 tell kinds, 6 modes, 6 ferrymen.
import { CROSSINGS, FERRYMEN } from './data.js';
import { PW, PH, buildCrossing, drawPanel } from './scene.js';
import { W, H, PANEL_L, PANEL_R, PANEL_SCALE, PANEL_Y, PANEL_W, PANEL_H, TELL_COUNTS, drawBackground, drawTopHud, drawPanelFrame, drawPanelRibbon, drawMarkers, drawFooter, drawPops, drawTitle, drawAtlas, drawCodex, drawClearModal, drawTimeUpModal, drawMagnifierIcon } from './hud.js';
import { FerryAudio } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const audio = new FerryAudio();
const params = new URLSearchParams(location.search);

const st = {
  screen: 'title', crossing: 0, scene: null, diffs: [], found: new Set(),
  score: 0, streak: 0, bestStreak: 0, hints: 3, hintId: null, hintT: 0,
  timeLeft: 240, wrong: 0, pops: [], flash: null, t: 0, shake: 0,
  mouse: { x: 640, y: 360 }, loupe: false, accused: null, starsEarned: 0,
  progress: (() => { try { return JSON.parse(localStorage.getItem('moonferry-progress') || '{}'); } catch { return {}; } })(),
  buttons: {}, hudButtons: {}, atlasRects: [], accuseRects: [], muted: false, startedAt: 0,
  returnTo: 'title', particles: [], lastTickSec: -1, touchDown: null,
  deadlineAt: 0, pausedAt: 0, keyboardAim: false,
};

function loadCrossing(i, keepScore = false) {
  st.crossing = Math.max(0, Math.min(71, i));
  st.scene = buildCrossing(CROSSINGS[st.crossing]);
  st.scene.seed = CROSSINGS[st.crossing].seed;
  st.diffs = st.scene.diffs;
  st.found = new Set();
  const mode = CROSSINGS[st.crossing].mode;
  st.streak = 0; st.hints = mode.hints; st.hintId = null; st.hintT = 0;
  st.timeLeft = mode.time; st.wrong = 0; st.pops = []; st.flash = null;
  st.accused = null; st.starsEarned = 0; st.loupe = mode.id === 'keen';
  st.lastTickSec = -1; st.pausedAt = 0;
  if (!keepScore) st.score = 0;
  st.screen = 'play';
  st.startedAt = performance.now();
  st.deadlineAt = st.startedAt + mode.time * 1000;
}

// Wall-clock deadline, not accumulated frame dt: a slow frame, a busy
// tab, or a penalty that lands exactly on zero can never leave the HUD
// sitting at 0:00 while play continues.
function expireTimer() {
  if (st.screen !== 'play' || st.found.size >= st.diffs.length) return false;
  st.timeLeft = 0;
  st.screen = 'timeup'; st.shake = 0.5; st.touchDown = null;
  audio.bell();
  pop(640, 150, 'THE BELL RINGS!', '#ff8a7a', 34);
  return true;
}
function syncTimer(now = performance.now()) {
  if (st.screen !== 'play' || params.has('shot')) return false;
  st.timeLeft = Math.max(0, (st.deadlineAt - now) / 1000);
  const sec = Math.ceil(st.timeLeft);
  if (sec <= 10 && sec > 0 && sec !== st.lastTickSec) { st.lastTickSec = sec; audio.tickWarn(); }
  return st.timeLeft <= 0 ? expireTimer() : false;
}
function pauseTimer() {
  if (st.screen === 'play' && !st.pausedAt) st.pausedAt = performance.now();
}
function resumeTimer() {
  if (st.pausedAt) {
    st.deadlineAt += performance.now() - st.pausedAt;
    st.pausedAt = 0;
    syncTimer();
  }
}

function pop(x, y, text, color = '#ffe95e', size = 25) {
  st.pops.push({ x, y, text, color, size, age: 0 });
}

// Touch feedback: star burst where a lie is found, confetti on clear/accuse.
function burst(x, y, n = 16, spread = 150) {
  const colors = ['#ffe95e', '#ff5d8f', '#4dd8ff', '#8dff6a', '#ffb84d', '#fff8e6'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * spread;
    st.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, age: 0, life: 0.7 + Math.random() * 0.5, r: 2.4 + Math.random() * 3.4, color: colors[i % colors.length] });
  }
  if (st.particles.length > 420) st.particles.splice(0, st.particles.length - 420);
}
function drawParticles() {
  for (const p of st.particles) {
    g.save(); g.globalAlpha = Math.max(0, 1 - p.age / p.life);
    g.fillStyle = p.color; g.strokeStyle = 'rgba(20,26,56,0.7)'; g.lineWidth = 1;
    g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.stroke();
    g.restore();
  }
}

function findDiff(d, px) {
  if (st.found.has(d.id)) return;
  st.found.add(d.id);
  st.streak++; st.bestStreak = Math.max(st.bestStreak, st.streak);
  const gain = 150 + Math.min(st.streak - 1, 10) * 25;
  st.score += gain;
  audio.found(st.streak);
  burst(px + d.x * PANEL_SCALE, PANEL_Y + d.y * PANEL_SCALE, 14 + Math.min(st.streak, 8) * 2);
  pop(px + d.x * PANEL_SCALE, PANEL_Y + d.y * PANEL_SCALE - 44, `+${gain}`, '#ffe95e', 27);
  pop(px + d.x * PANEL_SCALE, PANEL_Y + d.y * PANEL_SCALE + 62, d.phrase, '#9fe8c0', 16);
  if (st.found.size >= st.diffs.length) {
    st.starsEarned = st.wrong === 0 && st.timeLeft > 90 ? 3 : st.wrong <= 3 ? 2 : 1;
    st.score += Math.floor(st.timeLeft) * 2;
    st.progress[st.crossing] = Math.max(st.progress[st.crossing] || 0, st.starsEarned);
    try { localStorage.setItem('moonferry-progress', JSON.stringify(st.progress)); } catch { /* private mode */ }
    st.screen = 'clear';
    audio.clear();
    for (const cx of [340, 640, 940]) burst(cx, 190, 42, 230);
  }
}

function wrongClick(x, y) {
  const penalty = CROSSINGS[st.crossing].mode.penalty;
  st.wrong++; st.streak = 0;
  st.deadlineAt -= penalty * 1000;
  st.timeLeft = Math.max(0, (st.deadlineAt - performance.now()) / 1000);
  st.flash = { x, y, age: 0 }; st.shake = 0.45;
  audio.wrong();
  pop(x, y - 34, `−${penalty}s`, '#ff8a7a', 26);
  if (st.timeLeft <= 0) expireTimer();
}

function panelAt(x, y) {
  if (y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
    if (x >= PANEL_L.x && x <= PANEL_L.x + PANEL_W) return { side: 'left', px: PANEL_L.x, lx: (x - PANEL_L.x) / PANEL_SCALE, ly: (y - PANEL_Y) / PANEL_SCALE };
    if (x >= PANEL_R.x && x <= PANEL_R.x + PANEL_W) return { side: 'right', px: PANEL_R.x, lx: (x - PANEL_R.x) / PANEL_SCALE, ly: (y - PANEL_Y) / PANEL_SCALE };
  }
  return null;
}

function useHint() {
  if (st.screen !== 'play') return;
  if (st.hints <= 0) { audio.denied(); pop(1019, 78, 'NO HINTS LEFT', '#ff8a7a', 17); return; }
  const remaining = st.diffs.filter(d => !st.found.has(d.id));
  if (!remaining.length) return;
  st.hints--;
  st.hintId = remaining[Math.floor(Math.random() * remaining.length)].id;
  st.hintT = 3.2;
  audio.hint();
}

function accuse(i) {
  if (st.screen !== 'clear' || st.accused != null) return;
  st.accused = i;
  const win = i === CROSSINGS[st.crossing].culprit;
  if (win) { st.score += 500; pop(640, 200, '+500', '#9fe8c0', 34); for (const cx of [340, 640, 940]) burst(cx, 230, 36, 220); }
  else { st.shake = 0.5; pop(640, 200, 'WRONG FERRYMAN', '#ff8a7a', 26); }
  audio.accuse(win);
}

const inRect = (x, y, r) => r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function openCodex() {
  if (st.screen === 'play') { if (syncTimer()) return; pauseTimer(); st.returnTo = 'play'; }
  else st.returnTo = 'title';
  st.screen = 'codex';
}
function closeCodex() {
  st.screen = st.returnTo;
  if (st.screen === 'play') resumeTimer();
}

function onClick(x, y) {
  audio.ensure();
  if (st.screen === 'play' && syncTimer()) return;
  if (!(st.screen === 'play' && panelAt(x, y))) audio.click();
  // BACK exists only on atlas/codex menu screens, exactly on its rect.
  if ((st.screen === 'atlas' || st.screen === 'codex') && inRect(x, y, st.buttons.back)) {
    if (st.screen === 'codex') closeCodex();
    else st.screen = st.returnTo;
    return;
  }
  if (st.screen === 'title') {
    if (inRect(x, y, st.buttons.start)) loadCrossing(st.crossing);
    else if (inRect(x, y, st.buttons.atlas)) { st.returnTo = 'title'; st.screen = 'atlas'; }
    else if (inRect(x, y, st.buttons.codex)) openCodex();
    return;
  }
  if (st.screen === 'codex') { closeCodex(); return; }
  if (st.screen === 'atlas') {
    if (inRect(x, y, st.buttons.back)) { st.screen = st.returnTo; return; }
    const hit = st.atlasRects.find(r => inRect(x, y, r));
    if (hit) loadCrossing(hit.index);
    return;
  }
  if (st.screen === 'timeup') {
    if (inRect(x, y, st.buttons.retry)) loadCrossing(st.crossing);
    else if (inRect(x, y, st.buttons.atlas)) { st.returnTo = 'title'; st.screen = 'atlas'; }
    return;
  }
  if (st.screen === 'clear') {
    const hit = st.accuseRects.find(r => inRect(x, y, r));
    if (hit) { accuse(hit.index); return; }
    if (st.accused == null) { audio.denied(); pop(640, 556, 'ACCUSE A FERRYMAN FIRST', '#ffe95e', 20); return; }
    if (inRect(x, y, st.buttons.next)) loadCrossing(st.crossing >= 71 ? 0 : st.crossing + 1, true);
    else if (inRect(x, y, st.buttons.atlas)) { st.returnTo = 'title'; st.screen = 'atlas'; }
    return;
  }
  // play: top control pills are clickable (hint / loupe / sound),
  // footer 20 KINDS pill opens the codex and returns to this crossing.
  if (inRect(x, y, st.hudButtons.hint)) { useHint(); return; }
  if (inRect(x, y, st.hudButtons.loupe)) { st.loupe = !st.loupe; audio.loupe(st.loupe); return; }
  if (inRect(x, y, st.hudButtons.sound)) { st.muted = audio.toggleMute(); return; }
  if (inRect(x, y, st.hudButtons.codex)) { openCodex(); return; }
  const p = panelAt(x, y);
  if (!p) return;
  const d = st.diffs
    .filter(v => !st.found.has(v.id) && Math.hypot(v.x - p.lx, v.y - p.ly) <= v.r + 8)
    .sort((a, b) => Math.hypot(a.x - p.lx, a.y - p.ly) - Math.hypot(b.x - p.lx, b.y - p.ly))[0];
  if (d) findDiff(d, p.px);
  else wrongClick(x, y);
}

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  // Defence in depth: even if a host page/iframe stretches the element,
  // map through the centred 16:9 picture area (the old object-fit:
  // contain letterbox), never through the whole element box. This keeps
  // the native crosshair, the loupe centre and the click point identical
  // at every viewport aspect.
  const scale = Math.min(r.width / W, r.height / H);
  const drawnW = W * scale, drawnH = H * scale;
  const left = r.left + (r.width - drawnW) / 2;
  const top = r.top + (r.height - drawnH) / 2;
  return { x: (e.clientX - left) / scale, y: (e.clientY - top) / scale };
}
// Mouse clicks on press. Touch: a tap clicks, a drag only moves the
// loupe/reticle — so touch players can aim the glass without spending
// a wrong press (touch-action:none in CSS keeps the drag ours).
canvas.addEventListener('pointerdown', e => {
  const p = canvasPos(e); st.mouse = p; st.keyboardAim = false;
  if (e.pointerType === 'touch' || e.pointerType === 'pen') { st.touchDown = { x: p.x, y: p.y, t: performance.now() }; audio.ensure(); return; }
  onClick(p.x, p.y);
});
canvas.addEventListener('pointermove', e => { st.mouse = canvasPos(e); st.keyboardAim = false; });
canvas.addEventListener('pointerup', e => {
  if (!st.touchDown) return;
  const p = canvasPos(e), d = st.touchDown; st.touchDown = null; st.mouse = p; st.keyboardAim = false;
  if (Math.hypot(p.x - d.x, p.y - d.y) < 14 && performance.now() - d.t < 600) onClick(p.x, p.y);
});
canvas.addEventListener('pointercancel', () => { st.touchDown = null; });
window.addEventListener('keydown', e => {
  audio.ensure();
  const k = e.key.toLowerCase();
  if (k === 'm') { st.muted = audio.toggleMute(); }
  else if (k === 'l') { st.loupe = !st.loupe; audio.loupe(st.loupe); }
  else if (k === 'h') useHint();
  else if (k === 'escape') { if (st.screen === 'codex') closeCodex(); else st.screen = st.screen === 'atlas' ? st.returnTo : 'title'; }
  else if (k === 'a' && st.screen !== 'play') { st.returnTo = 'title'; st.screen = 'atlas'; }
  else if (k === 'c') { if (st.screen === 'codex') closeCodex(); else openCodex(); }
  else if (k === 'enter') {
    if (st.screen === 'title') loadCrossing(st.crossing);
    else if (st.screen === 'clear' && st.accused != null) loadCrossing(st.crossing >= 71 ? 0 : st.crossing + 1, true);
    else if (st.screen === 'timeup') loadCrossing(st.crossing);
  }
  else if (k.startsWith('arrow')) {
    st.keyboardAim = true;
    const step = 26;
    if (k === 'arrowleft') st.mouse.x -= step;
    if (k === 'arrowright') st.mouse.x += step;
    if (k === 'arrowup') st.mouse.y -= step;
    if (k === 'arrowdown') st.mouse.y += step;
    st.mouse.x = Math.max(0, Math.min(W, st.mouse.x));
    st.mouse.y = Math.max(0, Math.min(H, st.mouse.y));
    e.preventDefault();
  }
  else if (k === ' ') { onClick(st.mouse.x, st.mouse.y); e.preventDefault(); }
});

function drawLoupe() {
  if (!st.loupe || st.screen !== 'play') return;
  const p = panelAt(st.mouse.x, st.mouse.y);
  if (!p) return;
  const R = 92, zoom = 2.2, mx = st.mouse.x, my = st.mouse.y;
  // handle first (under the ring): tapered wood grip with gold collar + end cap
  g.save(); g.translate(mx, my); g.rotate(Math.PI / 4);
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 12; g.shadowOffsetY = 5;
  const wood = g.createLinearGradient(0, -11, 0, 11);
  wood.addColorStop(0, '#c98d54'); wood.addColorStop(0.5, '#8a5a34'); wood.addColorStop(1, '#5e3a1e');
  g.fillStyle = wood; g.strokeStyle = '#141a38'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(R - 14, -11, 78, 22, 11); g.fill(); g.stroke();
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.fillStyle = '#ffb84d'; g.beginPath(); g.roundRect(R - 16, -13, 18, 26, 6); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(20,26,56,0.55)'; g.lineWidth = 2;
  for (const gx of [R + 22, R + 36, R + 50]) { g.beginPath(); g.moveTo(gx, -9); g.lineTo(gx, 9); g.stroke(); }
  g.beginPath(); g.arc(R + 64, 0, 11, 0, 7); g.fillStyle = '#ffb84d'; g.fill();
  g.strokeStyle = '#141a38'; g.lineWidth = 2.6; g.stroke();
  g.restore();
  // magnified content, brightened so it reads as glass, not a dark hole
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 18;
  g.beginPath(); g.arc(mx, my, R, 0, 7); g.fillStyle = '#101736'; g.fill();
  g.restore();
  g.save();
  g.beginPath(); g.arc(mx, my, R - 6, 0, 7); g.clip();
  g.translate(mx, my); g.scale(zoom, zoom); g.translate(-p.lx, -p.ly);
  drawPanel(g, st.scene, p.side, st.t);
  g.restore();
  g.save();
  g.beginPath(); g.arc(mx, my, R - 6, 0, 7); g.clip();
  g.fillStyle = 'rgba(255,242,200,0.10)'; g.fillRect(mx - R, my - R, R * 2, R * 2);
  for (const d of st.diffs) {
    if (!st.found.has(d.id)) continue;
    const x = mx + (d.x - p.lx) * zoom, y = my + (d.y - p.ly) * zoom;
    g.strokeStyle = '#fff'; g.lineWidth = 8;
    g.beginPath(); g.arc(x, y, 27 * zoom * 0.62, 0, 7); g.stroke();
    g.strokeStyle = '#f2134d'; g.lineWidth = 5;
    g.beginPath(); g.arc(x, y, 27 * zoom * 0.62, 0, 7); g.stroke();
  }
  // glass shine
  const shine = g.createLinearGradient(mx - R, my - R, mx + R * 0.4, my + R * 0.4);
  shine.addColorStop(0, 'rgba(255,255,255,0.34)'); shine.addColorStop(0.45, 'rgba(255,255,255,0.05)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = shine; g.fillRect(mx - R, my - R, R * 2, R * 2);
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.arc(mx, my, R - 20, Math.PI * 1.08, Math.PI * 1.42); g.stroke();
  g.restore();
  // bold ring: ink outline, gold band, white inner rim — unmistakable at a glance
  g.strokeStyle = '#141a38'; g.lineWidth = 15;
  g.beginPath(); g.arc(mx, my, R, 0, 7); g.stroke();
  const gold = g.createLinearGradient(mx - R, my - R, mx + R, my + R);
  gold.addColorStop(0, '#ffe9a8'); gold.addColorStop(0.5, '#ffb84d'); gold.addColorStop(1, '#c97e2c');
  g.strokeStyle = gold; g.lineWidth = 9;
  g.beginPath(); g.arc(mx, my, R, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2.6;
  g.beginPath(); g.arc(mx, my, R - 6, 0, 7); g.stroke();
  // label pill attached to the ring, clamped on-canvas, flips below near the top
  const labelW = 152, labelH = 30;
  const lx = Math.max(8, Math.min(W - labelW - 8, mx - labelW / 2));
  const above = my - R - labelH - 12 > 62;
  const ly = above ? my - R - labelH - 12 : my + R + 14;
  g.fillStyle = 'rgba(20,26,56,0.96)';
  g.beginPath(); g.roundRect(lx, ly, labelW, labelH, 12); g.fill();
  g.strokeStyle = '#ffb84d'; g.lineWidth = 2.2; g.stroke();
  drawMagnifierIcon(g, lx + 24, ly + 13, 8.5);
  g.fillStyle = '#ffe95e'; g.font = 'bold 15.5px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('2.2× LOUPE', lx + labelW / 2 + 12, ly + labelH / 2 + 1);
}

function drawPlay() {
  drawBackground(g);
  drawPanelFrame(g, PANEL_L.x);
  drawPanelFrame(g, PANEL_R.x);
  g.save();
  if (st.shake > 0) g.translate((Math.random() - 0.5) * st.shake * 14, (Math.random() - 0.5) * st.shake * 10);
  g.save(); g.translate(PANEL_L.x, PANEL_Y); g.scale(PANEL_SCALE, PANEL_SCALE); drawPanel(g, st.scene, 'left', st.t); g.restore();
  g.save(); g.translate(PANEL_R.x, PANEL_Y); g.scale(PANEL_SCALE, PANEL_SCALE); drawPanel(g, st.scene, 'right', st.t); g.restore();
  // mode atmosphere: Lantern Fog drifts over the arrival manifest,
  // Dark Water dims both panels to lantern light (markers stay on top).
  const modeId = CROSSINGS[st.crossing].mode.id;
  if (modeId === 'fog') {
    g.save(); g.beginPath(); g.rect(PANEL_R.x, PANEL_Y, PANEL_W, PANEL_H); g.clip();
    for (let band = 0; band < 5; band++) {
      const fy = 104 + band * 108 + Math.sin(st.t * 0.35 + band * 1.7) * 14;
      const fog = g.createLinearGradient(0, fy - 34, 0, fy + 34);
      fog.addColorStop(0, 'rgba(220,232,255,0)'); fog.addColorStop(0.5, 'rgba(220,232,255,0.19)'); fog.addColorStop(1, 'rgba(220,232,255,0)');
      g.fillStyle = fog; g.fillRect(PANEL_R.x, fy - 34, PANEL_W, 68);
      // crisp fog edge: mode stays legible without washing the panel soft
      g.strokeStyle = 'rgba(235,244,255,0.42)'; g.lineWidth = 2;
      g.beginPath();
      for (let x = 0; x <= PANEL_W; x += 30) {
        const yy = fy + Math.sin(x * 0.018 + band * 1.9 + st.t * 0.35) * 7;
        x ? g.lineTo(PANEL_R.x + x, yy) : g.moveTo(PANEL_R.x + x, yy);
      }
      g.stroke();
    }
    g.restore();
  } else if (modeId === 'dark') {
    for (const px of [PANEL_L.x, PANEL_R.x]) {
      g.save(); g.beginPath(); g.rect(px, PANEL_Y, PANEL_W, PANEL_H); g.clip();
      g.fillStyle = 'rgba(4,6,26,0.42)'; g.fillRect(px, PANEL_Y, PANEL_W, PANEL_H);
      for (const [lx, ly] of [[310, 248], [124, 435], [497, 435]]) {
        const glow = g.createRadialGradient(px + lx, PANEL_Y + ly, 8, px + lx, PANEL_Y + ly, 197);
        glow.addColorStop(0, 'rgba(255,214,110,0.30)'); glow.addColorStop(1, 'rgba(255,214,110,0)');
        g.fillStyle = glow; g.fillRect(px + lx - 197, PANEL_Y + ly - 197, 394, 394);
      }
      g.restore();
    }
  }
  drawPanelRibbon(g, PANEL_L.x, 'DEPARTURE MANIFEST');
  drawPanelRibbon(g, PANEL_R.x, 'ARRIVAL MANIFEST · 18 LIES');
  drawMarkers(g, st, PANEL_L.x);
  drawMarkers(g, st, PANEL_R.x);
  g.restore();
  drawTopHud(g, st);
  drawFooter(g, st);
  drawLoupe();
  drawPops(g, st);
  // Keyboard reticle only. With a real pointer the native crosshair is
  // the single pointer; drawing a second reticle beside it reads as an
  // unsynchronised double cursor. Hidden under the loupe too.
  if (st.loupe || !st.keyboardAim) return;
  g.strokeStyle = 'rgba(255,233,94,0.85)'; g.lineWidth = 2;
  g.beginPath(); g.arc(st.mouse.x, st.mouse.y, 13, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(st.mouse.x - 19, st.mouse.y); g.lineTo(st.mouse.x - 7, st.mouse.y);
  g.moveTo(st.mouse.x + 7, st.mouse.y); g.lineTo(st.mouse.x + 19, st.mouse.y);
  g.moveTo(st.mouse.x, st.mouse.y - 19); g.lineTo(st.mouse.x, st.mouse.y - 7);
  g.moveTo(st.mouse.x, st.mouse.y + 7); g.lineTo(st.mouse.x, st.mouse.y + 19); g.stroke();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  st.t += dt;
  syncTimer(now);
  if (st.hintT > 0) st.hintT -= dt;
  if (st.shake > 0) st.shake -= dt;
  if (st.flash) { st.flash.age += dt; if (st.flash.age > 0.7) st.flash = null; }
  st.pops = st.pops.filter(p => (p.age += dt) < 1.5);
  for (const p of st.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 0.985; }
  st.particles = st.particles.filter(p => p.age < p.life);

  if (st.screen === 'title') {
    if (!st.scene) { st.scene = buildCrossing(CROSSINGS[0]); st.scene.seed = CROSSINGS[0].seed; st.diffs = st.scene.diffs; }
    drawTitle(g, st, st.scene);
  } else if (st.screen === 'atlas') drawAtlas(g, st);
  else if (st.screen === 'codex') drawCodex(g, st);
  else { drawPlay(); if (st.screen === 'clear') { drawClearModal(g, st); drawPops(g, st); } else if (st.screen === 'timeup') { drawTimeUpModal(g, st); drawPops(g, st); } }
  drawParticles();
  requestAnimationFrame(frame);
}

// ---- staged screenshot states (real renders of the game's own code) ----
function spacedDiffs(n) {
  const picked = [];
  for (const d of st.diffs) {
    if (picked.every(p => Math.hypot(p.x - d.x, p.y - d.y) >= 96)) picked.push(d);
    if (picked.length >= n) break;
  }
  return picked;
}
const panelPoint = (px, d) => ({ x: px + d.x * PANEL_SCALE, y: PANEL_Y + d.y * PANEL_SCALE });
function stageShot(name) {
  if (name === 'play1') {
    loadCrossing(0); st.score = 1250; st.streak = 4; st.timeLeft = 168;
    const shown = spacedDiffs(7);
    shown.forEach(d => st.found.add(d.id));
    const pp = panelPoint(PANEL_R.x, shown[shown.length - 1]);
    pop(pp.x, pp.y - 48, '+275', '#ffe95e', 28);
  } else if (name === 'play2') {
    loadCrossing(13); st.score = 980; st.streak = 3; st.timeLeft = 191; st.hints = 2;
    const shown = spacedDiffs(6);
    shown.forEach(d => st.found.add(d.id));
    st.loupe = true;
    const target = st.diffs.find(d => !st.found.has(d.id) && ['passenger', 'cat', 'umbrella', 'telescope', 'landmark'].includes(d.type) && d.x > 300)
      || st.diffs.find(d => !st.found.has(d.id) && d.x > 330 && d.x < 520 && d.y > 120 && d.y < 330) || st.diffs[9];
    st.mouse = panelPoint(PANEL_R.x, target);
    const pp = panelPoint(PANEL_L.x, shown[shown.length - 1]);
    pop(pp.x, pp.y - 48, '+225', '#ffe95e', 27);
  } else if (name === 'atlas') {
    st.screen = 'atlas'; st.crossing = 7;
    st.progress = { 0: 3, 1: 2, 2: 3, 6: 2, 7: 1 };
  } else if (name === 'codex') {
    loadCrossing(0); st.score = 1250;
    spacedDiffs(7).forEach(d => st.found.add(d.id));
    st.screen = 'codex';
  } else if (name === 'clear') {
    loadCrossing(0); st.score = 3410; st.streak = 9; st.timeLeft = 132; st.wrong = 1;
    st.diffs.forEach(d => st.found.add(d.id));
    st.starsEarned = 3; st.screen = 'clear';
  } else if (name === 'verdict') {
    loadCrossing(0); st.score = 3910; st.streak = 9; st.bestStreak = 12; st.timeLeft = 132; st.wrong = 1;
    st.diffs.forEach(d => st.found.add(d.id));
    st.starsEarned = 3; st.screen = 'clear'; st.accused = CROSSINGS[0].culprit;
  } else if (name === 'timeup') {
    loadCrossing(4); st.score = 740; st.timeLeft = 0; st.wrong = 4;
    spacedDiffs(5).forEach(d => st.found.add(d.id));
    st.screen = 'timeup';
  } else if (name === 'title') {
    st.screen = 'title';
  } else if (name.startsWith('cand')) {
    // candidate audit shots: any crossing index, staged mid-play
    const idx = Math.min(71, Math.max(0, parseInt(name.slice(4), 10) || 0));
    loadCrossing(idx); st.score = 1100 + idx * 17; st.streak = 4;
    st.timeLeft = Math.min(st.timeLeft, 175);
    const shown = spacedDiffs(7);
    shown.forEach(d => st.found.add(d.id));
    if (CROSSINGS[idx].mode.id === 'keen') st.loupe = true;
    const target = st.diffs.find(d => !st.found.has(d.id) && d.x > 300 && d.y > 110 && d.y < 340) || st.diffs[9];
    st.mouse = panelPoint(PANEL_R.x, target);
    const pp = panelPoint(PANEL_R.x, shown[shown.length - 1]);
    pop(pp.x, pp.y - 48, '+275', '#ffe95e', 28);
  }
}
if (params.has('shot')) stageShot(params.get('shot'));

// playtest / verification hooks (state, not visuals)
window.__game = {
  state: () => ({
    screen: st.screen, crossing: st.crossing, found: st.found.size, total: st.diffs.length,
    left: st.diffs.length - st.found.size, score: st.score, streak: st.streak,
    wrong: st.wrong, hints: st.hints, hintId: st.hintId, hintT: +st.hintT.toFixed(2),
    timeLeft: Math.round(st.timeLeft), timeLeftExact: +st.timeLeft.toFixed(3),
    mouse: { x: +st.mouse.x.toFixed(2), y: +st.mouse.y.toFixed(2) }, keyboardAim: st.keyboardAim,
    buttons: st.buttons, hudButtons: st.hudButtons,
    loupe: st.loupe, accused: st.accused,
    shake: +st.shake.toFixed(2), flash: !!st.flash, particles: st.particles.length, audio: audio.state(),
    diffs: st.diffs.map(d => ({ id: d.id, tell: d.tell, x: Math.round(d.x), y: Math.round(d.y) })),
    culprit: CROSSINGS[st.crossing].culprit, mode: CROSSINGS[st.crossing].mode.id,
    tellCounts: TELL_COUNTS,
  }),
  click: (x, y) => onClick(x, y),
  load: i => loadCrossing(i),
  setTimeLeft: sec => { st.deadlineAt = performance.now() + sec * 1000; st.timeLeft = Math.max(0, sec); st.lastTickSec = -1; },
  hint: () => useHint(),
  accuse: i => accuse(i),
  panels: { left: PANEL_L, right: PANEL_R, pw: PW, ph: PH, scale: PANEL_SCALE, y: PANEL_Y, w: PANEL_W, h: PANEL_H },
};

requestAnimationFrame(frame);
