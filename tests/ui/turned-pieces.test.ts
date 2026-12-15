// A piece that is turned (K2 of O1280; the lead's ruling of Dec 5, 2026, 4:22 AM MT: "(3) to (6) a piece alone
// is turned"). The record gives `rotate` to any element (research/round7/compose/SCHEMA.md; compose.py l.1287,
// `transform:rotate(<deg>)` on the element, about the middle of its box), and the carried files turn the dashes
// of a land's way, a tooltip's pointer, the points of the FALLEN ring and the marks of a land's rule; the
// composer told the turn of an icon that stands alone and of nothing else, and the painter laid a plain shape
// in a Graphics it shared with its neighbours, where no turn reaches it.
// What is held here: every element of the carried files that carries a turn and has no children tells it on
// each item it lays, about the middle of its own box, and no other item of its file is moved by it; and the
// painter draws a plain shape that carries a turn alone, turned about the middle of its box.
// The counts are the build's own (the lead: "let K2's and K3's tests hold the counts they cure"), not numbers
// of the game; the made-up boxes of the painter's cases are none either.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';
import { at, middle, roundAt, turnedOf, upright } from './turned-kit';

/** The test's own patience, not a number of the game: a screen's files are composed three times for each turned element. */
const WALK_MS = RIDES_LOOP_MS + RIDES_LOOP_MS;
/**
 * The elements of the carried files that carry a turn (G2's count of Dec 5, 2026, held here by the lead's order).
 * Counted anew by G2 on Dec 6, 2026 with the carry of the five moments of the chest's show (the lead's ROW 2 of
 * Dec 5, 8:30 PM MT; src/ui/layouts/CARRY.json): their sixty files hold 216 more, 12 of them with children.
 * Counted anew by G2 on Dec 6, 2026 with chest_lock_in out of the carry (the lead's ruling of 4:21 AM MT): its
 * twelve files held 36 of them (the four corner tiles of the field in nine files), none with children.
 * Counted anew by G2 on Dec 6, 2026 with the build's own 24 files of the Banish prompt (the key caps, the lead's
 * ruling of 10:23 PM MT; `banish_confirm` in CARRY.json's `build`): they hold 72 more (the field's turned tiles,
 * as the planning's 24 do), none with children.
 * Counted anew by G2 on Dec 6, 2026 with chest_lock_in back in the carry (the lead's ruling of 9:43 PM MT, "comes
 * back into the carry AS ONE PIECE WITH YOUR ROW when the show is wired", and his YES of 10:49 PM MT): its twelve
 * files hold the 36 again, none with children.
 * Counted anew by G2 on Dec 8, 2026 with the build's own 24 files of the Land view's open and cleared level that
 * holds a weapon (the lead's ruling of 5:56 AM MT; `land_view` in CARRY.json's `build`): they hold 452 more (the
 * dashes of the land's way, as the planning's 36 do), none with children.
 * Counted anew by G2 on Dec 10, 2026 with the planning's twelve files of the choice of many changes in the carry
 * (`choice_many_scrolling` of `evolve_fuse_choice`; LEAD-RULINGS.md LR360, the lead's line of 1:08 AM MT): they
 * hold 36 more (the four corner tiles of the field in nine files), none with children.
 * Counted anew by G2 on Dec 10, 2026 with the build's own 72 files of Main with the NEW badge over STORE (the
 * keeper's row O2418, LEAD-RULINGS.md LR430 (2); `main_menu` in CARRY.json's `build`): they hold 24 more (the
 * pointer of the lock tooltip where it stands turned, as their twins without the badge do), none with children.
 * Counted anew by G2 on Dec 10, 2026 with three carries of the app builder's lot, none with children: the build's
 * own 144 files of Main with a locked door's tip beside the Resume card (row O2838; `main_menu` in CARRY.json's
 * `build`) hold 11 more (the tip's pointer where it stands turned); the planning's twelve files of the Land view
 * after an Abandon (row O2012; `level_after_abandon` in `screens`) hold 226 more and the build's own 24 of a
 * level's records (`land_view` in `build`) 452 more (the dashes of the land's way, as the others of the screen).
 * Counted anew by G2 on Dec 10, 2026 with one carry, none with children: the build's own twelve files of the
 * Settings' paused Save group with Export's tip (floor reader 3's finding; `save_from_pause_export_done`)
 * hold 36 more (the turned pieces of the group, as its twins without the tip hold them, and the tip's pointer).
 * Counted anew by G2 on Dec 11, 2026 with one carry, none with children: the build's own 72 files of Main with a
 * locked door's tip beside VIEW VICTORY (the keeper's row of rev 278, thing (a); floor reader 1's failing test
 * tests/ui/binders/main-tip-beside-victory.test.ts; `main_menu` in CARRY.json's `build`) hold 28 more (the
 * tip's pointer where it stands turned).
 * Counted anew by G2 on Dec 11, 2026 with one carry, none with children: the build's own 120 files of the Pause
 * and of the three prompts over it, composed under each banner of the save (the keeper's rows O3019, O3033 and
 * O2870 (b); pipeline/compose/banner_room.py; `pause`, `leave_prompt`, `end_run_confirm` and `restart_confirm`
 * in CARRY.json's `build`) hold 360 more (the turned pieces of the calm files they are composed of).
 * Counted anew by G2 on Dec 11, 2026 with one carry, none with children: the build's own 72 files of the Stats
 * tab of the Pause with the caps of a keyboard or of a controller, and under each banner of the save (the
 * keeper's row O3043; pipeline/compose/moments/pause.py `caps`; `pause` in CARRY.json's `build`) hold 216 more
 * (the turned pieces of the planning's Stats tab they are composed of).
 * Counted anew by G2 on Dec 11, 2026 with one carry, none with children: the build's own 144 files of the Victory
 * and of the Defeat, composed under each banner of the save (the keeper's row O3042 and the Victory's half of
 * O3019; pipeline/compose/moments/victory.py, defeat.py; `victory` and `defeat` in CARRY.json's `build`) hold
 * 216 more (the turned pieces of the planning's own results they are composed of).
 * Counted anew by G2 on Dec 11, 2026 with one carry, none with children: the build's own 504 files of Main with
 * the longest record of the open level (the keeper's row O3220; pipeline/compose/moments/main_menu.py;
 * `<moment>_longest_not_approved` in CARRY.json's `build`) hold 86 more, each the pointer of a lock tooltip
 * (`tooltip pointer`), as the moments they are composed of hold it. The 96 files of the Loadout's found
 * weapons carried the same day (row O196) hold none.
 * Counted anew by G2 on Dec 12, 2026 with one carry, none with children: the build's own 144 files of the
 * Victory with the strip of the things a ride won and with the deeds' lines (the keeper's row O1789;
 * pipeline/compose/moments/victory.py `settled`; `<moment>_won_<n>_not_approved` and
 * `victory_deed_lines_not_approved` in CARRY.json's `build`) hold 432 more (the turned pieces of the planning's
 * own results they are composed of). The 24 files of the Defeat carried for the same row hold none.
 * Counted anew by G2 on Dec 12, 2026 with one carry more, none with children: the 264 files of the Victory's
 * strips' forms in the room under each of the save's banners (the keeper's row O3331;
 * pipeline/compose/moments/victory.py `more`, pipeline/compose/banner_room.py `under`) hold 792 more, three a
 * file as their calm forms hold them. The 132 files of the Defeat carried for the same row hold none.
 * Counted anew by the data's builder on Dec 11, 2026, on the app builder's word of 6:14 AM MT, with the planning's
 * twelve files of the Pause with key caps in the carry (`pause_key_caps` of `pause`; the keeper's row O3043,
 * LEAD-RULINGS.md LR402): they hold 36 more (the four corner tiles of the field in nine files), none with children.
 * And with the planning's twelve files of the Pause with the controller's caps in the carry the same day
 * (`pause_focus_tab` of `pause`; the same row, the lead's ruling of 6:20 AM MT): 36 more, the same tiles in nine
 * files, none with children.
 * Counted anew by the data's builder on Dec 11, 2026 with the build's own 570 files of the caps of each device
 * (the keeper's row O3150, the lead's mail of 10:27 AM MT; `level_up` in CARRY.json's `build`, the Settings'
 * twins of src/ui/carry/settings.json): the hand's 192 hold 576 more, Settings' 378 hold 96 more (the four
 * corner tiles of the field, as the planning's moment each twin is laid from), none with children; no cap is
 * turned.
 * Counted anew by the data's builder on Dec 11, 2026 with the build's own 18 files of the mouse's two lessons of
 * the ride on the three touch families (the keeper's row O3191, the lead's ruling sa104 (2); `teach_captions`,
 * src/ui/carry/teach_captions.json `build.moments`): they hold 48 more (the four corner tiles of the field in
 * the twelve files of the iPad and the sideways phone, as the keys' lesson of the same windows holds them), none
 * with children.
 * Counted anew by G2 on Dec 12, 2026 with the build's own 48 files of those two moments of the Pause in the room
 * under each of the save's two banners (the keeper's row O3019; `cannot_save_` and `other_tab_` of
 * `pause_key_caps_not_approved` and `pause_focus_tab_not_approved`, CARRY.json `build.pause`): they hold 144 more
 * (the four corner tiles of the field in nine files of each of the four moments), none with children.
 */
const TURNED = 8130;
/** Of them, the ones with children, which tests/ui/turned-groups.test.ts holds. */
const GROUPS = 146;

describe('the composer tells the turn of a piece that stands alone', () => {
  const seen = { turned: 0, groups: 0, alone: 0 };

  it('the carried files hold the turned elements counted', () => {
    for (const screen of screenFolders()) for (const { file } of layoutsOf(screen)) for (const { el } of everyElement(file)) {
      if (el.rotate === undefined || el.rotate === 0) continue;
      seen.turned += 1;
      if (el.children !== undefined && el.children.length > 0) seen.groups += 1;
    }
    expect([seen.turned, seen.groups]).toEqual([TURNED, GROUPS]);
  }, WALK_MS);

  it.each(screenFolders())('%s: each turned element with no children tells its turn on every item it lays, about the middle of its box; no other item is moved', (screen) => {
    const { turned } = turnedOf(screen, false);
    const counts = { elements: 0, 'that lay nothing': 0, items: 0, 'told the turn': 0, 'round on the middle': 0, 'not told': 0, 'others moved': 0 };
    for (const t of turned) {
      const where = `${t.file} > ${t.who}`;
      counts.elements += 1;
      expect(t.alone.length, where).toBe(t.plain.length);
      if (t.mine.length === 0) { counts['that lay nothing'] += 1; continue; }
      const centre = middle(t.plain[t.mine[0]!]!.rect);
      t.alone.forEach((item, i) => {
        const was = t.plain[i]!;
        if (!t.mine.includes(i)) { if (JSON.stringify(item) !== JSON.stringify(was)) counts['others moved'] += 1; return; }
        counts.items += 1;
        expect(upright(item), where).toEqual(was);
        const told = (item as { turn?: number }).turn;
        if (told === t.turn && at(middle(item.rect), centre)) counts['told the turn'] += 1;
        else if (told === undefined && roundAt(item, centre)) counts['round on the middle'] += 1;
        else counts['not told'] += 1;
      });
    }
    seen.alone += counts.elements;
    if (counts.elements > 0) console.log(`turned pieces, ${screen}: ${tally(counts)}`);
    expect([counts['not told'], counts['others moved']], tally(counts)).toEqual([0, 0]);
  }, WALK_MS);

  it('the walk met every turned element that has no children', () => {
    expect(seen.alone).toBe(TURNED - GROUPS);
  });
});

describe('the painter draws a plain shape that carries a turn alone, turned about the middle of its box', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
  });

  const BOX: Rect = { x: 100, y: 60, width: 48, height: 30 };
  const MID = middle(BOX);
  const QUARTER = 90; // degrees: a unit of the turn
  const INK = { color: 0, alpha: 1 };
  const plain = (kind: 'rect' | 'ellipse' | 'ring', turn?: number): Item => ({ kind, rect: BOX, fill: kind === 'ring' ? null : INK, stroke: kind === 'ring' ? INK : null, strokeW: 1, radius: 0, alpha: 1, ...(turn === undefined ? {} : { turn }) });
  type Holder = { constructor: unknown; label: string; children: Holder[]; updateLocalTransform(): void; localTransform: { apply(p: { x: number; y: number }): { x: number; y: number } } };
  const shown = (items: Item[]) => {
    const painter = new paint.ScreenPainter(kit);
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };

  it.each(['rect', 'ellipse', 'ring'] as const)('a %s: a holder labelled with the turn that holds the shape alone; a corner of the box goes round its middle', (kind) => {
    const painter = shown([plain(kind, QUARTER)]);
    expect(painter.root.children.length).toBe(1);
    const holder = painter.root.children[0] as unknown as Holder;
    expect([holder.constructor, holder.label]).toEqual([pixi.Container, `turn:${QUARTER}`]);
    expect(holder.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics]);
    holder.updateLocalTransform();
    // A quarter clockwise on the screen (y down): (dx, dy) from the middle goes to (-dy, dx).
    const corner = holder.localTransform.apply({ x: BOX.x, y: BOX.y });
    expect(at(corner, { x: MID.x + BOX.height / 2, y: MID.y - BOX.width / 2 })).toBe(true);
    expect(at(holder.localTransform.apply(MID), MID)).toBe(true);
    painter.destroy();
  });

  it('the shapes before and after a turned one are laid as before: those that follow one another share one Graphics, and the turned one stands between in its order', () => {
    const painter = shown([plain('rect'), plain('ellipse'), plain('rect', QUARTER), plain('ring'), plain('rect')]);
    const kids = painter.root.children as unknown as Holder[];
    expect(kids.map((kid) => [kid.constructor, kid.label === `turn:${QUARTER}`])).toEqual([[pixi.Graphics, false], [pixi.Container, true], [pixi.Graphics, false]]);
    painter.destroy();
    const none = shown([plain('rect'), plain('ellipse'), plain('ring')]);
    expect(none.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics]);
    none.destroy();
  });
});
