// Per-style look presets. Every number here is safe to tune.
// URL overrides: ?style=A|ACE  ?fx=none,shadows,lightmap,-embers ...  (see applyFxOverride)

// On-screen sizes in logical px at the 1280x720 view (measured on the art's opaque area).
export const SIZES = {
  knight: 128, raider: 78, hound: 54, ogre: 165, explosion: 300,
  axe: 64, arrow: 58, gem: 26, coin: 20, chest: 54,
};

const COMMON = {
  sizes: SIZES,
  groundScale: 1.1,   // ground drawn near native resolution; the world is the ground mirror-tiled 2x2
  // blob shadow under every figure (soft dark ellipse)
  blob: true, blobAlpha: 0.34,
  // cast silhouette shadows (ACE)
  shadows: false, castAlpha: 0.45, castSquash: 0.62, castSkew: 0.75, contactAlpha: 0.5,  // shadow ~0.62x figure height, down-right; silhouettes are pre-blurred per frame by pack_atlas.py
  // half-resolution multiplied light map (ACE)
  lightmap: false, ambient: [0.84, 0.78, 0.69],   // warm sun tint; luminance a touch above 0.80/0.76/0.72
  lightAxe: { radius: 175, color: [1.0, 0.55, 0.22], intensity: 0.75 },
  lightArrow: { radius: 105, color: [1.0, 0.6, 0.25], intensity: 0.6 },
  lightExplosion: { radius: 430, color: [1.0, 0.58, 0.24], intensity: 1.0 },
  lightGem: { radius: 48, intensity: 0.5 },
  lightCoin: { radius: 34, intensity: 0.35 },
  // additive glow on fire (both styles, strength differs)
  glow: true, glowAxe: 0.28, glowAxeSize: 0.85, glowTrail: 0.8, trailSize: 0.9, glowArrow: 0.7, glowExplosion: 0.65, ring: 0.75,
  spill: 0.0,          // large faint warm halo around fire (fakes overbright light on the ground)
  gemGlow: 0.0,        // tiny additive halo per gem
  glint: 0.9,          // occasional sparkle on pickups
  deathBurst: true,    // A: inked puffs; ACE: smoke + embers
  puffStyle: 'ink',
  axeSpin: 8.5,
  embers: false, emberRate: 0.22,
  smoke: false,
  dust: true, dustAlpha: 0.35, dustTint: 0xb39773,
  scorch: 0.62,
  boomSpill: 0.0,
  boomDur: 0.5,        // s, explosion animation (A: short and clean)
  shake: 7,
};

export const STYLES = {
  A: {
    ...COMMON,
    key: 'A', label: 'A', title: 'Flat inked 2D', art: 'A',
  },
  ACE: {
    ...COMMON,
    key: 'ACE', label: 'ACE1', title: 'Lit world', art: 'ACE',
    blob: false,
    shadows: true,
    lightmap: true,
    glowAxe: 0.34, glowAxeSize: 0.9, glowTrail: 0.8, trailSize: 1.0, glowArrow: 0.85, glowExplosion: 0.8,
    spill: 0.16, boomSpill: 0.55, boomDur: 0.7,
    puffStyle: 'smoke',
    dustTint: 0xa88d6a,
    gemGlow: 0.35,
    embers: true,
    smoke: true,
  },
};
// ACE2: the ACE1 figures and effects on a brighter field. The ground picture is brightened offline
// (no runtime cost) and the ambient is lifted, so fire still has room to light the ground and figures.
STYLES.ACE2 = {
  ...STYLES.ACE,
  key: 'ACE2', label: 'ACE2', title: 'Lit world, bright',
  groundFile: 'ground_bright.jpg',
  ambient: [0.90, 0.875, 0.82],
  castAlpha: 0.5,
  spill: 0.2, boomSpill: 0.6,
};

const FX_KEYS = ['shadows', 'blob', 'lightmap', 'embers', 'smoke', 'dust', 'glow', 'spill', 'gemGlow', 'glint', 'deathBurst', 'scorch', 'shake'];
const NUMERIC_OFF = { spill: 0, gemGlow: 0, glint: 0, scorch: 0, shake: 0 };

// ?fx=none,shadows,lightmap  -> only those on.   ?fx=-lightmap,-embers -> turn those off.
export function applyFxOverride(style, fxParam) {
  if (!fxParam) return style;
  const s = { ...style };
  for (const raw of fxParam.split(',').map(t => t.trim()).filter(Boolean)) {
    if (raw === 'none') {
      for (const k of FX_KEYS) s[k] = k in NUMERIC_OFF ? 0 : false;
      continue;
    }
    const off = raw.startsWith('-');
    const k = off ? raw.slice(1) : raw;
    if (!FX_KEYS.includes(k)) { console.info('unknown fx', k); continue; }
    if (k in NUMERIC_OFF) s[k] = off ? 0 : (style[k] || COMMON[k] || STYLES.ACE[k]);
    else s[k] = !off;
  }
  return s;
}

export function resolveStyle(name) {
  const n = (name || 'ACE2').toUpperCase(); // Blender test copy: ACE2 by default
  if (n === 'ACE' || n === 'ACE1') return STYLES.ACE;
  return STYLES[n] || STYLES.A;
}
