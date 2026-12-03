// The dev page of the painted bodies (index.html). It is the dev page of a level's scene (the same canvas,
// the same real run, the same `window.sceneDev`), and on top of it `window.bodiesDev`:
//   load()        reads the packs that the sheets' packer made of assets-src/ (out/work/bodies/pack/) and
//                 makes a texture a frame; the game itself will do this through `enter(pack)`;
//   paint(mode)   names the Boar Raider's painter in the register: 'off', 'on' (what the rules say today:
//                 he walks, and flashes when hit) or 'hook' (the page itself says when each boar plays the
//                 Hook, on the card's times, until R7 of kit/REQUESTS.md brings the state from the rules);
//   strip(...)    the body alone on a flat ground, drawn by the same painter through a sink of the page's own:
//                 one figure a moment asked.
// Nothing here is in the built site, and nothing here is a number of the game: the page's own choices are named.
import { Application, Assets, Container, Rectangle, Sprite, Texture } from 'pixi.js';
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { enemyAttackNumber } from '../../../data/index';
import { setFrameSource } from '../../../scenes/level/view';
import '../../../scenes/level/dev/dev';
import { ticksOf } from '../../../sim/contract/ticks';
import { register, unregister } from '../../index';
import { attackAt, clipsOf } from '../clip';
import type { Moment } from '../clip';
import { PAINTED } from '../index';
import { bodyOfPlan } from '../plan';
import type { FrameBook, FrameFacts } from '../regular';
import { regularBody, regularPainter } from '../regular';

interface PackFrame extends FrameFacts { sheet: number; x: number; y: number; w: number; h: number }
interface Pack { pack: string; pxPerL: number; sheets: { file: string }[]; frames: Record<string, PackFrame> }

/** Where the packer was told to write (still.mjs runs it first); the packs the bodies read. */
const PACK_BASE = '/out/work/bodies/pack/';
const PACKS = ['la1', 'common'];
const BOAR = PAINTED[0]!;

const facts = new Map<string, FrameFacts>();
const textures = new Map<string, Texture>();
let pxPerL = 0;
const book: FrameBook = (name) => facts.get(name) ?? null;

async function load(): Promise<{ frames: number; pxPerL: number }> {
  for (const name of PACKS) {
    const json = (await (await fetch(`${PACK_BASE}${name}/pack.json`)).json()) as Pack;
    pxPerL = json.pxPerL;
    const sheets: Texture[] = [];
    for (const s of json.sheets) sheets.push((await Assets.load(`${PACK_BASE}${name}/${s.file}`)) as Texture);
    for (const [frame, f] of Object.entries(json.frames)) {
      facts.set(frame, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
      textures.set(frame, new Texture({ source: sheets[f.sheet]!.source, frame: new Rectangle(f.x, f.y, f.w, f.h) }));
    }
  }
  return { frames: facts.size, pxPerL };
}

const body = regularBody(BOAR.id, BOAR.part);
const real = regularPainter(body, book);
const hook = clipsOf(bodyOfPlan(BOAR.id)).attacks.values().next().value!;
/** The Hook from its tell to the end of its cooldown, in ticks: the card's own times (src/data). */
const CYCLE = hook.times.tell + hook.times.strike + hook.times.recovery + ticksOf(enemyAttackNumber(hook.times.card, 'cooldown_s'));
/** The page's own: how far apart two boars of neighbouring ids begin their Hook, as a share of the cycle. */
const APART = 0.381966;

/** The moment the page says a boar is in, where the rules do not say yet: a Hook every cycle, each boar apart by its id. */
function hookMoment(id: number, now: number): Partial<Moment> {
  const t = (((now + id * APART * CYCLE) % CYCLE) + CYCLE) % CYCLE;
  const a = attackAt(hook, t);
  return a.state === 'move' ? {} : { state: a.state, until: now + a.left, card: hook.card };
}
const hooking: WorldPainter = (it, s) => real({ ...it, ...hookMoment(it.id, s.now ?? 0) } as WorldItem, s);
let asked = 0;
const counted = (p: WorldPainter): WorldPainter => (it, s) => { asked++; p(it, s); };

function paint(mode: 'off' | 'on' | 'hook'): void {
  unregister('enemy', BOAR.id, 'regular');
  setFrameSource(null);
  if (mode === 'off') return;
  setFrameSource((name) => textures.get(name) ?? null);
  register('enemy', BOAR.id, 'regular', counted(mode === 'hook' ? hooking : real));
}

// ---- the strip: the body alone, through the same painter and a sink of the page's own ----
let app: Application | null = null;
const row = new Container();

/** One moment of the strip: a tick of the Hook from its tell's start, or a named moment of another clip. */
type StripMoment = { hook: number } | { walk: number } | { idle: number } | { arrival: number } | { hit: number } | { death: number };

function momentOf(m: StripMoment): { at: Partial<Moment>; now: number; flash: boolean } {
  const base = 1000 * CYCLE;
  if ('hook' in m) { const a = attackAt(hook, m.hook); return { at: a.state === 'move' ? {} : { state: a.state, until: base + m.hook + a.left, card: hook.card }, now: base + m.hook, flash: false }; }
  if ('walk' in m) return { at: {}, now: m.walk, flash: false };
  if ('idle' in m) return { at: { speed: 0 }, now: m.idle, flash: false };
  if ('arrival' in m) return { at: { since: base }, now: base + m.arrival, flash: false };
  if ('hit' in m) return { at: { hitAt: base }, now: base + m.hit, flash: m.hit < body.clips.motion.flashTicks };
  return { at: { deadAt: base }, now: base + m.death, flash: false };
}

/**
 * Draw the moments in a row at `px` pixels a L, enlarged `zoom` times (nearest pixel, so the game's own pixels
 * show), on a ground of one colour. Gives the PNG's data address and its size.
 */
async function strip(moments: StripMoment[], px: number, zoom: number, ground: number, facing: 1 | -1 = 1): Promise<{ url: string; width: number; height: number; frames: string[] }> {
  /** The page's own: the room a figure gets, in L (the keys' canvas is about one L wide). */
  const CELL_W = 1.1, CELL_H = 1.0, FOOT = 0.82;
  const w = Math.ceil(moments.length * CELL_W * px), h = Math.ceil(CELL_H * px);
  const canvas = document.getElementById('strip') as HTMLCanvasElement;
  if (!app) { app = new Application(); await app.init({ canvas, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
  app.renderer.resize(w, h);
  app.renderer.background.color = ground;
  row.removeChildren().forEach((c) => c.destroy());
  const frames: string[] = [];
  moments.forEach((m, i) => {
    const { at, now, flash } = momentOf(m);
    const sink: WorldSink = {
      now,
      add: () => { /* a painted body lays no shape */ },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5) => {
        const t = textures.get(frame);
        if (!t) return;
        const s = new Sprite(t);
        s.anchor.set(ax, ay);
        s.position.set(x * px, y * px);
        s.scale.set((sx * px) / t.width, (sy * px) / t.height);
        s.rotation = rot;
        s.tint = tint;
        s.alpha = alpha;
        row.addChild(s);
        if (!frame.includes('/edge-') && !frame.includes('/flash-') && !frame.includes('shadow')) frames.push(frame);
      },
    };
    const item = { kind: 'enemy', id: 0, x: (i + 0.5) * CELL_W, y: FOOT * CELL_H, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: BOAR.id, form: 'regular', t: 0, value: 1, flags: flash ? 1 : 0, ...at } as WorldItem;
    real(item, sink);
  });
  app.renderer.render(app.stage);
  if (zoom === 1) return { url: canvas.toDataURL('image/png'), width: w, height: h, frames };
  const big = document.createElement('canvas');
  big.width = w * zoom; big.height = h * zoom;
  const c = big.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.drawImage(canvas, 0, 0, w * zoom, h * zoom);
  return { url: big.toDataURL('image/png'), width: w * zoom, height: h * zoom, frames };
}

const bodiesDev = {
  load, paint, strip,
  body: BOAR.id,
  hook: { card: hook.card, tell: hook.times.tell, strike: hook.times.strike, recovery: hook.times.recovery, cycle: CYCLE, keys: { windup: [...hook.windup.starts], strike: [...hook.strike.starts], recovery: [...hook.recovery.starts] } },
  clips: { move: body.clips.move.ticks, idle: body.clips.idle.ticks, arrival: body.clips.arrival.ticks, hit: body.clips.hit.ticks, death: body.clips.death.ticks },
  /** How many times the painter was asked since the last call of this. */
  asked(): number { const n = asked; asked = 0; return n; },
};

declare global {
  interface Window { bodiesDev: typeof bodiesDev }
}
window.bodiesDev = bodiesDev;
