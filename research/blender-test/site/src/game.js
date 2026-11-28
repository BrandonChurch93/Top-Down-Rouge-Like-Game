import { PIXI } from './pixi.js';
import { makeRng } from './rng.js';
const { Container, Sprite, RenderTexture } = PIXI;

export const VIEW_W = 1280;
export const VIEW_H = 720;
const DT = 1 / 60;
const TAU = Math.PI * 2;

// rw = separation radius as a fraction of the drawn width (hounds are long, so less)
const ENEMY = {
  raider: { rw: 0.45, speed: [80, 94], hp: 3, stride: 52, mass: 1, accel: 5 },
  hound: { rw: 0.34, speed: [120, 136], hp: 2, stride: 80, mass: 0.8, accel: 4 },
  ogre: { rw: 0.42, speed: [52, 60], hp: 46, stride: 70, mass: 6, accel: 3 },
};
const KNIGHT_SPEED = 110;       // about 1.25x a raider; hounds are a bit faster than the knight
const KNIGHT_STRIDE = 92;       // px travelled per gallop cycle
const AXES = 5, AXE_R = 128, AXE_H = 50, AXE_SQ = 0.72, AXE_SPIN = 2.6, TRAIL_N = 16;
const ARROW_EVERY = 1.0, ARROW_N = 7, ARROW_SPEED = 640, ARROW_LIFE = 0.95, ARROW_PIERCE = 3, ARROW_H = 44;
const BOOM_EVERY = 2.2, BOOM_R = 170;
const MAGNET = 190, PICKUP_CAP = 140, DRIFT = 55; // on-screen gems beyond the magnet drift in slowly
const DEATH = 0.2;             // s: flash, squash to the ground while fading, gone
const HASH_CELL = 80, HASH_DIM = 56; // 4480 px square around the knight
const RECYCLE = 1150;           // enemies further than this from the knight are respawned on the ring
const TURN_AT = 27;
const TURN_LOOP = 12;           // s per full circle on path=turn
const BL_LOOP = KNIGHT_STRIDE / KNIGHT_SPEED; // s per Blender gallop loop at full speed (8 frames)
const ATTACK_EVERY = 3.0;       // s between attack plays (attack=1)
const DIR_HYST = 6 * Math.PI / 180; // a new facing must be this much closer before the sprite switches
const BL_GAP = 170;             // px between the painted and Blender knights in knight=both             // sim seconds: the autopilot reaches its first left/right turn here

const smooth = t => t * t * (3 - 2 * t);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// Immediate-mode sprite pool: each render, next() hands out sprites in order; end() hides the rest.
class Pool {
  constructor(layer, blend) { this.layer = layer; this.blend = blend; this.items = []; this.n = 0; }
  begin() { this.n = 0; }
  next(tex) {
    let s = this.items[this.n];
    if (!s) {
      s = new Sprite(tex);
      if (this.blend) s.blendMode = this.blend;
      this.items.push(s);
      this.layer.addChild(s);
    }
    this.n++;
    if (s.texture !== tex) s.texture = tex;
    s.visible = true;
    return s;
  }
  end() { for (let i = this.n; i < this.items.length; i++) if (this.items[i].visible) this.items[i].visible = false; }
}

function setSprite(s, x, y, ax, ay, sx, sy, rot, alpha, tint) {
  s.position.set(x, y);
  s.anchor.set(ax, ay);
  s.scale.set(sx, sy);
  s.rotation = rot;
  s.alpha = alpha;
  s.tint = tint;
  if (s.skew.x !== 0) s.skew.x = 0;
}

const rgbToHex = (r, g, b) => ((clamp(r, 0, 1) * 255) << 16) | ((clamp(g, 0, 1) * 255) << 8) | (clamp(b, 0, 1) * 255);

export class Game {
  constructor(app, art, fx, style, opts) {
    this.app = app; this.art = art; this.fx = fx; this.style = style;
    this.N = opts.n; this.rng = makeRng(opts.seed);
    // Blender test: knight=painted|blender|both, kset frames (bl), optional attack set, path=default|turn
    this.bl = opts.bl || null; this.blAttack = opts.blAttack || null;
    this.knightMode = this.bl ? (opts.knight || 'both') : 'painted';
    this.pathMode = opts.path === 'turn' ? 'turn' : 'default';
    this.dirmap = opts.dirmap === 'proj' ? 'proj' : 'even'; // even: eight equal 45-degree sectors on screen (default)
    if (this.bl) {
      // screen angle of each of the eight sprite directions (yaw in world, seen from the set's camera elevation)
      const YAW = { E: 0, SE: -45, S: -90, SW: -135, W: 180, NW: 135, N: 90, NE: 45 };
      const se = Math.sin(this.bl.elev * Math.PI / 180);
      this.dirAng = this.bl.dirNames.map(d => {
        const a = YAW[d] * Math.PI / 180;
        return this.dirmap === 'even' ? Math.atan2(-Math.sin(a), Math.cos(a)) : Math.atan2(-Math.sin(a) * se, Math.cos(a));
      });
    }
    this.time = 0; this.stepCount = 0; this.nextId = 1;
    const g = art.ground;
    // ground tile size in whole px; world = 2x2 mirrored tiles
    this.tileW = Math.round(g.width * style.groundScale);
    this.tileH = Math.round(g.height * style.groundScale);
    this.worldW = this.tileW * 2;
    this.worldH = this.tileH * 2;

    // display sizes: scale factors per group so the visible figure matches the target size
    const S = style.sizes;
    const grp = art.groups;
    const hScale = (name, px) => px / grp[name].size[1];
    this.sc = {
      knight: hScale('knight', S.knight), raider: hScale('raider', S.raider), hound: hScale('hound', S.hound),
      ogre: hScale('ogre', S.ogre),
      explosion: S.explosion / Math.max(...grp.explosion.size),
      axe: S.axe / Math.max(...grp.axe.size), arrow: S.arrow / grp.arrow.size[0],
      gem_cyan: hScale('gem_cyan', S.gem), gem_violet: hScale('gem_violet', S.gem),
      coin: hScale('coin', S.coin), chest: hScale('chest', S.chest),
    };
    // anchors: figures at canvas centre horizontally, feet at the bottom of the shared bbox
    this.anchor = {};
    for (const [name, gr] of Object.entries(grp)) {
      const c = gr.anchorCanvasCentre;
      if (['knight', 'raider', 'hound', 'ogre'].includes(name)) this.anchor[name] = [c[0], 1];
      else if (name === 'explosion') this.anchor[name] = [c[0], c[1]];
      else if (name === 'chest') this.anchor[name] = [0.5, 1];
      else this.anchor[name] = [0.5, 0.5];
    }
    // width of each figure's visible area in px on screen (for blob shadows)
    this.figW = {};
    this.figH = {};
    for (const n of ['knight', 'raider', 'hound', 'ogre']) { this.figW[n] = grp[n].size[0] * this.sc[n]; this.figH[n] = grp[n].size[1] * this.sc[n]; }

    this.buildScene();
    this.reset();
  }

  // ---------------------------------------------------------------- scene graph
  buildScene() {
    const stage = this.app.stage;
    this.world = new Container();
    // 2x2 mirror tiling: alternate tiles are flipped so every join matches pixel for pixel
    this.ground = new Container();
    const gt = this.art.ground, gsx = this.tileW / gt.width, gsy = this.tileH / gt.height;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const t = new Sprite(gt);
      t.scale.set(i ? -gsx : gsx, j ? -gsy : gsy);
      t.position.set(i ? this.tileW * 2 : 0, j ? this.tileH * 2 : 0);
      this.ground.addChild(t);
    }
    this.layers = {};
    const L = (name, opts = {}) => {
      const c = new Container();
      if (opts.sortable) c.sortableChildren = true;
      this.layers[name] = c;
      return c;
    };
    this.world.addChild(this.ground, L('scorch'), L('shadow'), L('items'), L('dust'), L('figures', { sortable: true }), L('fx'), L('smoke'));
    stage.addChild(this.world);

    if (this.style.lightmap) {
      this.lightRT = RenderTexture.create({ width: VIEW_W / 2, height: VIEW_H / 2, resolution: 1, scaleMode: 'linear' });
      this.lightScene = new Container();
      this.lightWorld = new Container();
      this.lightScene.addChild(this.lightWorld);
      this.lightSprite = new Sprite(this.lightRT);
      this.lightSprite.scale.set(2);
      this.lightSprite.blendMode = 'multiply';
      stage.addChild(this.lightSprite);
      this.pLight = new Pool(this.lightWorld, 'add');
      const a = this.style.ambient;
      this.ambientClear = [a[0], a[1], a[2], 1];
    }
    this.glowWorld = new Container();
    this.glowWorld.addChild(L('glow'));
    stage.addChild(this.glowWorld);

    const lay = this.layers;
    this.pScorch = new Pool(lay.scorch);
    this.pShadow = new Pool(lay.shadow);
    this.pItems = new Pool(lay.items);
    this.pDust = new Pool(lay.dust);
    this.pFig = new Pool(lay.figures);
    this.pFigAdd = new Pool(lay.figures, 'add'); // axe glow + trail, depth-sorted just under each axe
    this.pFx = new Pool(lay.fx);
    this.pSmoke = new Pool(lay.smoke);
    this.pGlow = new Pool(lay.glow, 'add');
    this.pools = [this.pScorch, this.pShadow, this.pItems, this.pDust, this.pFig, this.pFigAdd, this.pFx, this.pSmoke, this.pGlow];
    if (this.pLight) this.pools.push(this.pLight);
  }

  // ---------------------------------------------------------------- state
  reset() {
    const W = this.worldW, H = this.worldH;
    this.path = {
      cx: W / 2, cy: H / 2,
      ax: Math.max(200, W / 2 - 900), ay: Math.max(150, H / 2 - 420),
    };
    // start so that the first left/right turn (u = pi/2) arrives at TURN_AT seconds
    this.u = Math.PI / 2;
    for (let d = KNIGHT_SPEED * TURN_AT; d > 0;) { const l = this.pathTan(this.u).len * 0.002; this.u -= 0.002; d -= l; }
    this.u = (this.u + TAU * 4) % TAU;
    const p = this.pathAt(this.u);
    const t = this.pathTan(this.u);
    this.k = { x: p.x, y: p.y, vx: t.x * KNIGHT_SPEED, vy: t.y * KNIGHT_SPEED, face: 1, faceS: 1, gallop: 0, dustT: 0, manualT: 0, speed: KNIGHT_SPEED,
      dir: -1, atkT: -1, atkWait: 1.5, turnA: Math.atan2(t.y, t.x) };
    this.pickDir();
    this.cam = { x: p.x, y: p.y };
    this.clampCam();
    this.shakeT = 0; this.shakeAmp = 0;
    this.enemies = [];
    this.arrows = [];
    this.booms = [];
    this.rings = [];
    this.scorches = [];
    this.parts = [];
    this.partCount = { dust: 0, smoke: 0, glow: 0, ink: 0 };
    this.pickups = [];
    this.axeAng = 0;
    this.axeTrail = Array.from({ length: AXES }, () => []);
    this.arrowT = 0.5; this.boomT = 1.2;
    this.kills = 0; this.collected = 0;
    this.chest = { x: clamp(p.x + 250, 60, W - 60), y: clamp(p.y + 140, 60, H - 60) };
    this.input = { x: 0, y: 0, active: false };
    this.hashHead = new Int32Array(HASH_DIM * HASH_DIM);
    this.hashNext = new Int32Array(4096);
    // initial horde: a loose ring partly inside the view so the start is not empty
    for (let i = 0; i < this.N; i++) this.spawnOne(true);
  }

  pathAt(u) {
    const P = this.path;
    return { x: P.cx + P.ax * Math.sin(u), y: P.cy + P.ay * Math.sin(2 * u) * 0.92 + P.ay * 0.08 * Math.cos(3 * u) };
  }
  pathTan(u) {
    const P = this.path;
    const dx = P.ax * Math.cos(u), dy = P.ay * (2 * Math.cos(2 * u) * 0.92 - 0.24 * Math.sin(3 * u));
    const l = Math.hypot(dx, dy) || 1;
    return { x: dx / l, y: dy / l, len: l };
  }
  nearestU(x, y) {
    let best = this.u, bd = Infinity;
    for (let i = 0; i < 256; i++) {
      const u = (i / 256) * TAU;
      const p = this.pathAt(u);
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) { bd = d; best = u; }
    }
    return best;
  }

  clampCam() {
    this.cam.x = clamp(this.cam.x, VIEW_W / 2, this.worldW - VIEW_W / 2);
    this.cam.y = clamp(this.cam.y, VIEW_H / 2, this.worldH - VIEW_H / 2);
  }

  // ---------------------------------------------------------------- spawning
  countType() {
    let h = 0, o = 0, a = 0;
    for (const e of this.enemies) if (!e.dying) { a++; if (e.type === 'hound') h++; else if (e.type === 'ogre') o++; }
    return { h, o, a };
  }

  spawnPoint(initial) {
    const rng = this.rng;
    if (initial) {
      // a full ring around the knight so the start is already surrounded
      const a = rng() * TAU, d = Math.sqrt(rng()) * 620 + 190;
      return { x: this.k.x + Math.cos(a) * d * 1.3, y: this.k.y + Math.sin(a) * d * 0.85 };
    }
    // on the whole ring just outside the view, with extra weight ahead of the knight's travel
    const k = this.k;
    let a;
    if (rng() < 0.45 && k.speed > 30) a = Math.atan2(k.vy, k.vx) + (rng() + rng() - 1) * 1.2;
    else a = rng() * TAU;
    const m = 130, hw = VIEW_W / 2 + m, hh = VIEW_H / 2 + m;
    const c = Math.cos(a), sn = Math.sin(a);
    const t = Math.min(hw / Math.max(1e-6, Math.abs(c)), hh / Math.max(1e-6, Math.abs(sn)));
    return { x: this.cam.x + c * t, y: this.cam.y + sn * t };
  }

  spawnOne(initial) {
    const rng = this.rng;
    const c = this.countType();
    if (c.a >= this.N) return 0;
    const pt = this.spawnPoint(initial);
    if (c.o < 3 && rng() < 0.012) { this.addEnemy('ogre', pt.x, pt.y); return 1; }
    if (c.h < 0.35 * this.N) {
      const n = Math.min(rng.int(3, 5), this.N - c.a);
      for (let i = 0; i < n; i++) this.addEnemy('hound', pt.x + rng.range(-45, 45), pt.y + rng.range(-35, 35));
      return n;
    }
    this.addEnemy('raider', pt.x, pt.y);
    return 1;
  }

  addEnemy(type, x, y) {
    const d = ENEMY[type], rng = this.rng;
    const sv = rng.range(0.94, 1.06);
    this.enemies.push({
      id: this.nextId++, type, x, y, vx: 0, vy: 0, kx: 0, ky: 0, z: 0, vz: 0, sv, px: 0, py: 0,
      hp: d.hp, r: this.figW[type] * d.rw * sv, mass: d.mass * sv, speed: rng.range(d.speed[0], d.speed[1]), accel: d.accel,
      phase: rng(), dist: 0, face: 1, faceS: 1, flash: 0, axeCd: 0, dying: 0, weave: rng() * TAU,
    });
  }

  // ---------------------------------------------------------------- simulation
  step() {
    const dt = DT;
    this.time += dt; this.stepCount++;
    this.stepKnight(dt);
    this.stepCamera(dt);
    this.buildHash();
    this.stepEnemies(dt);
    this.buildHash(); // enemies array was compacted
    this.separate(0.5); this.separate(0.5); // two relaxation passes
    this.stepWeapons(dt);
    this.stepPickups(dt);
    this.stepParticles(dt);
    // keep N alive
    let guard = 0;
    while (guard++ < 40 && this.spawnOne(false) > 0) { /* fill */ }
  }

  stepKnight(dt) {
    const k = this.k, inp = this.input;
    let dvx, dvy;
    if (inp.active && (inp.x || inp.y)) {
      const l = Math.hypot(inp.x, inp.y);
      const m = Math.min(1, l);
      dvx = inp.x / l * KNIGHT_SPEED * m; dvy = inp.y / l * KNIGHT_SPEED * m;
      k.manualT = 3;
    } else if (k.manualT > 0) {
      k.manualT -= dt;
      dvx = k.vx * 0.96; dvy = k.vy * 0.96; // coast while waiting for autopilot
      if (k.manualT <= 0) this.u = this.nearestU(k.x, k.y);
    } else if (this.pathMode === 'turn') {
      // smooth circle: the heading turns through all eight directions in TURN_LOOP seconds (clockwise on screen)
      k.turnA += TAU * dt / TURN_LOOP;
      dvx = Math.cos(k.turnA) * KNIGHT_SPEED; dvy = Math.sin(k.turnA) * KNIGHT_SPEED;
    } else {
      // autopilot: follow the looping path; correct towards it smoothly
      const t = this.pathTan(this.u);
      this.u = (this.u + KNIGHT_SPEED * dt / t.len) % TAU;
      const p = this.pathAt(this.u + 0.06);
      const ex = p.x - k.x, ey = p.y - k.y;
      dvx = t.x * KNIGHT_SPEED + ex * 1.6; dvy = t.y * KNIGHT_SPEED + ey * 1.6;
      const l = Math.hypot(dvx, dvy);
      if (l > KNIGHT_SPEED * 1.08) { dvx *= KNIGHT_SPEED * 1.08 / l; dvy *= KNIGHT_SPEED * 1.08 / l; }
    }
    const a = 1 - Math.exp(-dt * 5);
    k.vx += (dvx - k.vx) * a; k.vy += (dvy - k.vy) * a;
    k.x = clamp(k.x + k.vx * dt, 40, this.worldW - 40);
    k.y = clamp(k.y + k.vy * dt, 70, this.worldH - 20);
    const sp = Math.hypot(k.vx, k.vy);
    k.speed = sp;
    k.gallop = (k.gallop + sp * dt / KNIGHT_STRIDE) % 1;
    if (k.vx > 18) k.face = 1; else if (k.vx < -18) k.face = -1;
    if (this.bl) {
      this.pickDir();
      // attack: plays once every few seconds over one gallop-loop time, then back to the gallop
      if (this.blAttack) {
        if (k.atkT >= 0) { k.atkT += dt; if (k.atkT >= BL_LOOP) { k.atkT = -1; k.atkWait = ATTACK_EVERY; } }
        else if ((k.atkWait -= dt) <= 0) k.atkT = 0;
      }
    }
    // flip is a quick eased squash through zero (about 0.12 s), never a backwards slide
    k.faceS += (k.face - k.faceS) * (1 - Math.exp(-dt * 22));
    // dust puffs behind the hooves, twice per stride (on the hoof strikes)
    if (this.style.dust && sp > 60) {
      k.dustT -= sp * dt;
      if (k.dustT <= 0) {
        k.dustT += KNIGHT_STRIDE / 2;
        const rng = this.rng;
        for (let i = 0; i < 2; i++) {
          this.addPart('dust', k.x - k.face * rng.range(14, 48), k.y + rng.range(-5, 3), 0,
            -k.vx * 0.15 + rng.range(-14, 14), -k.vy * 0.15 + rng.range(-8, 3), rng.range(18, 30),
            rng.range(0.5, 0.75), 0.35, rng.range(1.5, 2.1), this.style.dustAlpha, this.style.dustTint, 6);
        }
      }
    }
  }

  // eight-way facing from the movement direction, nearest sprite direction on screen, with hysteresis
  pickDir() {
    const k = this.k;
    if (!this.bl) return;
    if (Math.hypot(k.vx, k.vy) < 20 && k.dir >= 0) return;
    const a = Math.atan2(k.vy, k.vx);
    const diff = i => Math.abs(((a - this.dirAng[i]) % TAU + TAU * 1.5) % TAU - Math.PI);
    let best = 0;
    for (let i = 1; i < this.dirAng.length; i++) if (diff(i) < diff(best)) best = i;
    if (k.dir < 0 || (best !== k.dir && diff(best) + DIR_HYST < diff(k.dir))) k.dir = best;
  }

  stepCamera(dt) {
    const k = this.k;
    const tx = k.x + k.vx * 0.32, ty = k.y - 30 + k.vy * 0.26;
    const a = 1 - Math.exp(-dt * 3.2);
    this.cam.x += (tx - this.cam.x) * a;
    this.cam.y += (ty - this.cam.y) * a;
    this.clampCam();
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
  }

  buildHash() {
    const head = this.hashHead; head.fill(-1);
    if (this.hashNext.length < this.enemies.length) this.hashNext = new Int32Array(this.enemies.length * 2);
    const next = this.hashNext;
    this.hox = this.k.x - (HASH_DIM * HASH_CELL) / 2;
    this.hoy = this.k.y - (HASH_DIM * HASH_CELL) / 2;
    const es = this.enemies;
    for (let i = 0; i < es.length; i++) {
      const e = es[i];
      if (e.dying) { next[i] = -1; continue; }
      const cx = ((e.x - this.hox) / HASH_CELL) | 0, cy = ((e.y - this.hoy) / HASH_CELL) | 0;
      if (cx < 0 || cy < 0 || cx >= HASH_DIM || cy >= HASH_DIM) { next[i] = -1; continue; }
      const c = cy * HASH_DIM + cx;
      next[i] = head[c]; head[c] = i;
    }
  }

  // calls fn(enemy, index) for live enemies whose cell is within radius of (x,y)
  query(x, y, rad, fn) {
    const c0x = Math.max(0, ((x - rad - this.hox) / HASH_CELL) | 0), c1x = Math.min(HASH_DIM - 1, ((x + rad - this.hox) / HASH_CELL) | 0);
    const c0y = Math.max(0, ((y - rad - this.hoy) / HASH_CELL) | 0), c1y = Math.min(HASH_DIM - 1, ((y + rad - this.hoy) / HASH_CELL) | 0);
    const head = this.hashHead, next = this.hashNext, es = this.enemies;
    for (let cy = c0y; cy <= c1y; cy++) for (let cx = c0x; cx <= c1x; cx++) {
      for (let i = head[cy * HASH_DIM + cx]; i !== -1; i = next[i]) if (!es[i].dying) fn(es[i], i);
    }
  }

  stepEnemies(dt) {
    const k = this.k, es = this.enemies;
    const decay = Math.exp(-dt * 7);
    for (let i = 0; i < es.length; i++) {
      const e = es[i];
      if (e.vz !== 0 || e.z > 0) {
        e.vz -= 1500 * dt; e.z += e.vz * dt;
        if (e.z <= 0) { e.z = 0; e.vz = e.vz < -300 ? -e.vz * 0.25 : 0; }
      }
      if (e.dying) {
        e.dying += dt;
        e.flash = Math.max(0, e.flash - dt); // the flash ends quickly; the fade uses the normal colours
        e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= decay; e.ky *= decay;
        continue;
      }
      e.flash = Math.max(0, e.flash - dt);
      e.axeCd = Math.max(0, e.axeCd - dt);
      let dx = k.x - e.x, dy = k.y - e.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > RECYCLE) { e.remove = true; continue; } // far behind: respawn on the ring (off-screen)
      dx /= d; dy /= d;
      if (e.type === 'hound') {
        const w = Math.sin(this.time * 2.6 + e.weave) * 0.38;
        const c = Math.cos(w), s = Math.sin(w);
        const nx = dx * c - dy * s; dy = dx * s + dy * c; dx = nx;
      }
      // press in to just outside the axe orbit (an ellipse); the axes knock them back out
      const de = Math.hypot(k.x - e.x, (k.y - e.y) / AXE_SQ);
      const want = de > AXE_R + e.r * 0.6 ? e.speed : de > AXE_R ? e.speed * 0.35 : 0;
      const a = 1 - Math.exp(-dt * e.accel);
      const air = e.z > 0 ? 0.15 : 1;
      e.vx += (dx * want - e.vx) * a * air; e.vy += (dy * want - e.vy) * a * air;
      e.x += e.vx * dt + e.kx * dt;
      e.y += e.vy * dt + e.ky * dt;
      e.kx *= decay; e.ky *= decay;
      // legs move with the walking speed, not the knockback
      e.dist += Math.hypot(e.vx, e.vy) * dt;
      const fdx = k.x - e.x;
      if (fdx > 14) e.face = 1; else if (fdx < -14) e.face = -1;
      e.faceS += (e.face - e.faceS) * (1 - Math.exp(-dt * 18));
    }
    // remove dead and recycled
    let w = 0;
    for (let i = 0; i < es.length; i++) {
      const e = es[i];
      if (e.remove || e.dying > DEATH) continue;
      es[w++] = e;
    }
    es.length = w;
  }

  // one Jacobi relaxation pass of circle separation (y is squashed: the ground is seen at an angle)
  separate(k) {
    const es = this.enemies, n = es.length;
    for (let i = 0; i < n; i++) {
      const e = es[i];
      e.px = 0; e.py = 0;
      if (e.dying) continue;
      const ex = e.x, ey = e.y, er = e.r;
      this.query(ex, ey, er + 80, (o) => {
        if (o === e) return;
        const ox = ex - o.x, oy = (ey - o.y) / 0.8;
        const rr = er + o.r;
        const dd = ox * ox + oy * oy;
        if (dd >= rr * rr) return;
        if (dd < 1e-6) { e.px += (e.id & 1 ? 1 : -1) * 0.5; return; }
        const dist = Math.sqrt(dd);
        const push = (rr - dist) / dist * (o.mass / (o.mass + e.mass));
        e.px += ox * push; e.py += oy * push * 0.8;
      });
    }
    for (let i = 0; i < n; i++) {
      const e = es[i];
      if (e.dying) continue;
      const l = Math.hypot(e.px, e.py), max = 10;
      const f = l > max ? max / l : 1;
      e.x += e.px * k * f; e.y += e.py * k * f;
    }
  }

  hit(e, dmg, kx, ky, kz) {
    if (e.dying) return;
    e.hp -= dmg;
    e.flash = 0.06;
    const m = 1 / Math.sqrt(e.mass);
    e.kx += kx * m; e.ky += ky * m;
    if (kz) e.vz = Math.max(e.vz, kz * m);
    if (e.hp <= 0) this.kill(e);
  }

  kill(e) {
    e.dying = 1e-6; e.flash = 0.045;
    this.kills++;
    const rng = this.rng;
    if (this.style.deathBurst) {
      const big = e.type === 'ogre' ? 2.2 : 1;
      const h = this.figH[e.type] * 0.4;
      if (this.style.puffStyle === 'ink') {
        // a few short inked puffs (outlined cartoon clouds)
        for (let i = 0; i < 2; i++) {
          const a = rng() * TAU, s = rng.range(30, 60);
          this.addPart('ink', e.x + Math.cos(a) * 8, e.y + 2, h * rng.range(0.3, 0.7), Math.cos(a) * s, Math.sin(a) * s * 0.5,
            rng.range(11, 15) * big, rng.range(0.22, 0.3), 0.5, 1.45, 0.95, 0xffffff, 16);
        }
      } else {
        // soft smoke plus a few embers
        for (let i = 0; i < 3; i++) {
          const a = rng() * TAU, s = rng.range(20, 50);
          this.addPart('smoke', e.x + Math.cos(a) * 10, e.y + 2, h * rng.range(0.3, 0.9), Math.cos(a) * s, Math.sin(a) * s * 0.5,
            rng.range(22, 32) * big, rng.range(0.45, 0.7), 0.5, 1.9, 0.38, i & 1 ? 0x5a524a : 0x6b6158, 24);
        }
        if (this.style.embers) for (let i = 0; i < 4; i++) {
          const a = rng() * TAU, s = rng.range(60, 160);
          this.addPart('glow', e.x, e.y, h, Math.cos(a) * s, Math.sin(a) * s * 0.6, rng.range(3, 6),
            rng.range(0.35, 0.6), 0, 0.5, 0.95, i & 1 ? 0xffb040 : 0xff6a20, 90, 160);
        }
      }
    }
    const drops = e.type === 'ogre' ? 7 : rng() < 0.6 ? 1 : 0;
    for (let i = 0; i < drops; i++) {
      const r = rng();
      const type = r < 0.84 ? (rng() < 0.6 ? 'gem_cyan' : 'gem_violet') : 'coin';
      const a = rng() * TAU, s = drops > 1 ? rng.range(40, 120) : rng.range(0, 30);
      this.addPickup(type, e.x, e.y, Math.cos(a) * s, Math.sin(a) * s * 0.7);
    }
  }

  stepWeapons(dt) {
    const k = this.k, rng = this.rng, st = this.style;
    // (1) orbiting axes
    this.axeAng = (this.axeAng + AXE_SPIN * dt) % TAU;
    for (let i = 0; i < AXES; i++) {
      const a = this.axeAng + i * TAU / AXES;
      const ox = k.x + Math.cos(a) * AXE_R, oy = k.y - 8 + Math.sin(a) * AXE_R * AXE_SQ;
      const tr = this.axeTrail[i];
      tr.unshift(ox, oy);
      if (tr.length > 2 * TRAIL_N) tr.length = 2 * TRAIL_N;
      this.query(ox, oy, 70, (e) => {
        if (e.axeCd > 0) return;
        const dx = e.x - ox, dy = e.y - oy;
        if (dx * dx + dy * dy > (e.r + 34) ** 2) return;
        e.axeCd = 0.32;
        let nx = e.x - k.x, ny = e.y - k.y; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        this.hit(e, 2, nx * 260, ny * 260, 0);
      });
      if (st.embers && rng() < st.emberRate) {
        this.addPart('glow', ox + rng.range(-8, 8), oy, AXE_H + rng.range(-6, 8), rng.range(-20, 20), rng.range(-10, 10), rng.range(3, 6),
          rng.range(0.5, 1.0), 0, 0.5, 0.95, rng() < 0.5 ? 0xffb040 : 0xff6a20, -60, 70);
      }
    }
    // (2) fan of fire arrows towards the densest side
    this.arrowT -= dt;
    if (this.arrowT <= 0) {
      this.arrowT += ARROW_EVERY;
      const sx = new Float64Array(8), sy = new Float64Array(8), cnt = new Int32Array(8);
      this.query(k.x, k.y, 520, (e) => {
        const dx = e.x - k.x, dy = e.y - k.y; const d2 = dx * dx + dy * dy;
        if (d2 > 520 * 520 || d2 < 1) return;
        const s = ((Math.atan2(dy, dx) + TAU) % TAU) / TAU * 8 | 0;
        const d = Math.sqrt(d2);
        cnt[s]++; sx[s] += dx / d; sy[s] += dy / d;
      });
      let best = 0;
      for (let s = 1; s < 8; s++) if (cnt[s] > cnt[best]) best = s;
      const base = cnt[best] ? Math.atan2(sy[best], sx[best]) : Math.atan2(k.vy, k.vx);
      for (let i = 0; i < ARROW_N; i++) {
        const a = base + (i - (ARROW_N - 1) / 2) * 0.13;
        this.arrows.push({ x: k.x + Math.cos(a) * 24, y: k.y - 6 + Math.sin(a) * 18, dx: Math.cos(a), dy: Math.sin(a), life: ARROW_LIFE, t: 0, pierce: ARROW_PIERCE, hits: [] });
      }
    }
    for (const ar of this.arrows) {
      ar.t += dt; ar.life -= dt;
      ar.x += ar.dx * ARROW_SPEED * dt; ar.y += ar.dy * ARROW_SPEED * dt;
      if (ar.pierce <= 0) continue;
      this.query(ar.x, ar.y, 60, (e) => {
        if (ar.pierce <= 0 || ar.hits.includes(e.id)) return;
        const dx = e.x - ar.x, dy = e.y - ar.y;
        if (dx * dx + dy * dy > (e.r + 18) ** 2) return;
        ar.hits.push(e.id); ar.pierce--;
        this.hit(e, 3, ar.dx * 190, ar.dy * 190, 0);
        if (ar.pierce <= 0) ar.life = Math.min(ar.life, 0.06);
      });
    }
    this.arrows = this.arrows.filter(a => a.life > 0);
    // (3) fire explosion on the nearest dense cluster
    this.boomT -= dt;
    if (this.boomT <= 0) {
      this.boomT += BOOM_EVERY;
      let best = null, bestScore = -1e9;
      const cands = [];
      this.query(k.x, k.y, 470, (e) => {
        const d = Math.hypot(e.x - k.x, e.y - k.y);
        if (d < 470 && d > 90) cands.push([e, d]);
      });
      const stride = Math.max(1, Math.floor(cands.length / 48));
      for (let i = 0; i < cands.length; i += stride) {
        const [e, d] = cands[i];
        let n = 0;
        this.query(e.x, e.y, 120, (o) => { if ((o.x - e.x) ** 2 + (o.y - e.y) ** 2 < 120 * 120) n++; });
        const score = n - d / 160;
        if (score > bestScore) { bestScore = score; best = e; }
      }
      if (best) this.explode(best.x, best.y);
    }
    for (const b of this.booms) {
      b.t += dt;
      if (st.smoke && b.t > 0.18 && !b.smoked) {
        b.smoked = true;
        for (let i = 0; i < 9; i++) {
          const a = rng() * TAU, r = rng.range(10, 90);
          this.addPart('smoke', b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.7, rng.range(10, 70),
            Math.cos(a) * rng.range(8, 30) + 10, Math.sin(a) * rng.range(4, 14), rng.range(45, 80),
            rng.range(2.0, 3.2), 0.55, rng.range(1.6, 2.4), rng.range(0.42, 0.6), rng() < 0.5 ? 0x3a3532 : 0x4a443e, -22, 0, rng.range(-0.4, 0.4));
        }
      }
    }
    this.booms = this.booms.filter(b => b.t < 1.2);
    for (const r of this.rings) r.t += dt;
    this.rings = this.rings.filter(r => r.t < 0.45);
    for (const s of this.scorches) s.t += dt;
    this.scorches = this.scorches.filter(s => s.t < 6.5);
  }

  explode(x, y) {
    const rng = this.rng, st = this.style;
    this.booms.push({ x, y, t: 0, rot: rng.range(-0.25, 0.25), flip: rng.sign() });
    this.rings.push({ x, y, t: 0 });
    if (st.scorch) this.scorches.push({ x, y, t: 0, rot: rng() * TAU, s: rng.range(0.9, 1.15) });
    if (this.scorches.length > 8) this.scorches.shift();
    if (st.shake) { this.shakeT = 0.3; this.shakeAmp = st.shake; this.shakeSeed = rng() * 100; }
    this.query(x, y, 230, (e) => {
      const dx = e.x - x, dy = e.y - y; const d = Math.hypot(dx, dy) || 1;
      if (d > 230) return;
      const f = 1 - d / 230;
      this.hit(e, d < BOOM_R ? 9 : 2, dx / d * (240 + 520 * f), dy / d * (240 + 520 * f), 200 + 380 * f);
    });
    for (let i = 0; i < (st.embers ? 26 : 0); i++) {
      const a = rng() * TAU, s = rng.range(60, 260);
      this.addPart('glow', x, y, rng.range(10, 60), Math.cos(a) * s, Math.sin(a) * s * 0.6, rng.range(3, 7),
        rng.range(0.7, 1.5), 0, 0.5, 1, rng() < 0.5 ? 0xffc050 : 0xff6a20, -40, 140 + rng() * 120);
    }
  }

  addPickup(type, x, y, vx, vy) {
    const rng = this.rng;
    this.pickups.push({ id: this.nextId++, type, x, y, vx, vy, z: 0, vz: rng.range(140, 220), t: 0, state: 0, popT: 0, fade: 0, phase: rng() * TAU, glint: rng.range(1.5, 4) });
    let live = 0;
    for (const p of this.pickups) if (p.state === 0 && !p.fade) live++;
    if (live > PICKUP_CAP) {
      for (const p of this.pickups) if (p.state === 0 && !p.fade) { p.fade = 1e-6; if (--live <= PICKUP_CAP) break; }
    }
  }

  stepPickups(dt) {
    const k = this.k, rng = this.rng;
    for (const p of this.pickups) {
      p.t += dt;
      if (p.z > 0 || p.vz) { p.vz -= 900 * dt; p.z += p.vz * dt; if (p.z <= 0) { p.z = 0; p.vz = p.vz < -120 ? -p.vz * 0.3 : 0; } }
      if (p.fade) { p.fade += dt; continue; }
      if (p.state === 2) { p.popT += dt; continue; }
      const dx = k.x - p.x, dy = (k.y - 30) - p.y; const d = Math.hypot(dx, dy) || 1;
      if (p.state === 0) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.9; p.vy *= 0.9;
        if (d < MAGNET && p.t > 0.3) { p.state = 1; p.vx = -dx / d * 120; p.vy = -dy / d * 120; }
        else if (p.t > 0.6 && Math.abs(p.x - this.cam.x) < VIEW_W / 2 && Math.abs(p.y - this.cam.y) < VIEW_H / 2) {
          const ramp = Math.min(1, (p.t - 0.6) / 0.8);
          p.x += dx / d * DRIFT * ramp * dt; p.y += dy / d * DRIFT * ramp * dt;
        }
      }
      if (p.state === 1) {
        p.vx += dx / d * 2600 * dt; p.vy += dy / d * 2600 * dt;
        const s = Math.hypot(p.vx, p.vy), max = 1100;
        if (s > max) { p.vx *= max / s; p.vy *= max / s; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (d < 28) {
          p.state = 2; p.popT = 0; this.collected++;
          const col = p.type === 'coin' ? 0xffe070 : p.type === 'gem_cyan' ? 0x80f0ff : 0xd0a0ff;
          for (let i = 0; i < 4; i++) {
            const a = rng() * TAU;
            this.addPart('glow', p.x, p.y, 16, Math.cos(a) * 90, Math.sin(a) * 70, 5, 0.22, 0, 0.3, 0.9, col, 0);
          }
        }
      }
    }
    this.pickups = this.pickups.filter(p => !(p.fade > 0.45 || p.popT > 0.18));
  }

  // generic particle: kind dust|smoke|glow; size grows from size*s0 to size*s1; alpha fades from a0
  addPart(kind, x, y, z, vx, vy, size, life, drag, s1, a0, tint, vz = 0, grav = 0, vr = 0) {
    const cap = kind === 'glow' ? 700 : kind === 'smoke' ? 140 : kind === 'ink' ? 60 : 160;
    if (this.partCount[kind] >= cap) return;
    this.partCount[kind]++;
    this.parts.push({ kind, x, y, z, vx, vy, vz, size, life, t: 0, drag, s1, a0, tint, grav, rot: (x * 13.37) % TAU, vr });
  }

  stepParticles(dt) {
    for (const p of this.parts) {
      p.t += dt;
      const dr = Math.exp(-dt * (p.drag * 6 + 0.5));
      p.vx *= dr; p.vy *= dr;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vz -= p.grav * dt; p.z = Math.max(0, p.z + p.vz * dt);
      p.rot += p.vr * dt;
    }
    this.parts = this.parts.filter(p => p.t < p.life);
    const c = this.partCount; c.dust = c.smoke = c.glow = c.ink = 0;
    for (const p of this.parts) c[p.kind]++;
  }

  // ---------------------------------------------------------------- render
  render() {
    const st = this.style, fx = this.fx, G = this.art.groups, sc = this.sc, AN = this.anchor;
    for (const p of this.pools) p.begin();
    // camera with deterministic shake
    let shx = 0, shy = 0;
    if (this.shakeT > 0) {
      const f = this.shakeT / 0.3, A = this.shakeAmp * f * f;
      const t = this.time * 60 + this.shakeSeed;
      shx = Math.sin(t * 1.9) * A; shy = Math.cos(t * 2.3) * A * 0.8;
    }
    // snap the camera to whole device pixels: no shimmer, no seams between ground tiles
    const res = this.app.renderer.resolution || 1;
    const camX = Math.round((VIEW_W / 2 - this.cam.x + shx) * res) / res, camY = Math.round((VIEW_H / 2 - this.cam.y + shy) * res) / res;
    this.world.position.set(camX, camY);
    this.glowWorld.position.set(camX, camY);
    const vx0 = this.cam.x - VIEW_W / 2 - 200, vx1 = this.cam.x + VIEW_W / 2 + 200;
    const vy0 = this.cam.y - VIEW_H / 2 - 220, vy1 = this.cam.y + VIEW_H / 2 + 220;
    const onScreen = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
    const lights = st.lightmap ? [] : null;

    // scorch marks
    for (const s of this.scorches) {
      const a = st.scorch * (s.t < 0.1 ? s.t / 0.1 : 1 - smooth(clamp((s.t - 2.5) / 4, 0, 1)));
      const sp = this.pScorch.next(fx.scorch);
      setSprite(sp, s.x, s.y, 0.5, 0.5, 2.5 * s.s, 2.5 * s.s * 0.72, s.rot * 0, a, 0xffffff);
    }

    // figures (knight, enemies) + shadows
    const fig = (name, frameTex, x, y, z, faceS, sx, sy, rot, alpha, zKey, tint) => {
      const an = AN[name];
      const s = this.pFig.next(frameTex);
      setSprite(s, x, y - z, an[0], an[1], sc[name] * faceS * sx, sc[name] * sy, rot, alpha, tint);
      s.zIndex = zKey;
      const shadowFade = Math.max(0, 1 - z / 260) * alpha;
      if (st.blob) {
        const b = this.pShadow.next(fx.blob);
        const w = this.figW[name] * (name === 'knight' ? 0.62 : name === 'hound' ? 0.5 : 0.72) * sx;
        setSprite(b, x, y, 0.5, 0.5, w / 64 * (1 - z / 500), w / 64 * 0.42 * (1 - z / 500), 0, st.blobAlpha * shadowFade, 0xffffff);
      }
      if (st.shadows) {
        // pre-blurred, pre-squashed silhouette (packed per frame), flipped onto the ground below the feet
        // and leaned by the sun: same direction for everything
        const g = G[name], st_ = g.shadowTex, fi = g.tex.indexOf(frameTex) >= 0 ? g.tex.indexOf(frameTex) : g.flashTex.indexOf(frameTex);
        const tex = st_ ? st_[Math.max(0, fi)] : frameTex;
        const pad = st_ ? g.shadowPad : 0;
        const dw = g.size[0] * sc[name], dh = g.size[1] * sc[name] * st.castSquash;
        const ksx = dw / (tex.frame.width - 2 * pad), ksy = dh / (tex.frame.height - 2 * pad);
        const c = this.pShadow.next(tex);
        const ax = (an[0] * (tex.frame.width - 2 * pad) + pad) / tex.frame.width, ay = (tex.frame.height - pad) / tex.frame.height;
        setSprite(c, x, y - 3, ax, ay, ksx * faceS * sx, -ksy * sy, 0, st.castAlpha * shadowFade, 0xffffff);
        c.skew.x = st.castSkew;
        if (st.contactAlpha) {
          const b = this.pShadow.next(fx.blob);
          const w = this.figW[name] * (name === 'knight' ? 0.45 : name === 'hound' ? 0.4 : 0.5) * sx;
          setSprite(b, x + 2, y + 1, 0.5, 0.5, w / 64, w / 64 * 0.32, 0, st.contactAlpha * shadowFade, 0xffffff);
        }
      }
    };

    const k = this.k;
    {
      const g = G.knight, n = g.tex.length;
      const f = Math.floor(k.gallop * n) % n;
      const bob = -Math.abs(Math.sin(k.gallop * Math.PI * 2)) * 3 * Math.min(1, k.speed / 150);
      // knight=both: side by side across the direction of travel (painted on the left of travel, Blender on the right)
      const sp = Math.hypot(k.vx, k.vy) || 1, ox = -k.vy / sp * BL_GAP / 2, oy = k.vx / sp * BL_GAP / 2;
      const both = this.knightMode === 'both';
      if (this.knightMode !== 'blender') fig('knight', g.tex[f], k.x - (both ? ox : 0), k.y - (both ? oy : 0), -bob, k.faceS, 1, 1, 0, 1, k.y - (both ? oy : 0), 0xffffff);
      if (this.knightMode !== 'painted') {
        const atk = this.blAttack && k.atkT >= 0;
        const set = atk ? this.blAttack : this.bl;
        const fi = atk ? Math.min(set.frames - 1, Math.floor(k.atkT / BL_LOOP * set.frames)) : Math.floor(k.gallop * set.frames) % set.frames;
        const fr = set.dirs[Math.max(0, k.dir)][fi];
        const x = k.x + (both ? ox : 0), y = k.y + (both ? oy : 0), ts = set.texScale;
        const s = this.pFig.next(fr.tex);
        setSprite(s, x, y, fr.ax, fr.ay, ts, ts, 0, 1, 0xffffff);
        s.zIndex = y;
        const w = Math.min(this.figW.knight, fr.opaqueW * set.dispScale);
        if (st.blob) {
          const b = this.pShadow.next(fx.blob);
          setSprite(b, x, y, 0.5, 0.5, w * 0.62 / 64, w * 0.62 / 64 * 0.42, 0, st.blobAlpha, 0xffffff);
        }
        if (st.shadows) {
          const c = this.pShadow.next(fr.stex);
          setSprite(c, x, y, fr.sax, fr.say, 1, -st.castSquash / 0.62, 0, st.castAlpha, 0xffffff);
          c.skew.x = st.castSkew;
          if (st.contactAlpha) {
            const b = this.pShadow.next(fx.blob);
            setSprite(b, x + 2, y + 1, 0.5, 0.5, w * 0.45 / 64, w * 0.45 / 64 * 0.32, 0, st.contactAlpha, 0xffffff);
          }
        }
      }
    }
    for (const e of this.enemies) {
      if (!onScreen(e.x, e.y)) continue;
      const g = G[e.type], n = g.tex.length;
      const f = Math.floor(((e.phase + e.dist / ENEMY[e.type].stride) % 1) * n) % n;
      let sx = 1, sy = 1, alpha = 1, rot = 0;
      if (e.dying) {
        // squash to the ground while the normal colours fade (the flash lasts only the first ~0.045 s)
        const p = clamp(e.dying / (DEATH * 0.9), 0, 1);
        sy = 1 - 0.7 * smooth(p); sx = 1 + 0.3 * smooth(p); alpha = 1 - smooth(clamp((p - 0.1) / 0.9, 0, 1));
      }
      if (e.z > 0) rot = -e.faceS * Math.min(0.5, e.z / 220);
      const tex = e.flash > 0 ? g.flashTex[f] : g.tex[f];
      fig(e.type, tex, e.x, e.y, e.z, e.faceS, sx, sy, rot, alpha, e.y + e.id * 1e-6, 0xffffff);
    }

    // chest
    {
      const s = this.pItems.next(G.chest.tex[0]);
      setSprite(s, this.chest.x, this.chest.y, 0.5, 1, sc.chest, sc.chest, 0, 1, 0xffffff);
      const b = this.pShadow.next(fx.blob);
      setSprite(b, this.chest.x, this.chest.y - 2, 0.5, 0.5, 1.0, 0.36, 0, st.shadows ? st.contactAlpha * 1.6 : 0.4, 0xffffff);
      if (st.shadows) {
        const c = this.pShadow.next(G.chest.tex[0]);
        setSprite(c, this.chest.x, this.chest.y - 3, 0.5, 1, sc.chest, -sc.chest * st.castSquash, 0, st.castAlpha, 0x000000);
        c.skew.x = st.castSkew;
      }
      const gl = (this.time % 3.2) / 3.2;
      if (st.glint && gl < 0.12) {
        const p = gl / 0.12;
        const g = this.pGlow.next(fx.star);
        setSprite(g, this.chest.x + 10, this.chest.y - 34, 0.5, 0.5, 0.5 * Math.sin(p * Math.PI), 0.5 * Math.sin(p * Math.PI), p * 1.5, st.glint, 0xfff0c0);
      }
    }

    // pickups
    for (const p of this.pickups) {
      if (!onScreen(p.x, p.y)) continue;
      const g = G[p.type];
      const bob = p.state === 0 ? 4 + Math.sin(p.t * 3.2 + p.phase) * 2.5 : 10;
      let s0 = sc[p.type], alpha = 1;
      if (p.t < 0.12) s0 *= 0.4 + 0.6 * smooth(p.t / 0.12);
      if (p.state === 2) { const q = p.popT / 0.18; s0 *= 1 + 0.9 * q; alpha = 1 - q; }
      if (p.fade) alpha *= 1 - clamp(p.fade / 0.45, 0, 1);
      const spin = p.type === 'coin' ? Math.abs(Math.cos(p.t * 4 + p.phase)) * 0.75 + 0.25 : 1;
      const s = this.pItems.next(g.tex[0]);
      setSprite(s, p.x, p.y - bob - p.z, 0.5, 0.5, s0 * spin, s0, 0, alpha, 0xffffff);
      if (p.state === 0) {
        // floating pickup: its shadow sits on the ground, displaced along the sun for its height
        const h = bob + p.z + 8;
        const [sx0, sy0] = st.shadows ? this.sunOffset(h) : [0, 0];
        const b = this.pShadow.next(fx.blob);
        setSprite(b, p.x + sx0, p.y + 6 + sy0, 0.5, 0.5, 0.3, 0.12, 0, (st.shadows ? st.castAlpha * 1.1 : 0.35) * alpha, 0xffffff);
      }
      const col = p.type === 'coin' ? 0xffd860 : p.type === 'gem_cyan' ? 0x60e8ff : 0xb070ff;
      if (st.gemGlow) {
        const gg = this.pGlow.next(fx.glow);
        setSprite(gg, p.x, p.y - bob - p.z, 0.5, 0.5, 0.55, 0.55, 0, st.gemGlow * alpha, col);
      }
      if (st.glint) {
        const gt = (p.t + p.phase) % p.glint;
        if (gt < 0.25 && p.state === 0) {
          const q = Math.sin(gt / 0.25 * Math.PI);
          const gg = this.pGlow.next(fx.star);
          setSprite(gg, p.x + 3, p.y - bob - 6, 0.5, 0.5, 0.42 * q, 0.42 * q, gt * 3, st.glint * alpha, 0xffffff);
        }
      }
      if (lights) {
        const L = p.type === 'coin' ? st.lightCoin : st.lightGem;
        lights.push([p.x, p.y - 4, L.radius, col, L.intensity * alpha]);
      }
    }

    // axes: tapering fire trail and a small orange glow UNDER each axe, then the axe itself (all depth-sorted)
    const axeTex = G.axe.tex[0];
    for (let i = 0; i < AXES; i++) {
      const tr = this.axeTrail[i];
      const ox = tr[0], oy = tr[1];
      const zk = oy + 0.5;
      if (st.glow) {
        // ribbon of overlapping stretched soft sprites along the recent arc, thick and hot at the head
        const n = tr.length / 2;
        for (let j = 0; j + 2 < n; j += 1) {
          const q = j / (n - 1);
          const x0 = tr[2 * j], y0 = tr[2 * j + 1], x1 = tr[2 * j + 2], y1 = tr[2 * j + 3];
          const len = Math.hypot(x1 - x0, y1 - y0) + 0.01;
          const w = (1 - q) * 0.85 + 0.12;
          const g = this.pFigAdd.next(fx.glow);
          const col = q < 0.2 ? 0xff9a34 : q < 0.5 ? 0xff681c : 0xc83418;
          setSprite(g, (x0 + x1) / 2, (y0 + y1) / 2 - AXE_H, 0.5, 0.5, (len + 20 * w) / 64 * 1.7, 44 * w * st.trailSize / 64,
            Math.atan2(y1 - y0, x1 - x0), st.glowTrail * (1 - q) ** 1.3, col);
          g.zIndex = zk - 0.02;
        }
        const g = this.pFigAdd.next(fx.glow);
        setSprite(g, ox, oy - AXE_H, 0.5, 0.5, st.glowAxeSize, st.glowAxeSize, 0, st.glowAxe, 0xff7420);
        g.zIndex = zk - 0.01;
        if (st.spill) {
          const sp = this.pGlow.next(fx.light);
          setSprite(sp, ox, oy, 0.5, 0.5, 2.0, 1.4, 0, st.spill, 0xff8a30);
        }
      }
      const s = this.pFig.next(axeTex);
      setSprite(s, ox, oy - AXE_H, 0.5, 0.5, sc.axe, sc.axe, this.time * st.axeSpin + i * 1.3, 1, 0xffffff);
      s.zIndex = zk;
      const [sx0, sy0] = st.shadows ? this.sunOffset(AXE_H) : [0, 0];
      const b = this.pShadow.next(fx.blob);
      setSprite(b, ox + sx0, oy + sy0, 0.5, 0.5, 0.55, 0.22, 0, st.shadows ? st.castAlpha : 0.25, 0xffffff);
      if (lights) lights.push([ox, oy - 10, st.lightAxe.radius, st.lightAxe.color, st.lightAxe.intensity]);
    }

    // arrows
    const arTex = G.arrow.tex[0];
    for (const ar of this.arrows) {
      const rot = Math.atan2(ar.dy, ar.dx);
      const fade = clamp(ar.life / 0.08, 0, 1) * clamp(ar.t / 0.04, 0, 1);
      const s = this.pFig.next(arTex);
      setSprite(s, ar.x, ar.y - ARROW_H, 0.5, 0.5, sc.arrow, sc.arrow, rot, fade, 0xffffff);
      s.zIndex = ar.y + 0.3;
      {
        const [sx0, sy0] = st.shadows ? this.sunOffset(ARROW_H) : [0, 0];
        const b = this.pShadow.next(fx.blob);
        setSprite(b, ar.x + sx0, ar.y + sy0, 0.5, 0.5, 0.7, 0.12, rot * 0.3, (st.shadows ? st.castAlpha : 0.22) * fade, 0xffffff);
      }
      if (st.glow) {
        const len = Math.min(1, ar.t / 0.12);
        const g = this.pGlow.next(fx.streak);
        setSprite(g, ar.x - ar.dx * 6, ar.y - ARROW_H - ar.dy * 6, 0.95, 0.5, 1.15 * len, 1.0, rot, st.glowArrow * fade, 0xff7a22);
        const g2 = this.pGlow.next(fx.glow);
        setSprite(g2, ar.x + ar.dx * 18, ar.y - ARROW_H + ar.dy * 18, 0.5, 0.5, 0.42, 0.42, 0, st.glowArrow * 0.8 * fade, 0xffa040);
      }
      if (lights) lights.push([ar.x, ar.y, st.lightArrow.radius, st.lightArrow.color, st.lightArrow.intensity * fade]);
    }

    // explosions
    for (const b of this.booms) {
      const g = G.explosion, n = g.tex.length;
      const p = b.t / st.boomDur;
      if (p < 1) {
        const f = Math.min(n - 1, Math.floor(p * n));
        const alpha = 1 - smooth(clamp((p - 0.6) / 0.4, 0, 1)); // the smoky last frames fade out fast
        const s = this.pFx.next(g.tex[f]);
        const grow = 0.92 + 0.12 * p;
        setSprite(s, b.x, b.y - 30, AN.explosion[0], AN.explosion[1], sc.explosion * grow * b.flip, sc.explosion * grow, b.rot, alpha, 0xffffff);
      }
      const gl = Math.max(0, 1 - b.t / 0.7);
      if (st.glow && gl > 0) {
        const s = this.pGlow.next(fx.glow);
        setSprite(s, b.x, b.y - 30, 0.5, 0.5, 5.0 * (0.7 + 0.3 * gl), 4.4 * (0.7 + 0.3 * gl), 0, st.glowExplosion * gl * gl, 0xff7a26);
        if (st.spill) {
          // warm light on the ground and on nearby figures (fakes overbright light, which a multiply map cannot do)
          const sp = this.pGlow.next(fx.light);
          const q = Math.max(0, 1 - b.t / 1.0);
          setSprite(sp, b.x, b.y - 10, 0.5, 0.5, 7.5, 5.4, 0, (st.boomSpill || st.spill * 2.2) * q * q * Math.min(1, b.t / 0.04), 0xff6a1c);
        }
      }
      if (lights) {
        const li = st.lightExplosion, q = clamp(1 - b.t / 1.1, 0, 1);
        lights.push([b.x, b.y - 10, li.radius * (0.8 + 0.2 * q), li.color, li.intensity * q * q * (b.t < 0.05 ? b.t / 0.05 : 1)]);
      }
    }
    for (const r of this.rings) {
      const p = r.t / 0.45;
      const s = this.pGlow.next(fx.ring);
      const rad = (70 + 230 * (1 - (1 - p) ** 3)) / 128;
      setSprite(s, r.x, r.y, 0.5, 0.5, rad, rad * 0.72, 0, st.ring * (1 - p), 0xffb060);
    }

    // particles
    for (const p of this.parts) {
      if (!onScreen(p.x, p.y)) continue;
      const q = p.t / p.life;
      const size = p.size * (1 + (p.s1 - 1) * (1 - (1 - q) ** 2));
      if (p.kind === 'dust') {
        const s = this.pDust.next(fx.puff);
        setSprite(s, p.x, p.y - p.z, 0.5, 0.5, size / 64, size / 64 * 0.75, 0, p.a0 * (1 - q) * Math.min(1, q * 8), p.tint);
      } else if (p.kind === 'ink') {
        const s = this.pSmoke.next(fx.ink);
        const a = p.a0 * (1 - smooth(clamp((q - 0.45) / 0.55, 0, 1)));
        setSprite(s, p.x, p.y - p.z, 0.5, 0.5, size / 64, size / 64 * 0.9, p.rot, a, p.tint);
      } else if (p.kind === 'smoke') {
        const s = this.pSmoke.next(fx.puff);
        const a = p.a0 * Math.min(1, q * 5) * (1 - smooth(q));
        setSprite(s, p.x, p.y - p.z, 0.5, 0.5, size / 64, size / 64 * 0.85, p.rot, a, p.tint);
      } else {
        const s = this.pGlow.next(fx.spark);
        const flick = 0.75 + 0.25 * Math.sin(p.t * 40 + p.rot * 10);
        setSprite(s, p.x, p.y - p.z, 0.5, 0.5, size / 16, size / 16, 0, p.a0 * (1 - q) * flick, p.tint);
      }
    }

    for (const p of this.pools) if (p !== this.pLight) p.end();

    // light map (half resolution), multiplied over the world
    if (lights) {
      this.lightWorld.position.set(camX * 0.5, camY * 0.5);
      this.lightWorld.scale.set(0.5);
      for (const [x, y, rad, col, inten] of lights) {
        if (inten <= 0.003 || !onScreen(x, y)) continue;
        const s = this.pLight.next(fx.light);
        const hex = typeof col === 'number' ? col : rgbToHex(col[0], col[1], col[2]);
        setSprite(s, x, y, 0.5, 0.5, rad / 64, rad / 64 * 0.8, 0, Math.min(1, inten), hex);
      }
      this.pLight.end();
      this.app.renderer.render({ container: this.lightScene, target: this.lightRT, clear: true, clearColor: this.ambientClear });
    }
    this.app.renderer.render({ container: this.app.stage });
  }

  // ground offset of a point at height h, following the cast-shadow direction (skewed silhouettes)
  sunOffset(h) {
    const st = this.style;
    return [Math.sin(st.castSkew) * st.castSquash * h, Math.cos(st.castSkew) * st.castSquash * h];
  }

  spritesDrawn() {
    let n = 1 + (this.lightSprite ? 1 : 0);
    for (const p of this.pools) n += p.n;
    return n;
  }
  displayObjects() {
    let n = 4 + Object.keys(this.layers).length;
    for (const p of this.pools) n += p.items.length;
    return n;
  }
  // live change of the enemy count (HUD minus/plus): extra enemies are removed farthest first
  setN(n) {
    this.N = n;
    const live = this.enemies.filter(e => !e.dying);
    if (live.length <= n) return;
    const k = this.k;
    live.sort((a, b) => ((b.x - k.x) ** 2 + (b.y - k.y) ** 2) - ((a.x - k.x) ** 2 + (a.y - k.y) ** 2));
    for (let i = 0; i < live.length - n; i++) live[i].remove = true;
    this.enemies = this.enemies.filter(e => !e.remove);
  }
  aliveEnemies() { let n = 0; for (const e of this.enemies) if (!e.dying) n++; return n; }
}
