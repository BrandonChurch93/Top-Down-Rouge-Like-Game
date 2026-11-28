import { PIXI } from './pixi.js';
const { Texture, ImageSource, Rectangle } = PIXI;

// Images go through HTMLImageElement (fetch() of local binaries fails inside the host iframe).
export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image failed: ' + url));
    img.src = url;
  });
}

async function fetchJson(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

// Loads assets/<dir>/manifest.json, atlas.json, atlas.png and the ground.
// Falls back to PLACEHOLDER if the style's assets are not packed yet.
export async function loadArt(dir, groundFile) {
  let base = `./assets/${dir}/`;
  let manifest;
  try {
    manifest = await fetchJson(base + 'manifest.json');
  } catch (e) {
    console.info(`assets/${dir} not packed yet, using PLACEHOLDER art`);
    dir = 'PLACEHOLDER';
    base = `./assets/${dir}/`;
    manifest = await fetchJson(base + 'manifest.json');
  }
  const atlas = await fetchJson(base + (manifest.atlas || 'atlas.json'));
  const [atlasImg, groundImg] = await Promise.all([
    loadImage(base + atlas.image),
    loadImage(base + ((dir !== 'PLACEHOLDER' && groundFile) || manifest.ground || 'ground.png')),
  ]);
  const atlasSource = new ImageSource({ resource: atlasImg, autoGenerateMipmaps: true, scaleMode: 'linear' });
  const groundSource = new ImageSource({ resource: groundImg, scaleMode: 'linear' });
  const frames = {};
  for (const [k, f] of Object.entries(atlas.frames)) {
    frames[k] = new Texture({ source: atlasSource, frame: new Rectangle(f.x, f.y, f.w, f.h) });
  }
  const groups = {};
  for (const [name, g] of Object.entries(atlas.groups)) {
    groups[name] = {
      ...g,
      tex: g.frames.map(k => frames[k]),
      flashTex: g.flash ? g.flash.map(k => frames[k]) : g.frames.map(k => frames[k]),
      shadowTex: g.shadow ? g.shadow.map(k => frames[k]) : null,
    };
  }
  return { dir, groups, ground: new Texture({ source: groundSource }), atlasSource };
}

// ---------- procedural soft textures (canvas, so no network) ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return Texture.from(c);
}

function radial(ctx, w, h, stops) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.min(w, h) / 2);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function makeFxTextures() {
  return {
    // soft white falloff, used for lights and glows (tinted in code)
    light: canvasTex(128, 128, (c, w, h) => radial(c, w, h, [
      [0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.72)'], [0.55, 'rgba(255,255,255,0.28)'],
      [0.8, 'rgba(255,255,255,0.07)'], [1, 'rgba(255,255,255,0)']])),
    glow: canvasTex(64, 64, (c, w, h) => radial(c, w, h, [
      [0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']])),
    spark: canvasTex(16, 16, (c, w, h) => radial(c, w, h, [
      [0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']])),
    blob: canvasTex(64, 32, (c, w, h) => {
      c.scale(1, 0.5);
      radial(c, w, h * 2, [[0, 'rgba(0,0,0,0.9)'], [0.55, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]);
    }),
    puff: canvasTex(64, 64, (c, w, h) => radial(c, w, h, [
      [0, 'rgba(255,255,255,0.75)'], [0.45, 'rgba(255,255,255,0.4)'], [0.75, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']])),
    // inked cartoon puff for style A: cream lobes with a dark ink outline
    ink: canvasTex(64, 64, (c) => {
      const lobes = [[32, 36, 15], [21, 30, 11], [43, 29, 12], [32, 22, 11]];
      c.fillStyle = '#2b2119';
      for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r + 3, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#efe4cc';
      for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = 'rgba(190,170,140,0.6)';
      c.beginPath(); c.arc(34, 40, 9, 0, Math.PI * 2); c.fill();
    }),
    ring: canvasTex(256, 256, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0.0, 'rgba(255,255,255,0)');
      g.addColorStop(0.72, 'rgba(255,255,255,0)');
      g.addColorStop(0.86, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.93, 'rgba(255,255,255,0.35)');
      g.addColorStop(1.0, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }),
    scorch: canvasTex(128, 128, (c, w, h) => {
      radial(c, w, h, [[0, 'rgba(20,12,8,0.95)'], [0.45, 'rgba(30,18,10,0.7)'], [0.8, 'rgba(40,25,15,0.2)'], [1, 'rgba(40,25,15,0)']]);
      // a few deterministic radial streaks
      c.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 14; i++) {
        const a = i * 2.39996;
        c.beginPath();
        c.moveTo(w / 2 + Math.cos(a) * w * 0.3, h / 2 + Math.sin(a) * h * 0.3);
        c.lineTo(w / 2 + Math.cos(a + 0.2) * w * 0.5, h / 2 + Math.sin(a + 0.2) * h * 0.5);
        c.lineTo(w / 2 + Math.cos(a - 0.2) * w * 0.5, h / 2 + Math.sin(a - 0.2) * h * 0.5);
        c.fillStyle = 'rgba(0,0,0,0.6)';
        c.fill();
      }
    }),
    streak: canvasTex(128, 16, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.85, 'rgba(255,255,255,0.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); c.fill();
    }),
    star: canvasTex(64, 64, (c, w, h) => {
      radial(c, w, h, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,0.4)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      c.beginPath(); c.ellipse(w / 2, h / 2, w / 2, 2.2, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(w / 2, h / 2, 2.2, h / 2, 0, 0, Math.PI * 2); c.fill();
    }),
  };
}

// ---------- Blender knight frame sets (assets/BL/<set>/atlas.json + page_<i>.png), packed by tools/pack_knight.py ----------
// Returns null when the set is not packed. Each frame: tex + anchor (ground point under the saddle) in texture px,
// and a pre-squashed cast-shadow silhouette with its own anchor. texScale = logical px per texture px.
export async function loadBL(set) {
  const base = `./assets/BL/${set}/`;
  let meta;
  try { meta = await fetchJson(base + 'atlas.json'); } catch (e) { console.info(`assets/BL/${set} not packed`); return null; }
  const imgs = await Promise.all(meta.pages.map(p => loadImage(base + p)));
  const srcs = imgs.map(img => new ImageSource({ resource: img, autoGenerateMipmaps: true, scaleMode: 'linear' }));
  const T = (r) => new Texture({ source: srcs[r.p], frame: new Rectangle(r.x, r.y, r.w, r.h) });
  const dirs = meta.dirs.map(d => {
    const out = [];
    for (let i = 0; i < meta.frames; i++) {
      const r = meta.f[`${d}_${String(i).padStart(2, '0')}`];
      out.push({ tex: T(r), ax: r.ax / r.w, ay: r.ay / r.h, stex: T(r.s), sax: r.s.ax / r.s.w, say: r.s.ay / r.s.h, opaqueH: r.opaqueH, opaqueW: r.opaqueW });
    }
    return out;
  });
  return { set, anim: meta.anim, elev: meta.elev, frames: meta.frames, dirNames: meta.dirs, dirs, texScale: meta.texScale, dispScale: meta.dispScale };
}

export async function loadBLIndex() {
  try { return await fetchJson('./assets/BL/index.json'); } catch (e) { return { sets: {} }; }
}
