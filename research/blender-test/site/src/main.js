import { PIXI } from './pixi.js';
import { resolveStyle, applyFxOverride } from './styles.js';
import { loadArt, makeFxTextures, loadBL, loadBLIndex } from './assets.js';
import { Game, VIEW_W, VIEW_H } from './game.js';

const q = new URLSearchParams(location.search);
const capture = q.get('capture') === '1';
const hud = q.get('hud') !== '0' && !capture;
const n = Math.max(1, Math.min(2000, parseInt(q.get('n') || '300', 10) || 300));
const seed = parseInt(q.get('seed') || '1', 10) || 1;
const warm = Math.max(0, parseFloat(q.get('warm') || '0') || 0);
const baseStyle = resolveStyle(q.get('style'));
const style = applyFxOverride(baseStyle, q.get('fx'));
// Blender test switches
const KNIGHTS = ['painted', 'blender', 'both'], PATHS = ['default', 'turn'];
const knightQ = KNIGHTS.includes(q.get('knight')) ? q.get('knight') : 'both';
const kset = (q.get('kset') || 'plain').replace(/[^a-z0-9_-]/gi, '');
const pathQ = PATHS.includes(q.get('path')) ? q.get('path') : 'default';
const attackQ = q.get('attack') === '1';

let resolveReady;
const ready = new Promise(r => (resolveReady = r));
window.__mt = { ready, advance: null, stats: null };
if (capture) window.__mtGame = () => game;

const app = new PIXI.Application();
await app.init({
  width: VIEW_W, height: VIEW_H,
  preference: 'webgl',
  antialias: false,
  background: 0x000000,
  resolution: 1,
  autoDensity: false,
  autoStart: false,
  sharedTicker: false,
  preserveDrawingBuffer: capture,
  powerPreference: 'high-performance',
});
app.ticker.stop();
const canvas = app.canvas;
document.getElementById('stage').appendChild(canvas);

// draw-call counter (WebGL)
let drawCalls = 0, lastDrawCalls = 0;
const gl = app.renderer.gl;
if (gl) {
  for (const fn of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    const orig = gl[fn];
    if (typeof orig === 'function') gl[fn] = function (...a) { drawCalls++; return orig.apply(this, a); };
  }
}

// letterboxed fit; backing resolution follows the real pixel size (capped at dpr 2)
function fit() {
  const W = window.innerWidth, H = window.innerHeight;
  const s = Math.min(W / VIEW_W, H / VIEW_H);
  const res = (capture ? 1 : Math.min(window.devicePixelRatio || 1, 2)) * s;
  app.renderer.resize(VIEW_W, VIEW_H, res);
  canvas.style.width = `${Math.round(VIEW_W * s)}px`;
  canvas.style.height = `${Math.round(VIEW_H * s)}px`;
}
fit();
if (!capture) window.addEventListener('resize', fit);

const art = await loadArt(q.get('art') || style.art, style.groundFile);
const fxTex = makeFxTextures();
const [blIndex, bl, blAttack] = await Promise.all([
  loadBLIndex(),
  knightQ === 'painted' ? null : loadBL(kset),
  attackQ ? loadBL('attack') : null,
]);
if (knightQ !== 'painted' && !bl) console.info(`Blender set '${kset}' is not packed: painted knight only`);
const game = new Game(app, art, fxTex, style, { n, seed, bl, blAttack, knight: knightQ, path: pathQ, dirmap: q.get('dirmap') });
window.__mt.blender = { knight: game.knightMode, kset: bl ? kset : null, path: game.pathMode, attack: !!blAttack, sets: Object.keys(blIndex.sets || {}) };
for (let i = 0, steps = Math.round(warm * 60); i < steps; i++) game.step();

// ---------------- timing / stats
const MAXS = 4000;
const frameMs = [], simMs = [], renderMs = [];
const push = (arr, v) => { arr.push(v); if (arr.length > MAXS) arr.shift(); };
const pct = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const avg = arr => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
function renderFrame() {
  drawCalls = 0;
  const t0 = performance.now();
  game.render();
  if (gl) gl.finish && q.get('finish') === '1' && gl.finish();
  const t1 = performance.now();
  lastDrawCalls = drawCalls;
  return t1 - t0;
}
function stats() {
  const fAvg = avg(frameMs);
  // 1% low fps = 1000 / mean of the slowest 1% of frame times
  const sorted = [...frameMs].sort((a, b) => b - a);
  const worst = sorted.slice(0, Math.max(1, Math.ceil(sorted.length * 0.01)));
  const f99 = avg(worst);
  return {
    style: style.label, art: art.dir, n,
    frames: frameMs.length,
    fpsAvg: fAvg ? +(1000 / fAvg).toFixed(1) : null,
    fps1Low: f99 ? +(1000 / f99).toFixed(1) : null,
    frameMsAvg: +fAvg.toFixed(2), frameMsP95: +pct(frameMs, 0.95).toFixed(2), frameMsMax: +(sorted[0] || 0).toFixed(1),
    simMsAvg: +avg(simMs).toFixed(2), simMsP95: +pct(simMs, 0.95).toFixed(2),
    renderMsAvg: +avg(renderMs).toFixed(2), renderMsP95: +pct(renderMs, 0.95).toFixed(2),
    enemiesAlive: game.aliveEnemies(), pickups: game.pickups.length, particles: game.parts.length,
    spritesDrawn: game.spritesDrawn(), displayObjects: game.displayObjects(),
    drawCalls: gl ? lastDrawCalls : null,
    simTime: +game.time.toFixed(2), kills: game.kills,
    renderer: app.renderer.name || (gl ? 'webgl' : 'unknown'),
    resolution: app.renderer.resolution,
    fx: ['blob', 'shadows', 'lightmap', 'glow', 'embers', 'smoke', 'dust'].filter(k => style[k]),
  };
}
window.__mt.stats = stats;
window.__mt.resetStats = () => { frameMs.length = simMs.length = renderMs.length = 0; };

if (capture) {
  window.__mt.advance = (steps = 1) => {
    const t0 = performance.now();
    for (let i = 0; i < steps; i++) game.step();
    const t1 = performance.now();
    const r = renderFrame();
    push(simMs, t1 - t0); push(renderMs, r); push(frameMs, t1 - t0 + r);
    return true;
  };
  renderFrame();
  resolveReady(true);
} else {
  // ---------------- input: keyboard + touch/mouse drag steering
  const keys = new Set();
  const updKeys = () => {
    let x = 0, y = 0;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    if (!drag) { game.input.x = x; game.input.y = y; game.input.active = !!(x || y); }
  };
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) { keys.add(k); updKeys(); e.preventDefault(); } });
  addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); updKeys(); });
  addEventListener('blur', () => { keys.clear(); updKeys(); });
  let drag = null;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, l = Math.hypot(dx, dy);
    if (l < 10) { game.input.active = false; return; }
    const m = Math.min(1, l / 60);
    game.input.x = dx / l * m; game.input.y = dy / l * m; game.input.active = true;
  });
  const endDrag = e => { if (drag && e.pointerId === drag.id) { drag = null; game.input.active = false; updKeys(); } };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // ---------------- fixed-step loop
  const STEP = 1000 / 60;
  let last = performance.now(), acc = 0;
  const loop = (now) => {
    let dt = now - last; last = now;
    push(frameMs, dt);
    if (dt > 250) dt = 250;
    if (Math.abs(dt - STEP) < 1.2) dt = STEP; // absorb rAF jitter so 60 Hz displays get exactly one step
    acc += dt;
    let steps = 0;
    const t0 = performance.now();
    while (acc >= STEP - 0.01 && steps < 4) { game.step(); acc -= STEP; steps++; }
    if (steps === 4) acc = 0;
    const t1 = performance.now();
    push(simMs, t1 - t0);
    push(renderMs, renderFrame());
    requestAnimationFrame(loop);
  };
  renderFrame();
  resolveReady(true);
  requestAnimationFrame(loop);

  if (hud) setupHud();
  if (hud) setupCtl();
}

// Blender test control strip (bottom; hides with hud=0). Keys: K knight, J frame set, P path, T attack.
function setupCtl() {
  const el = document.getElementById('ctl');
  el.hidden = false;
  const packed = Object.entries(blIndex.sets || {}).filter(([k, v]) => v.anim !== 'attack' && k !== 'attack').map(([k]) => k);
  const sets = [...new Set(['plain', 'cam65', 'variant', 'edit', ...packed])]; // unpacked names fall back to the painted knight
  const href = (k, v) => { const p = new URLSearchParams(location.search); p.set(k, v); return '?' + p.toString(); };
  const grp = (label, key, vals, cur, names = {}) => `<span class="lbl">${label}</span>` +
    vals.map(v => `<a class="sw${v === cur ? ' on' : ''}" href="${href(key, v)}">${names[v] || v}</a>`).join('');
  el.innerHTML = `<div class="row">${grp('Knight', 'knight', KNIGHTS, knightQ, { painted: 'Painted', blender: 'Blender', both: 'Both' })}</div>
    <div class="row">${grp('Set', 'kset', sets.length ? sets : ['plain'], kset)}</div>
    <div class="row">${grp('Path', 'path', PATHS, pathQ, { default: 'Default', turn: 'Turn' })}
    ${blIndex.sets && blIndex.sets.attack ? grp('Attack', 'attack', ['0', '1'], attackQ ? '1' : '0', { 0: 'Off', 1: 'On' }) : ''}</div>`;
  const cycle = (key, vals, cur) => { location.search = href(key, vals[(vals.indexOf(cur) + 1) % vals.length]); };
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'k') cycle('knight', KNIGHTS, knightQ);
    else if (k === 'j' && sets.length) cycle('kset', sets, kset);
    else if (k === 'p') cycle('path', PATHS, pathQ);
    else if (k === 't') cycle('attack', ['0', '1'], attackQ ? '1' : '0');
  });
}

function setupHud() {
  const el = document.getElementById('hud');
  el.hidden = false;
  let curN = n;
  const link = (key) => { const p = new URLSearchParams(location.search); p.set('style', key); p.set('n', String(curN)); return '?' + p.toString(); };
  el.innerHTML = `<div class="row"><span class="lbl">Style</span>
    <a class="sw" data-k="A">A</a><a class="sw" data-k="ACE">ACE1</a><a class="sw" data-k="ACE2">ACE2</a>
    <span class="lbl gap">Enemies</span>
    <button class="pm" data-d="-100" aria-label="Fewer enemies">&minus;</button><span class="nv" id="hudn"></span><button class="pm" data-d="100" aria-label="More enemies">+</button></div>
    <div class="nums"><span id="hfps"></span><span id="hlow"></span><span id="hms"></span><span id="hspr"></span></div>`;
  const sws = [...el.querySelectorAll('.sw')];
  const nEl = el.querySelector('#hudn');
  const refresh = () => {
    nEl.textContent = String(curN);
    for (const a of sws) { a.href = link(a.dataset.k); a.classList.toggle('on', a.dataset.k === style.key); }
  };
  refresh();
  for (const b of el.querySelectorAll('.pm')) {
    b.addEventListener('click', () => {
      curN = Math.max(100, Math.min(800, Math.round((curN + +b.dataset.d) / 100) * 100));
      game.setN(curN);
      const p = new URLSearchParams(location.search); p.set('n', String(curN));
      history.replaceState(null, '', '?' + p.toString());
      refresh();
    });
  }
  const f = { fps: el.querySelector('#hfps'), low: el.querySelector('#hlow'), ms: el.querySelector('#hms'), spr: el.querySelector('#hspr') };
  setInterval(() => {
    const recent = frameMs.slice(-180);
    const a = avg(recent);
    const s = [...recent].sort((x, y) => y - x), w = avg(s.slice(0, Math.max(1, Math.ceil(s.length * 0.01))));
    f.fps.textContent = `${a ? (1000 / a).toFixed(0) : '–'} fps`;
    f.low.textContent = `1% low ${w ? (1000 / w).toFixed(0) : '–'}`;
    f.ms.textContent = `${a.toFixed(1)} ms (sim ${avg(simMs.slice(-180)).toFixed(1)}, draw ${avg(renderMs.slice(-180)).toFixed(1)})`;
    f.spr.textContent = `${game.aliveEnemies()} on field · ${game.spritesDrawn()} sprites · ${lastDrawCalls} draws`;
  }, 400);

  // one-line note at first load, gone on the first touch, click or key
  const note = document.getElementById('note');
  note.hidden = false;
  const dismiss = () => { note.classList.add('out'); setTimeout(() => (note.hidden = true), 400); removeEventListener('pointerdown', dismiss, true); removeEventListener('keydown', dismiss, true); };
  addEventListener('pointerdown', dismiss, true);
  addEventListener('keydown', dismiss, true);
}
