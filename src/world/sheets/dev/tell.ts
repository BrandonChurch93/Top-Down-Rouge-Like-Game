// A body's tell through the door: the watch laid over the level page (level.ts, untouched). It reads nothing of
// the rules' state: it stands between the scene and the painter the register answers with, and keeps what the
// scene's item said (kit/REQUESTS.md R7, R19: `state`, `stateSince`, `until`, `card`) and which frames the
// painter laid for it. So a picture of a tell is proof of the whole way: the rules write `Enemy.act`, the scene
// copies it into the item, the bodies' painter picks the card's keys by it. On a tree whose scene does not say
// what a body does, every body is seen with no state and `find` answers null.
// The camera is read the same way: the ground's item lies at the camera's middle, and the sink says the length
// of a device pixel. The page reads no clock. No part of the built site.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { lookFor, register } from '../../index';

/** The item with the words of R7 and R19, absent on a tree whose contract does not hold them yet. */
type Told = WorldItem & { readonly state?: string | undefined; readonly stateSince?: number | undefined; readonly until?: number | undefined; readonly card?: string | undefined };

export interface Seen {
  id: number; form: string; state: string | null; stateSince: number | null; until: number | null; card: string | null;
  /** The item's place and radius in L, and the same in pixels of the window (null before a ground was seen). */
  x: number; y: number; size: number; facing: number; px: number | null; py: number | null; rPx: number | null;
  /** The share of the state that is spent at this picture, 0 to 1; null where the item names no ticks. */
  share: number | null;
  frames: string[];
}

let seen = new Map<number, Seen>();
let cam: { x: number; y: number; pixelL: number; now: number } | null = null;
/** Where the knight's item lay at the last picture, in L: a teller under him is no picture of a tell. */
let knight: { x: number; y: number } | null = null;
/**
 * The one body left out of the next pictures, null for none: its painter is not called, so nothing of it is
 * drawn and every other body is drawn as before (drawing reads the state and changes nothing). The pixels that
 * differ between a still with it and a still without it are where that body is DRAWN: its place measured on
 * the stills themselves, not read from the item it was handed (the lead's rule of Dec 3, 2026, 11:34 PM MT).
 */
let left: number | null = null;

/** The sink the painter is handed: the scene's own, with the names of the pictures laid kept on the way. */
function listening(sink: WorldSink, frames: string[]): WorldSink {
  return new Proxy(sink, {
    get(target, prop) {
      if (prop === 'picture') return (frame: string, ...rest: unknown[]) => { frames.push(frame); (target.picture as (...a: unknown[]) => void)(frame, ...rest); };
      const v = Reflect.get(target, prop) as unknown;
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
}

function watching(painter: WorldPainter): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const it = item as Told;
    const now = sink.now ?? 0;
    const whole = it.until !== undefined && it.stateSince !== undefined ? it.until - it.stateSince : 0;
    const s: Seen = {
      id: it.id, form: it.form, state: it.state ?? null, stateSince: it.stateSince ?? null, until: it.until ?? null, card: it.card ?? null,
      x: it.x, y: it.y, size: it.size, facing: it.facing, px: null, py: null, rPx: null,
      share: whole > 0 && it.stateSince !== undefined ? (now - it.stateSince) / whole : null, frames: [],
    };
    seen.set(it.id, s);
    if (it.id === left) return;
    painter(item, listening(sink, s.frames));
  };
}

/** The frame of the body itself among those laid for it: not its shadow, its outline pair, its flash, its head's layer. */
// An elite's body is laid as a pair (`nohead-<clip>-n` under `head-<clip>-n`, its crest's) over a ring of its
// flash frames (the Veteran ring), so it has no whole frame: its own frame is then the body without the head.
const ownFrame = (b: Seen): string => b.frames.find((f) => !/shadow|\/(edge|rim|flash|head|nohead)-/.test(f)) ?? b.frames.find((f) => /\/nohead-/.test(f) && !/\/flash-/.test(f)) ?? '';
/** Flashed white by a hit: the last frame laid for the body, the one on top, is a flash frame (an elite's ring lies under its body). */
const flashed = (b: Seen): boolean => /\/flash-/.test(b.frames[b.frames.length - 1] ?? '');
/** The clip of a frame `<part>/<clip>-<n>`. */
const clipOf = (frame: string): string => (frame.split('/').pop() ?? '').replace(/-\d+$/, '').replace(/^nohead-/, '');

const sheetsTell = {
  /** Why the last `find` gave up, null where it found: the run's end (`runOver`), the page's step cap, or the clock asked for; and how many bodies of the teller's form were seen at its looks. */
  stopped: null as { end: string; tick: number; clockS: number; tellerForm: string; ofForm: number; why: { said: number; inside: number; spent: number; unflashed: number; away: number; clear: number; walker: number; frames: string[]; moving: number; walkClip: number; walkIn: number; walked: number; clips: string[]; states: string[] } } | null,
  /**
   * Stand between the scene and the painters of `look` in each of `forms`, and the ground's of the first of
   * `grounds` that has one. After the door has entered: before it there is no painter to stand before.
   */
  watch(look: string, forms: readonly string[], grounds: readonly string[]): { forms: string[]; ground: string | null } {
    const got: string[] = [];
    for (const form of forms) {
      const p = lookFor('enemy', look, form);
      if (!p) continue;
      register('enemy', look, form, watching(p));
      got.push(form);
    }
    let ground: string | null = null;
    for (const g of grounds) {
      const p = lookFor('ground', g, '');
      if (!p) continue;
      register('ground', g, '', (item, sink) => { cam = { x: item.x, y: item.y, pixelL: sink.pixelL ?? 0, now: sink.now ?? 0 }; p(item, sink); });
      ground = g;
      break;
    }
    // the knight, so that a teller he covers is passed by (his item names no look and no form)
    const k = lookFor('rider', '', '');
    if (k) register('rider', '', '', (item, sink) => { knight = { x: item.x, y: item.y }; k(item, sink); });
    return { forms: got, ground };
  },
  /** The rules' steps a second (src/data, by name): a tick of the ride in seconds of the rules' clock. */
  hz(): number { return settingNumber('sim_step_hz'); },
  /** Leave the body `id` out of the pictures drawn from now on (null: draw every body again). */
  leaveOut(id: number | null): void { left = id; },
  /** One picture drawn (the draw's `alpha`), and every watched body of it, its place in pixels of the window. */
  ownFrame, clipOf,
  look(alpha: number): { now: number; bodies: Seen[] } {
    seen = new Map(); cam = null; knight = null;
    window.sheetsLevel.show(alpha);
    const { width, height } = window.sheetsLevel;
    const bodies = [...seen.values()];
    if (cam !== null) {
      const c = cam as { x: number; y: number; pixelL: number; now: number };
      if (c.pixelL > 0) for (const b of bodies) { b.px = width / 2 + (b.x - c.x) / c.pixelL; b.py = height / 2 + (b.y - c.y) / c.pixelL; b.rPx = b.size / c.pixelL; }
    }
    return { now: cam === null ? 0 : (cam as { now: number }).now, bodies };
  },
  /**
   * Ride on, `stride` ticks a look, until a watched body is in the state `state` with at least `share` of it
   * spent, wholly in the window, and another walks (its own frame is of the clip `walk`) wholly in the window too, the
   * two not over one another, the teller not flashed by a hit and at least `clearRadii` of its radii from the
   * knight; the `skip` first such moments are passed by. With `self` the walker is the teller itself at the last
   * earlier look where it walked whole in the window (`walkTick`): for a body that is one alone. Null where the rules' clock passes
   * `toSeconds` first. The margins are in the bodies' own radii: a framing of this page, no number of the game.
   */
  find(state: string, walk: string, share: number, toSeconds: number, stride: number, skip: number, alpha: number, clearRadii: number, tellerForm = '', only: readonly (readonly [number, number])[] | null = null, self = false, cardHas = '', marginRadii = 6, movingToo: readonly string[] = []): { tick: number; now: number; teller: Seen; walker: Seen; tellers: number; walkers: number; walkTick: number | null; others: number[] } | null {
    const hz = settingNumber('sim_step_hz');
    const { width, height } = window.sheetsLevel;
    // `marginRadii`: a body is whole in the window this many of its own radii from every side (a large body: fewer)
    const MARGIN = marginRadii, APART = 5, CLEAR = clearRadii;
    const inside = (b: Seen): boolean => b.px !== null && b.py !== null && b.rPx !== null && b.px > MARGIN * b.rPx && b.px < width - MARGIN * b.rPx && b.py > MARGIN * b.rPx && b.py < height - MARGIN * b.rPx;
    let tick = 0, passed = -1, last = 0;
    // `self` (a body that is one alone, as a named elite): the walker is the teller ITSELF at an earlier look, where
    // it walked whole in the window, clear of the knight and not flashed; the tick of the last such look, a body
    const walkedAt = new Map<number, { tick: number; seen: Seen }>();
    const ofForm = new Set<number>();
    // why the looks gave no moment: how many looks held a body of the form in the state at all, one whole in the window, one far enough spent, one clear, one with a walker beside
    // `away`: clear of the knight, whether or not it was seen walking; with --self the walker's own counts: looks with a body of the form
    // moving, in the walk's clip, whole in the window, clear; and the clips its painter laid while it moved
    const why = { said: 0, inside: 0, spent: 0, unflashed: 0, away: 0, clear: 0, walker: 0, frames: [] as string[], moving: 0, walkClip: 0, walkIn: 0, walked: 0, clips: [] as string[], states: [] as string[] };
    const stop = (end: string, clockS: number): null => { sheetsTell.stopped = { end, tick, clockS, tellerForm, ofForm: ofForm.size, why }; return null; };
    sheetsTell.stopped = null;
    for (;;) {
      const went = window.sheetsLevel.rideTo((tick + 1) / hz);
      // the run is over (the knight fell, or the level ended), or the page's step cap: not the clock asked for
      if (went.end !== 'reached') return stop(went.end, went.clockS);
      tick = went.tick;
      if (tick / hz > toSeconds) return stop('clock', tick / hz);
      // `only`: the spans of the rules' clock a look is worth (a replay's acts, level.ts actsIn); none is taken outside them
      if (only !== null && !only.some(([from, until]) => tick >= from && tick <= until)) continue;
      if (tick % stride !== 0 && passed < 0) continue;
      const got = sheetsTell.look(alpha);
      for (const b of got.bodies) if (tellerForm !== '' && b.form === tellerForm) ofForm.add(b.id);
      // `cardHas`: of a body of two cards, the tell of the card whose name holds the words alone
      const tellers = got.bodies.filter((b) => b.state === state && inside(b) && (tellerForm === '' || b.form === tellerForm) && (cardHas === '' || (b.card ?? '').includes(cardHas)));
      // The rules write no act while a body moves (src/sim/enemies/index.ts, setAct), so a walker's item says no
      // state; neither does a dying one's. The walker is told from it by the clip its painter laid.
      // `movingToo`: a body of the fight says the fight's pose (model.ts: `it.state = fight.pose`), so its walk has a word
      // of its own (the Ogre's "approach"); the clip its painter laid is asked for all the same.
      const moves = (b: Seen): boolean => b.state === null || b.state === 'move' || movingToo.includes(b.state);
      const walkers = got.bodies.filter((b) => moves(b) && clipOf(ownFrame(b)) === walk && inside(b));
      // a moment is one body's one tell: the same body in the same tell is not counted twice
      // not flashed white by a hit, and clear of the knight, who is drawn over a body behind him
      const clear = (b: Seen): boolean => !flashed(b) && (knight === null || Math.hypot(b.x - knight.x, b.y - knight.y) > CLEAR * b.size);
      if (self) for (const b of walkers) if (clear(b)) walkedAt.set(b.id, { tick, seen: b });
      const t = tellers.find((b) => b.share !== null && b.share >= share && b.stateSince !== last && clear(b) && (!self || walkedAt.has(b.id)));
      const saying = got.bodies.filter((b) => b.state === state && (tellerForm === '' || b.form === tellerForm));
      if (saying.length > 0) why.said++;
      if (tellers.length > 0) why.inside++;
      if (tellers.some((b) => b.share !== null && b.share >= share)) why.spent++;
      if (tellers.some((b) => b.share !== null && b.share >= share && !flashed(b))) why.unflashed++;
      if (tellers.some((b) => b.share !== null && b.share >= share && clear(b))) why.away++;
      if (t) why.clear++;
      if (self && tellerForm !== '') {
        const moving = got.bodies.filter((b) => b.form === tellerForm && moves(b));
        for (const b of got.bodies) if (b.form === tellerForm && !why.states.includes(String(b.state))) why.states.push(String(b.state));
        if (moving.length > 0) why.moving++;
        for (const b of moving) { const c = clipOf(ownFrame(b)); if (!why.clips.includes(c)) why.clips.push(c); }
        const inClip = moving.filter((b) => clipOf(ownFrame(b)) === walk);
        if (inClip.length > 0) why.walkClip++;
        if (inClip.some(inside)) why.walkIn++;
        if (inClip.some((b) => inside(b) && clear(b))) why.walked++;
      }
      if (why.frames.length === 0 && tellers.length > 0) why.frames = tellers[0].frames;
      passed = tellers.length > 0 ? 1 : -1;
      if (!t) continue;
      if (self) {
        const was = walkedAt.get(t.id)!;
        why.walker++;
        if (skip > 0) { skip--; last = t.stateSince ?? 0; continue; }
        return { tick, now: got.now, teller: t, walker: was.seen, tellers: tellers.length, walkers: walkers.length, walkTick: was.tick, others: [] as number[] };
      }
      const far = (w: Seen): number => Math.hypot((w.px ?? 0) - (t.px ?? 0), (w.py ?? 0) - (t.py ?? 0));
      const ws = walkers.filter((b) => far(b) > APART * (t.rPx ?? 0)).sort((a, b) => far(a) - far(b));
      const w = ws[0];
      if (!w) continue;
      why.walker++;
      if (skip > 0) { skip--; last = t.stateSince ?? 0; continue; }
      // `others`: the other walkers far enough from the teller, the nearest first: tell.mjs measures on the still how
      // much of each is seen and shows the one that shows most of itself (a walker under a crowd shows a third)
      return { tick, now: got.now, teller: t, walker: w, tellers: tellers.length, walkers: walkers.length, walkTick: null, others: ws.slice(1).map((b) => b.id) };
    }
  },
};
declare global { interface Window { sheetsTell: typeof sheetsTell } }
window.sheetsTell = sheetsTell;
