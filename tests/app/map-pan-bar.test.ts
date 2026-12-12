// THE PAN BAR OF THE SIDEWAYS PHONE'S WORLD MAP STANDS WHERE THE MAP STANDS (row O1566 of work/OWED.md: "the pan
// bar's thumb stands at its END while the map is at rest"; row O766).
//
// The file draws the bar itself (its parts `scroll.track` and `scroll.thumb`: research/round7/compose/SCHEMA.md
// l.156, "no bar is drawn sideways" by rule), and it draws the thumb where the RECORD's map stood when the file
// was composed (`scroll_x`: with every land open, at its end). The page's map stands where the page's place says:
// at rest at a screen's beginning. So the thumb is laid from the TRACK's left end by the part of its way the
// page's map has moved, whatever place the file drew it at.
//
// tests/app/map-focus.test.ts holds the same of an account with nothing cleared, whose file draws the thumb at
// the track's start. Here: every moment of the map the app shows, at each Text size, for an account with
// nothing, about half and every land cleared, and with each land picked. What was walked is printed, not typed.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import type { Composed } from '../../src/ui/compose';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { LANDS, landControl } from '../../src/ui/binders/world_map';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** This test's own time limit: it walks the app from the Title to the map in every window, at every Text size, and composes carried files. */
const PAN_BAR_MS = RIDES_LOOP_MS;
const MAP = 'world_map';
/** The windows of the config: every key of its table that is a window (one is a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The parts a file names for the bar it draws itself (src/ui/compose.ts). */
const TRACK = 'scroll.track';
const THUMB = 'scroll.thumb';
/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
const HALF = 2;

/** An account with the first lands cleared whole. */
function cleared(lands: number): Kept {
  const clears = Object.fromEntries(LANDS.slice(0, lands).map((land) => [land.code, land.levels.map((l) => l.level)]));
  return { ...emptyKept(), clears };
}
/** The accounts walked: one land open, about half of them, and every land. */
const ACCOUNTS = [...new Set([0, Math.floor(LANDS.length / HALF), LANDS.length])];

/** The map of an account at a Text size, reached from the Title by presses: the control that leads on is found, not named. */
function atMap(window: string, account: Kept, pct: number): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, account);
    core.setTextSize(pct);
    core.openScreen('title', 'returning_main');
    for (const id of path) core.act(id);
    return core;
  };
  const queue: string[][] = [[]];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const path = queue.shift()!;
    const from = reach(path);
    if (from.screen().id === MAP) return from;
    if (seen.has(from.screen().id)) continue;
    seen.add(from.screen().id);
    for (const id of new Set(composed(from).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id))) queue.push([...path, id]);
  }
  throw new Error('no press leads from the Title to the World Map');
}
/** The one thing of a part in a composing: the box it is drawn in. */
function partOf(out: Composed, part: string): { x: number; y: number; width: number; height: number } | null {
  const of = out.items.filter((item) => item.kind === 'rect' && item.piece?.part === part);
  return of.length === 0 ? null : of[0]!.rect;
}

describe('the pan bar of a map that pans stands where the map stands (O1566, O766)', () => {
  it('in every moment of the map, at each Text size, for each account and each land picked: at rest the thumb begins where its track begins, panned whole it ends where the track ends, and it never leaves the track', () => {
    const walked = new Map<string, number>();
    const off: string[] = [];
    let bars = 0;
    for (const window of WINDOWS) for (const scale of textScales()) for (const lands of ACCOUNTS) {
      const pct = pctOf(scale);
      const first = atMap(window, cleared(lands), pct);
      if (!composed(first).scrolls.some((sc) => sc.place === true && sc.axis === 'x' && sc.lead === undefined)) continue;
      // The map as it opens, and with each land picked in turn (a land picked changes the moment).
      const picks: (string | null)[] = [null, ...LANDS.map((land) => landControl(land.code))];
      for (const pick of picks) {
        const core = pick === null ? first : atMap(window, cleared(lands), pct);
        if (pick !== null) core.act(pick);
        if (core.screen().id !== MAP) continue;
        const moment = core.screen().moment ?? '';
        const rest = composed(core);
        const pan = rest.scrolls.find((sc) => sc.place === true && sc.axis === 'x' && sc.lead === undefined)!;
        const track = partOf(rest, TRACK);
        const thumb = partOf(rest, THUMB);
        const at = `${window}, Text size ${pct}, ${lands} lands cleared, ${pick ?? 'as it opens'}, ${moment}`;
        expect(track, `${at}: the file's track`).not.toBeNull();
        expect(thumb, `${at}: the file's thumb`).not.toBeNull();
        const way = track!.width - thumb!.width;
        expect(way, at).toBeGreaterThan(0);
        // At rest: the thumb begins where its track begins. Named, each case, so that the list says which files drew it elsewhere.
        if (Math.abs(thumb!.x - track!.x) > NEAR) off.push(`${at}: at rest the thumb begins ${thumb!.x - track!.x} px in from its track's left end (its way is ${way} px)`);
        for (const [part, name] of [[0, 'at rest'], [1 / HALF, 'panned half'], [1, 'panned whole']] as const) {
          const moved = composed(core, { [pan.name]: pan.over * part });
          const [t, th] = [partOf(moved, TRACK)!, partOf(moved, THUMB)!];
          // The track does not move with the map, and the thumb keeps its length.
          expect(t, `${at}, ${name}`).toEqual(track);
          expect(th.width, `${at}, ${name}`).toBe(thumb!.width);
          // On the track, never off it.
          if (th.x < t.x - NEAR || th.x + th.width > t.x + t.width + NEAR) { off.push(`${at}: ${name} the thumb stands from ${th.x - t.x} to ${th.x + th.width - t.x} px on a track ${t.width} px long`); continue; }
          if (part > 0 && Math.abs(th.x - (t.x + way * part)) > NEAR) off.push(`${at}: ${name} the thumb begins ${th.x - t.x} px in, not ${way * part}`);
        }
        bars += 1;
        walked.set(moment, (walked.get(moment) ?? 0) + 1);
      }
    }
    console.log(`map-pan-bar: ${bars} maps that pan walked, by moment: ${[...walked].map(([k, n]) => `${k} ${n}`).join(', ')}; ${off.length} lines of a thumb off its place`);
    expect(bars).toBeGreaterThan(0);
    expect(off).toEqual([]);
  }, PAN_BAR_MS);
});
