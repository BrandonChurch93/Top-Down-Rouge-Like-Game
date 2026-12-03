// The dev page of the big painted bodies (index.html): the game itself, made as src/app/main.ts makes it
// (createGame in the driven drive, the capture's calls on window.showcase), so a replay of replays/ plays here
// step for step as in the built site and the picture is the game's own scene and interface. What the page adds
// is what the built site does not do yet on this branch: it names the painted bodies (`installBodies()`, which
// names the big ones after the regulars, and `installBig()`, the pack's own door) and enters the packs made of
// assets-src/ under out/work/. The page reads no clock. On `window.bigDev`:
//   load(base)    the painters named, the packs entered;
//   says(mode)    who tells the giant its moment: 'item' (the scene's item alone, as the built site has it
//                 today: entry, walk, rest, opening, flinch, death), 'rules' (the page hands the painter the
//                 fight's own state of the rules, state.boss.own: its phase, the tick it ends, its attack and
//                 whether the first loop's extra tell runs; what the scene's item is asked to carry) or 'off'
//                 (the line is taken out: the scene's stand-in shows);
//   fight()       what the rules say of the fight now;
//   strip(...)    one body alone on a flat ground, drawn by the same painter through a sink of the page's own.
// Nothing here is in the built site, and nothing here is a number of the game: the page's own choices are named.
import { Application, Container, Sprite } from 'pixi.js';
import { createGame } from '../../../../app/game';
import type { AppGame } from '../../../../app/game';
import { installGameInterface } from '../../../../capture/game-interface';
import type { GameCalls } from '../../../../capture/game-interface';
import type { WorldItem, WorldSink } from '../../../../contracts/world';
import { FLAG, enter, entered, frame, frameInfo, paint, unregister } from '../../../index';
import { installBodies } from '../../index';
import { BODIES, GIANT_BOAR_PART, OGRE_PART, attackOf, bigMomentOf, bigPainter, deathTicks, giantBody, installBig, ogreBody } from '../index';
import type { BigBody, BigMoment } from '../index';
import { partKeys } from '../plan';
import type { PartName } from '../plan';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const game = createGame({ canvas, drive: 'driven' }) as AppGame;
const calls: GameCalls = installGameInterface(game, { canvas, base: { ready: game.ready, info: () => ({ page: 'big bodies dev' }) } });

/** The big bodies the page can show; the one shown is picked by its id (`pick`), the giant until then. */
const ALL: readonly BigBody[] = [giantBody(GIANT_BOAR_PART), ogreBody(OGRE_PART)];
let GIANT: BigBody = ALL[0]!;
let LINE = BODIES.find((b) => b.look === GIANT.id)!;

/** What the page says of the body it shows. */
function info(): Record<string, unknown> {
  return {
    id: GIANT.id, part: GIANT.part, radiusL: GIANT.radiusL, shadowShare: GIANT.shadowShare, deathTicks: deathTicks(GIANT.clips),
    attacks: GIANT.clips.attacks.map((a) => ({ names: a.names, tell: a.tell.ticks, tellKeys: [...a.tell.starts], strike: a.strike.ticks, strikeKeys: [...a.strike.starts], recovery: a.recovery.ticks })),
    own: Object.entries(GIANT.clips.own ?? {}).map(([state, o]) => ({ state, prefix: o.prefix, ticks: o.clip.ticks, keys: [...o.clip.starts] })),
    first: attackOf(GIANT.clips, undefined)?.names[0],
    times: GIANT.clips.times,
  };
}

/** Show the body of this id from now on (the id of the data, the item's `look`). Every other keeps the scene's own painter. */
function pick(look: string): Record<string, unknown> {
  const body = ALL.find((b) => b.id === look);
  if (!body) throw new Error(`The page holds no big body "${look}"`);
  says('item');
  GIANT = body;
  LINE = BODIES.find((b) => b.look === body.id)!;
  return info();
}

async function load(base: string): Promise<{ named: number; big: number; entered: string[] }> {
  await game.ready;
  const named = installBodies();
  const big = installBig();
  const packs = ['common', ...new Set(BODIES.map((b) => b.pack))];
  for (const name of packs) await enter(name, base);
  return { named, big, entered: packs.filter((n) => entered(n)) };
}

/** The fight's own state of the rules, as plain data. */
function own(): { enemyId: number; stage: string; phase: string; until: number; attack: string; loop: number; step: number; rose: boolean } | null {
  const fight = calls.gameState()?.boss ?? null;
  if (fight === null) return null;
  const o = fight.own as { phase?: string; until?: number; attack?: string; loop?: number; step?: number; rose?: boolean };
  return { enemyId: fight.enemyId, stage: fight.stage, phase: o.phase ?? '', until: o.until ?? 0, attack: o.attack ?? '', loop: o.loop ?? 0, step: o.step ?? 0, rose: o.rose === true };
}

/** The moment of the fight's body as the rules say it: what the scene's item is asked to carry. */
function fromRules(item: WorldItem): BigMoment {
  const at = bigMomentOf(item, FLAG.open), f = own();
  if (f === null || f.stage !== 'fight' || f.enemyId !== item.id || item.deadAt !== undefined) return at;
  return { ...at, state: f.phase, until: f.until, card: f.attack === '' ? undefined : f.attack, first: f.loop === 0 && !f.rose };
}

let asked = 0;
function says(mode: 'off' | 'item' | 'rules'): void {
  if (mode === 'off') { unregister('enemy', LINE.look, LINE.form); return; }
  const painter = mode === 'rules' ? bigPainter(GIANT, frameInfo, fromRules) : LINE.painter(frameInfo);
  paint(LINE.pack, 'enemy', LINE.look, LINE.form, (item, sink) => { asked += 1; painter(item, sink); });
}

/** What the rules say of the fight and of its body now, and where the body stands in the window, in pixels. */
function fight(): Record<string, unknown> | null {
  const state = calls.gameState();
  const f = own();
  if (!state || f === null) return null;
  const e = state.enemies.find((x) => x.id === f.enemyId) ?? null;
  const v = state.view;
  return {
    ...f, tick: state.clock.tick, warningUntil: state.boss!.warningUntil, open: state.boss!.open,
    body: e ? { id: e.body, form: e.form, x: e.pos.x, y: e.pos.y, radius: e.radius, health: e.hp } : null,
    view: { x: v.x, y: v.y, w: v.w, h: v.h }, asked,
  };
}

// ---- the strip: the body alone, through the same painter and a sink of the page's own ----
let app: Application | null = null;
const row = new Container();

/** One figure of a strip: the moment handed to the painter, the tick it is drawn at, and whether the flash is on. */
export interface StripMoment { at: Partial<BigMoment>; now: number; flash?: boolean; label: string }

/** Every key of the body at the middle of its time, clip by clip: the page's own list for the proof. */
function moments(): StripMoment[] {
  const c = GIANT.clips, out: StripMoment[] = [];
  /** A tick far from 0, so that no time before it is under 0; the page's own. */
  const base = 100000;
  const mids = (starts: readonly number[], total: number) => starts.map((s, k) => (s + (k + 1 < starts.length ? starts[k + 1]! : total)) / 2);
  mids(c.entry.starts, c.entry.ticks).forEach((t, k) => out.push({ at: { state: 'entry', until: base + c.entry.ticks }, now: base + t, label: `entry ${k + 1}` }));
  mids(c.move.starts, c.move.ticks).forEach((t, k) => out.push({ at: { state: 'approach' }, now: t, label: `walk ${k + 1}` }));
  mids(c.rest.starts, c.rest.ticks).forEach((t, k) => out.push({ at: { state: 'rest', until: base + c.rest.ticks }, now: base + t, label: `rest ${k + 1}` }));
  out.push({ at: { state: 'opening' }, now: base, label: 'opening' });
  mids(c.flinch.starts, c.flinch.ticks).forEach((t, k) => out.push({ at: { state: 'rest', until: base + c.rest.ticks, hitAt: base }, now: base + t, flash: k === 0, label: `flinch ${k + 1}` }));
  for (const a of c.attacks) {
    const name = a.names[a.names.length - 1]!;
    mids(a.tell.starts, a.tell.ticks).forEach((t, k) => out.push({ at: { state: 'tell', until: base + a.tell.ticks, card: a.names[0] }, now: base + t, label: `${name}, tell ${k + 1}` }));
    mids(a.strike.starts, a.strike.ticks).forEach((t, k) => out.push({ at: { state: 'strike', until: base + a.strike.ticks, card: a.names[0] }, now: base + t, label: `${name}, strike ${k + 1}` }));
    mids(a.recovery.starts, a.recovery.ticks).forEach((t, k) => out.push({ at: { state: 'recovery', until: base + a.recovery.ticks, card: a.names[0] }, now: base + t, label: `${name}, recovery ${k + 1}` }));
  }
  for (const [state, o] of Object.entries(c.own ?? {})) {
    mids(o.clip.starts, o.clip.ticks).forEach((t, k) => out.push({ at: { state, until: base + o.clip.ticks }, now: base + t, label: `${o.prefix} ${k + 1}` }));
  }
  const t = c.times;
  for (let k = 0; k < c.deathKeys; k++) out.push({ at: { deadAt: base }, now: base + t.deathHitstop + (k + 0.5) * t.deathKey, label: `death ${k + 1}` });
  out.push({ at: { deadAt: base }, now: base + t.deathHitstop + (c.deathKeys * t.deathKey + t.deathFall) / 2, label: 'death, fading' });
  return out;
}

/**
 * Draw the moments in rows of `perRow` at `px` pixels a L, enlarged `zoom` times (nearest pixel, so the game's
 * own pixels show), on a ground of one colour. Gives the PNG's data address, its size and the frames laid.
 */
async function strip(list: StripMoment[], px: number, zoom: number, ground: number, perRow: number, facing: 1 | -1 = 1): Promise<{ url: string; width: number; height: number; frames: string[]; cellW: number; cellH: number }> {
  // The room a figure gets, in L, and where its feet stand in it: the reach of the body's own frames about their
  // foot point, as the pack holds them, with a margin of the page's own.
  const MARGIN = 0.15;
  let up = 0, down = 0, side = 0;
  for (const [clip, count] of Object.entries(partKeys(GIANT.part as PartName).clips)) {
    for (let k = 1; k <= count; k++) {
      const f = frameInfo(`${GIANT.part}/${clip}-${k}`);
      if (!f) continue;
      up = Math.max(up, f.hL * f.ay); down = Math.max(down, f.hL * (1 - f.ay));
      side = Math.max(side, f.wL * f.ax, f.wL * (1 - f.ax));
    }
  }
  const CELL_W = 2 * (side + MARGIN), CELL_H = up + down + 2 * MARGIN, FOOT = (up + MARGIN) / CELL_H;
  const rows = Math.ceil(list.length / perRow);
  const w = Math.ceil(Math.min(perRow, list.length) * CELL_W * px), h = Math.ceil(rows * CELL_H * px);
  const alone = document.getElementById('strip') as HTMLCanvasElement;
  if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
  app.renderer.resize(w, h);
  app.renderer.background.color = ground;
  row.removeChildren().forEach((c) => c.destroy());
  const frames: string[] = [];
  list.forEach((m, i) => {
    const sink: WorldSink = {
      now: m.now,
      add: () => { /* a painted body lays no shape */ },
      picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5) => {
        const t = frame(name);
        if (!t) return;
        const s = new Sprite(t);
        s.anchor.set(ax, ay);
        s.position.set(x * px, y * px);
        s.scale.set((sx * px) / t.width, (sy * px) / t.height);
        s.rotation = rot;
        s.tint = tint;
        s.alpha = alpha;
        row.addChild(s);
        if (!name.includes('/edge-') && !name.includes('/flash-') && !name.includes('shadow')) frames.push(name);
      },
    };
    const item = { kind: 'enemy', id: 0, x: ((i % perRow) + 0.5) * CELL_W, y: (Math.floor(i / perRow) + FOOT) * CELL_H, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: GIANT.id, form: LINE.form, t: 0, value: 1, flags: m.flash ? FLAG.flash : 0 } as WorldItem;
    bigPainter(GIANT, frameInfo, () => ({ id: 0, open: false, ...m.at }))(item, sink);
  });
  app.renderer.render(app.stage);
  const cell = { cellW: CELL_W * px * zoom, cellH: CELL_H * px * zoom };
  if (zoom === 1) return { url: alone.toDataURL('image/png'), width: w, height: h, frames, ...cell };
  const big = document.createElement('canvas');
  big.width = w * zoom; big.height = h * zoom;
  const c = big.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.drawImage(alone, 0, 0, w * zoom, h * zoom);
  return { url: big.toDataURL('image/png'), width: w * zoom, height: h * zoom, frames, ...cell };
}

const bigDev = {
  load, says, fight, strip, moments, pick, info,
  /** The body shown, as the page first holds it (the giant); `info()` says the one picked since. */
  giant: info(),
};

declare global {
  interface Window { bigDev: typeof bigDev }
}
window.bigDev = bigDev;
