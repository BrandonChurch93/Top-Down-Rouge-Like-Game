// THE FRAME'S TIME ON THE TICK OF THE THAW, THE FULLEST PACK OF EACH WINDOW'S JUDGED RIDE, ITS CAP BESIDE (the keeper's row O1216;
// work/manager/BUILD-56.md l.12, point 1 (e): "THE FRAME'S TIME HOLDS WHERE EVERY HELD BODY ON SCREEN THAWS ON ONE
// TICK."; "The measure BUILD-53 6 (d) owes, the frame's time with a whole pack frozen at each window's cap, takes the
// tick of the thaw with it."; "the breaking is to cost it no picture a body: the pieces are shared by every body").
// OWED, NOT MET (the lead's bod280a (v), Dec 13, 2026): the pack of this record is the fullest view of each window's
// judged ride, every living body shown frozen, and it stands UNDER its window's cap wherever the ride does (read
// heldAll beside cap in the record). So the plan's measure "with a whole pack frozen at each window's cap" is NOT
// this record and STAYS OWED: a ride at the cap is a stored ride made anew and waits the lead's GO. No line here
// holds a figure of it.
// The measure is a browser's (src/world/bodies/dev/ice-thaw-time.mjs --record), its record
// assets-src/body-ice/proof/thaw-time-measures.json. THE FREEZE IS A STAND-IN OF THE PAGE (no stored ride holds a
// window's cap frozen); the thaw is dated by the scene itself. Held here: the record is whole and of a tree with no
// uncommitted file, nothing it stands on has changed since, every window is had, the pack in view is held whole
// before the thaw, the scene hands the thaw of each of them on the tick after, the thaw lays at most ice.ts's count
// of pictures a body, and a picture of the thaw's tick is no more draw calls than one of the held pack.
// NO TIME IS HELD AS A PASS: the browser draws in software, so a time here is told beside another of the same run
// alone (the thaw's tick over the held pack), and the record says so.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { THAW } from '../../../src/world/bodies/ice';
import { settingNumber } from '../../../src/data/index';

type State = { tick: number; inView: number; heldInView: number; heldAll?: number; drawCalls: number; pictures: number; median: number; ninetyFifth: number; worst: number; thawedItems?: number; thawPictures?: number; thawShapes?: number };
type Case = { window: string; ride: string; seed: number; capRow: string; cap: number; step: number; thawTicks: number; mostPicturesABody: number; states: Record<string, State>; thawOverSameTick: { median: number; ninetyFifth: number }; thawOverHeld: { median: number; ninetyFifth: number }; thawOverFree: { median: number; ninetyFifth: number } };
const FILE = 'assets-src/body-ice/proof/thaw-time-measures.json';
const read = (): { tree: string; drawing: string; freeze: string; picturesTimed: number; sources: Record<string, string>; cases: Record<string, Case> } => JSON.parse(readFileSync(resolve(FILE), 'utf8'));
/** The four windows (config: windows). */
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'] as const;
/** The states timed of each window, in the order they are timed. */
const STATES = ['free', 'held', 'thawFirst', 'thawMiddle', 'thawAfter', 'freeFirst', 'thawFirstReduced'] as const;
const round = (n: number): number => Math.round(n * 1000) / 1000;
/** The plan's two caps of each cap row, by their names in the settings: the ordinary one and the one during an event (game-plan/BALANCE.md l.297 to l.301). */
const CAP_OF = { phone: 'cap_phone', ipad: 'cap_ipad', computer: 'cap_computer' } as const;
const EVENT_CAP_OF = { phone: 'cap_event_phone', ipad: 'cap_event_ipad', computer: 'cap_event_computer' } as const;

describe('the frame\'s time on the tick of the thaw, the fullest pack of each window\'s judged ride, its cap beside (O1216; the measure at the cap, BUILD-56 1 (e), stays owed)', () => {
  it('the record is of a tree with no uncommitted file, and nothing it stands on has changed since', () => {
    const m = read();
    expect(m.tree).toMatch(/^[0-9a-f]{40}, no uncommitted file of src\/ or assets-src\/$/);
    expect(m.freeze).toMatch(/^A STAND-IN OF THE PAGE/);
    expect(Object.keys(m.sources).sort()).toEqual(['src/world/bodies/clip.ts', 'src/world/bodies/ice.ts', 'src/world/bodies/regular.ts']);
    for (const [file, sha] of Object.entries(m.sources)) expect(createHash('sha256').update(readFileSync(resolve(file))).digest('hex'), file).toBe(sha);
  });

  it('every window is had, each on its judged ride, and every state is timed whole', () => {
    const m = read();
    expect(Object.keys(m.cases).sort()).toEqual([...WINDOWS].sort());
    for (const w of WINDOWS) {
      const c = m.cases[w]!;
      expect(c.window).toBe(w);
      expect(c.ride, w).toMatch(/^judged\/.+\.json$/);
      // The case is of its judged ride: the ride's own seed and cap row, and its cap is the plan's ordinary one of that row by its name.
      const ride = JSON.parse(readFileSync(resolve(c.ride), 'utf8')) as { seed: number; capRow: keyof typeof CAP_OF };
      expect(c.seed, w).toBe(ride.seed);
      expect(c.capRow, w).toBe(ride.capRow);
      expect(c.cap, w).toBe(settingNumber(CAP_OF[ride.capRow]));
      // PICK (the lead's bod282a (2), Dec 13, 2026): the pack is bounded by the cap during an event of the case's own row, by its name. The
      // director's arrivals stop at the ordinary cap and an event alone takes the count past it, up to the event's cap (its own PICK,
      // src/sim/director/index.ts l.199 to l.202), so a true record may stand over the ordinary cap. To undo: this expect and EVENT_CAP_OF.
      // THE GAP (bod282a (3)): heldAll is every living enemy, any owner, parts too (src/world/bodies/dev/dev.ts l.1123); the director's caps count only the bodies of the owner enemies that are no part (index.ts l.192 to l.196): this count may stand over the director's, and a stored record cannot count anew.
      expect(c.states.held!.heldAll!, w).toBeLessThanOrEqual(settingNumber(EVENT_CAP_OF[ride.capRow]));
      expect(Object.keys(c.states).sort(), w).toEqual([...STATES].sort());
      for (const s of STATES) {
        const t = c.states[s]!;
        expect(t.pictures, `${w}, ${s}`).toBe(m.picturesTimed);
        expect(t.median, `${w}, ${s}`).toBeGreaterThan(0);
        expect(t.ninetyFifth).toBeGreaterThanOrEqual(t.median);
        expect(t.worst).toBeGreaterThanOrEqual(t.ninetyFifth);
      }
    }
  });

  it('the pack in view is held whole before the thaw, and the thaw is the tick after it', () => {
    const m = read();
    for (const w of WINDOWS) {
      const s = m.cases[w]!.states;
      expect(s.held!.inView, w).toBeGreaterThan(0);
      expect(s.held!.heldInView, w).toBe(s.held!.inView);
      expect(s.free!.tick).toBe(s.held!.tick);
      expect(s.free!.heldInView, w).toBeLessThan(s.held!.heldInView);
      expect(s.thawFirst!.tick, w).toBe(s.held!.tick + 1);
      expect(s.thawFirstReduced!.tick, w).toBe(s.held!.tick + 1);
      // Nothing is still held on the thaw's own tick, with Flashing on and reduced alike.
      for (const name of ['thawFirst', 'thawFirstReduced'] as const) expect(s[name]!.heldInView, w + ', ' + name).toBe(0);
      expect(s.thawMiddle!.tick - s.thawFirst!.tick, w).toBe(Math.floor(m.cases[w]!.thawTicks / 2));
      expect(s.thawAfter!.tick - s.thawFirst!.tick, w).toBe(m.cases[w]!.thawTicks);
    }
  });

  it('the scene hands the thaw of the held bodies on that one tick, and the thaw lays at most its count of pictures a body', () => {
    const m = read();
    for (const w of WINDOWS) {
      const c = m.cases[w]!;
      expect(c.mostPicturesABody, w).toBe(THAW.pictures);
      for (const name of ['thawFirst', 'thawFirstReduced'] as const) {
        const s = c.states[name]!;
        expect(s.thawedItems, `${w}, ${name}`).toBeGreaterThan(0);
        expect(s.thawedItems!).toBeLessThanOrEqual(c.states.held!.heldAll!);
        // "of each of them" (the head), of the living: no fewer thaws are handed on the thaw's step than bodies stand in view on that step. A body that
        // dies while held gets none: kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md, the thaw, rules 1, 3, 4; row R211. The lead's pr464 (2), Dec 16, 2026.
        expect(s.thawedItems!, w + ', ' + name).toBeGreaterThanOrEqual(s.inView);
        expect(s.thawPictures!, `${w}, ${name}`).toBeGreaterThan(0);
        expect(s.thawShapes, `${w}, ${name}`).toBe(0);
      }
      expect(c.states.thawFirst!.thawPictures!, w).toBeLessThanOrEqual(c.states.thawFirst!.thawedItems! * THAW.pictures);
      // The same cap of pictures a body under reduced Flashing.
      expect(c.states.thawFirstReduced!.thawPictures!, w).toBeLessThanOrEqual(c.states.thawFirstReduced!.thawedItems! * THAW.pictures);
    }
  });

  // THE SAME TICK WITH NO THAW (`freeFirst`, a page that never saw the stand-in) is what the thaw's tick is held against:
  // the thaw's tick is one tick on from the held pack, and a tick moves other things than the ice (MEASURED Dec 10, 2026,
  // the sideways phone: 9 draw calls on the thaw's tick and 9 on the same tick with no thaw, beside 7 of the held pack).
  it('a picture of the thaw\'s tick is no more draw calls than one of the same tick with no thaw, and the record\'s quotients are its own times\'', () => {
    const m = read();
    for (const w of WINDOWS) {
      const c = m.cases[w]!, s = c.states;
      expect(s.freeFirst!.tick, w).toBe(s.thawFirst!.tick);
      expect(s.freeFirst!.heldInView, w).toBe(0);
      expect(s.thawFirst!.drawCalls, w).toBeLessThanOrEqual(s.freeFirst!.drawCalls);
      expect(c.thawOverSameTick.median, w).toBe(round(s.thawFirst!.median / s.freeFirst!.median));
      expect(c.thawOverHeld.median, w).toBe(round(s.thawFirst!.median / s.held!.median));
      expect(c.thawOverHeld.ninetyFifth).toBe(round(s.thawFirst!.ninetyFifth / s.held!.ninetyFifth));
      expect(c.thawOverFree.median).toBe(round(s.thawFirst!.median / s.free!.median));
      // The two 95th quotients the record holds beside them.
      expect(c.thawOverSameTick.ninetyFifth, w).toBe(round(s.thawFirst!.ninetyFifth / s.freeFirst!.ninetyFifth));
      expect(c.thawOverFree.ninetyFifth, w).toBe(round(s.thawFirst!.ninetyFifth / s.free!.ninetyFifth));
    }
  });
});
