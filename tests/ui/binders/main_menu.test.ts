// The Main menu's binder and reducer: the wallet, the open level, the two earned doors and their lock tip,
// VIEW VICTORY where a presentation is owed, and the read-only Main under the other tab's banner.
// Every expectation is read from the data or from the layouts as carried: a composed moment is itself a view.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { clockText, each, kids, named } from '../../../src/ui/bind';
import { BINDERS } from '../../../src/ui/bound';
import type { LayoutElement } from '../../../src/ui/layouts';
import { EARNED, LEVEL_SELECT, READ_ONLY, RESUME_CARD, SHUT_READ_ONLY, STORE, UNSAVED, UPGRADES, VICTORY_BUILT, VIEW_VICTORY, WITH_RECORD, bind, doorKey, lockKey, momentOf, press, readOnly, screens, show, viewOf } from '../../../src/ui/binders/main_menu';
import type { Door, MainView, Pending } from '../../../src/ui/binders/main_menu';
import { TABS } from '../../../src/ui/binders/codex_armoury';
import { emptyKept, openLevel, rideOf } from '../../../src/ui/binders/g2/account';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import type { SavedRun } from '../../../src/ui/binders/fixtures/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import { GROUNDS, OFFERS, SAYS, TROUBLES, press as pressNotice } from '../../../src/ui/binders/save_notices';
import { hasWords, nameOf } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, boundOf, carried, composedOf, laid, laps, look, plain, pressable, ruled, unanswered, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
/** The build's copy of the planning's VIEW VICTORY (not approved) is read apart, from where it is laid: carried or not, the tests of the others stand. */
/** The moments that say the record of the open level (row O3220) are read apart too, each against the moment it is laid from: tests/ui/binders/g2-main-longest.test.ts. */
const FILES = carried(SCREEN).filter((f) => f.moment !== VICTORY_BUILT && !f.moment.endsWith(WITH_RECORD));
const COPIES = laid(SCREEN).filter((f) => f.moment === VICTORY_BUILT);
const NONE = [].length;
const doorOn = (elements: LayoutElement[], door: Door): LayoutElement | undefined => [...each(elements)].find((el) => el.text_key === doorKey(door));
const lineOn = (elements: LayoutElement[]): LayoutElement => [...each(elements)].find((el) => el.text_key === 'menu.main.land_line')!;
/** The word of the gold badge over STORE, by its key in the data's text. */
const NEW = 'menu.main.new';
/** The reason line of a ride the build cannot read, by its key in the data's text: the dark card alone holds it. */
const UNREAD_REASON = 'menu.resume.incompatible';
const holds = (elements: LayoutElement[], key: string): boolean => [...each(elements)].some((el) => el.text_key === key);
/** Two presentations owed, the older first: each points to its settled run and holds nothing else unseen. */
const OWED: Pending[] = EARNED.map((run_id) => ({ run_id, mount: '', land: '', ending: false }));
/** The view a composed moment shows, read off its file. */
function viewOn(elements: LayoutElement[]): MainView {
  const line = lineOn(elements).vars!;
  return {
    gold: plain(named(elements, 'wallet')!.text!),
    open: { land: levels.find((l) => l.name === line['land'])!.code!, level: Number(line['level']) },
    // The Resume card: the gold card of a ride the build reads, or the dark card of one it cannot (row O2618), which holds the reason line.
    run: named(elements, 'Resume card') !== null || holds(elements, UNREAD_REASON),
    ...(holds(elements, UNREAD_REASON) ? { unread: true as const } : {}),
    doors: EARNED.filter((d) => doorOn(elements, d)?.state === undefined),
    tip: EARNED.find((d) => holds(elements, lockKey(d))) ?? null,
    ...(holds(elements, VIEW_VICTORY) ? { victory: OWED[NONE]! } : {}),
    ...Object.assign({}, ...BANNERS.filter((b) => holds(elements, SAYS[b]!)).map((trouble) => ({ trouble }))),
    // The gold NEW over STORE (row O2418): a file that holds it shows a Store with a new thing.
    fresh: holds(elements, NEW),
  };
}
const shown = (elements: LayoutElement[], view: MainView): LayoutElement[] => { const out = structuredClone(elements); show(out, view); return out; };
const DEAD: Record<string, string> = {
  settings: 'the gear is the app\'s: it opens the Settings (the frame\'s cut of 3:39 AM MT)',
  back: 'with no tip open Back leaves Main for the Title: the road\'s to take (a null); with a tip open it is taken (the test of Back below)',
  ...Object.fromEntries(BANNERS.flatMap((b) => OFFERS[b]).map((id) => [id, 'an offer of a banner: the notices\' reducer takes it (src/ui/binders/save_notices.ts), held by the tests of the read-only Main and of the storage banner below'])),
};
/** The view of an account that holds nothing: no gold, no door, no ride, and nothing new in the Store (row O2418: tests/ui/binders/main-new-badge.test.ts). */
const LOCKED: MainView = { gold: NONE, open: openLevel(emptyKept()), run: false, doors: [], tip: null, fresh: false };
const EARNT: MainView = { ...LOCKED, doors: EARNED };

describe('the binder of the Main menu', () => {
  it('is found by its file; with no view of the road every file stands as composed', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(FILES.length).toBeGreaterThan(NONE);
    for (const of of FILES) expect(boundOf(bind, SCREEN, of), of.name).toEqual(ruled(of.file.elements));
  });
  it('each composed moment is its own view shown: the wallet, the open level, the doors', () => {
    for (const of of FILES) {
      const view = viewOn(of.file.elements);
      expect(momentOf(view), of.name).toBe(of.moment);
      expect(look(boundOf(bind, SCREEN, of, view)), of.name).toEqual(look(ruled(of.file.elements)));
    }
    expect([...new Set(FILES.map((f) => viewOn(f.file.elements).doors.length))].sort()).toEqual([NONE, EARNED.length]);
    // Under each banner and under none: the menu alone, each lock tip, VIEW VICTORY, the Resume card and the dark card, each a moment of its own, composed in every window.
    const told = (view: MainView): number => FILES.filter((f) => f.moment === momentOf(view)).length;
    const moments = [{}, ...BANNERS.map((trouble) => ({ trouble }))].flatMap((under) => [
      { ...LOCKED, ...under }, ...EARNED.map((tip) => ({ ...LOCKED, ...under, tip })), { ...LOCKED, ...under, victory: OWED[NONE]! }, { ...LOCKED, ...under, run: true },
      // A ride the build cannot read: the dark card, a moment of its own under each banner and under none (row O2618).
      { ...LOCKED, ...under, run: true, unread: true as const },
      // A lock tip open beside the card, the gold one and the dark one: a moment of its own each (row O2838).
      ...EARNED.flatMap((tip) => [{ ...LOCKED, ...under, run: true, tip }, { ...LOCKED, ...under, run: true, unread: true as const, tip }]),
      // A lock tip open beside VIEW VICTORY: a moment of its own (the keeper's row of rev 278, thing (a)).
      ...EARNED.map((tip) => ({ ...LOCKED, ...under, victory: OWED[NONE]!, tip })),
      // While the Store holds a new thing, a Main at rest whose STORE takes a press is a file of its own, composed with the badge (row O2418).
      ...(readOnly({ ...LOCKED, ...under }) ? [] : [LOCKED, ...EARNED.map((tip) => ({ ...LOCKED, tip }))].map((view) => ({ ...view, ...under, fresh: true }))),
    ]);
    expect(new Set(moments.map((v) => momentOf(v))).size).toBe(moments.length);
    expect(new Set(FILES.map((f) => f.moment)).size).toBe(moments.length);
    for (const view of moments) expect(told(view), momentOf(view)).toBe(told(LOCKED));
  });
  it('a moment shows the view of the other: its wallet, its open level, and each door locked or open as the other file has it', () => {
    for (const of of FILES) {
      const other = FILES.find((f) => f.family === of.family && f.size === of.size && f.moment !== of.moment)!;
      const made = shown(of.file.elements, viewOn(other.file.elements));
      expect(named(made, 'wallet')!.text, of.name).toBe(named(other.file.elements, 'wallet')!.text);
      expect(lineOn(made).vars, of.name).toEqual(lineOn(other.file.elements).vars);
      for (const door of EARNED) {
        const [mine, theirs] = [doorOn(made, door)!, doorOn(other.file.elements, door)!];
        expect([mine.state, mine.part], `${of.name} ${door}`).toEqual([theirs.state, theirs.part]);
      }
      // The tip, VIEW VICTORY and the banner are the file's own: none is laid, none is taken away.
      for (const key of [...EARNED.map(lockKey), VIEW_VICTORY, ...BANNERS.flatMap((b) => OFFERS[b])]) expect(holds(made, key), `${of.name} ${key}`).toBe(holds(of.file.elements, key));
      // Nothing else of the file moves: the boxes stand. The gold NEW over STORE is taken off where the other's Store holds
      // nothing new, and STORE takes the box of the pair that held it (row O2418; tests/ui/binders/main-new-badge.test.ts holds its place).
      const rest = (elements: LayoutElement[]) => [...each(elements)].filter((el) => ![NEW, STORE].includes(el.text_key ?? '') && !(el.children ?? []).some((kid) => kid.text_key === NEW)).map((el) => el.box);
      expect(rest(made), of.name).toEqual(rest(of.file.elements));
    }
  });
  it('each earned door has its lock line in the words', () => {
    for (const door of EARNED) { expect(hasWords(doorKey(door)), door).toBe(true); expect(hasWords(lockKey(door)), door).toBe(true); }
  });
});

describe('the lock notice of the Main menu (work/OWED.md O469; the lead\'s ruling of Dec 4, 2026, 3:27 PM MT)', () => {
  it('at no Text size, in no family and under no banner, does the notice lie over a control or over words: what it laps is art', () => {
    const tipped = [...carried(SCREEN), ...laid(SCREEN)].filter((f) => EARNED.some((d) => holds(f.file.elements, lockKey(d))));
    // Each door's tip in every family and Text size, as the planning composed it.
    for (const door of EARNED) for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(tipped.some((f) => f.family === family && f.size === size && holds(f.file.elements, lockKey(door))), `${door} ${family} ${size}`).toBe(true);
    for (const of of tipped) {
      const out = shown(of.file.elements, viewOn(of.file.elements));
      const notice = out.filter((el) => el.hidden !== true && EARNED.some((d) => holds([el], lockKey(d))));
      expect(notice, of.name).toHaveLength([out].length);
      const ground = composedOf(of.file, notice).items.map((item) => item.rect);
      const rest = composedOf(of.file, out.filter((el) => !notice.includes(el)));
      for (const control of rest.controls) expect(ground.some((g) => laps(g, control.drawn)), `${of.name} ${control.id}`).toBe(false);
      for (const item of rest.items) if (item.kind === 'text') expect(ground.some((g) => laps(g, item.rect)), `${of.name} ${item.text}`).toBe(false);
      // RED CONTROL: the same notice laid at its door's own place does lie over a control and over the door's word.
      const door = out.find((el) => EARNED.some((d) => el.text_key === doorKey(d) && holds(notice, lockKey(d))))!;
      const moved = composedOf(of.file, notice.map((el) => ({ ...el, box: door.box }))).items.map((item) => item.rect);
      expect(rest.controls.some((control) => moved.some((g) => laps(g, control.drawn))), of.name).toBe(true);
      expect(rest.items.some((item) => item.kind === 'text' && moved.some((g) => laps(g, item.rect))), of.name).toBe(true);
    }
  });
});

describe('the Resume card of the Main menu', () => {
  const CARD = 'Resume card', STRIP = `${CARD} build`;
  /** The fixture's saved ride, and another made of it: the last land and its last level, a longer clock, the weapons in the other order, a relic fewer. */
  const A = saveA().run!;
  const FAR = levels.filter((l) => l.code !== undefined).at(-[SCREEN].length)!;
  const B: SavedRun = { ...A, land: FAR.code!, level: FAR.levels.at(-[SCREEN].length)!.level, clock: A.clock + A.clock, weapons: [...A.weapons].reverse(), relics: A.relics.slice([SCREEN].length) };
  const carded = FILES.filter((f) => named(f.file.elements, CARD) !== null);
  const varsOf = (elements: LayoutElement[], key: string): unknown => [...each(elements)].find((el) => el.text_key === key)?.vars;
  const slots = (elements: LayoutElement[]): LayoutElement[] => kids(named(elements, STRIP)!);
  const told = (run: SavedRun): string[] => [...run.weapons, ...run.relics].map((c) => nameOf(c.id));

  it('the view carries the ride the account hands whole; a ride saved and not told, or none saved, carries none', () => {
    expect(viewOf({ ...emptyKept(), run: A })).toMatchObject({ run: true, ride: A });
    expect(rideOf({ ...emptyKept(), run: A })).toBe(A);
    for (const run of [{}, null, undefined, { ...A, weapons: undefined }, { ...A, land: undefined }]) {
      const view = viewOf({ ...emptyKept(), ...(run === undefined ? {} : { run }) });
      expect('ride' in view).toBe(false);
      expect(view.run).toBe(run !== null && run !== undefined);
    }
  });

  it('every moment with a ride saved holds the card; with the fixture\'s ride it stands as composed, with no ride told it stands as its file', () => {
    // The gold card stands where the ride saved is one the build reads; a ride it cannot read wears the dark card (row O2618; tests/ui/binders/main-dark-card.test.ts).
    const read = (f: (typeof FILES)[number]): boolean => { const view = viewOn(f.file.elements); return view.run && view.unread !== true; };
    expect([...new Set(carded.map((f) => f.moment))].sort()).toEqual([...new Set(FILES.filter(read).map((f) => f.moment))].sort());
    expect(carded.length).toBeGreaterThan(NONE);
    for (const of of carded) {
      const view = viewOn(of.file.elements);
      expect('ride' in view, of.name).toBe(false);
      expect(shown(of.file.elements, view), of.name).toEqual(shown(of.file.elements, { ...view, ride: undefined }));
      const out = shown(of.file.elements, { ...view, ride: A });
      expect(look(out), of.name).toEqual(look(of.file.elements));
      expect([...each(out)].map((el) => [el.box, el.picture]), of.name).toEqual([...each(of.file.elements)].map((el) => [el.box, el.picture]));
    }
  });

  it('another ride on the card: its land and that land\'s picture, its level, its clock, each thing carried in its slot and the rest empty; nothing moved, and nothing else of Main changed', () => {
    for (const of of carded) {
      const view = viewOn(of.file.elements);
      const out = shown(of.file.elements, { ...view, ride: B });
      expect(varsOf(out, 'menu.resume.land'), of.name).toEqual({ land: FAR.name });
      expect(varsOf(out, 'menu.resume.level'), of.name).toEqual({ level: B.level });
      expect(varsOf(out, 'menu.resume.clock'), of.name).toEqual({ clock: clockText(B.clock) });
      expect(clockText(B.clock)).not.toBe(clockText(A.clock));
      const pictures = [...each([named(out, CARD)!])].filter((el) => el.picture !== undefined && !el.name.startsWith(STRIP));
      // The land's picture, where the file holds one (the largest text of a narrow window drops it).
      expect(pictures.length, of.name).toBe([...each([named(of.file.elements, CARD)!])].filter((el) => el.picture !== undefined && !el.name.startsWith(STRIP)).length);
      for (const el of pictures) expect(el.picture, of.name).toContain(`/${FAR.code}`);
      // The strip, where the file holds one: the weapons' slots then the relics', each thing by its shown name and its own picture; a slot with nothing is empty.
      if (named(out, STRIP) !== null) {
        const each_ = slots(out).length / [A.weapons, A.relics].length;
        const want = [B.weapons, B.relics].flatMap((list) => Array.from({ length: each_ }, (_, i) => list[i]));
        slots(out).forEach((slot, i) => {
          const item = want[i];
          expect(kids(slot).length > NONE, `${of.name} ${slot.name}`).toBe(item !== undefined);
          if (item === undefined) return;
          expect(slot.name.endsWith(`, ${nameOf(item.id)}`), `${of.name} ${slot.name}`).toBe(true);
          expect(kids(slot).filter((k) => k.picture !== undefined).every((k) => k.picture!.includes(item.id)), `${of.name} ${slot.name}`).toBe(true);
        });
        expect(told(B).every((name) => slots(out).some((slot) => slot.name.endsWith(`, ${name}`))), of.name).toBe(true);
      }
      // Nothing of the card moved: its pieces and the strip's slots keep their boxes (a slot emptied drops what it held).
      const placed = (elements: LayoutElement[]): unknown => [named(elements, CARD)!, ...kids(named(elements, CARD)!), ...(named(elements, STRIP) === null ? [] : slots(elements))].map((el) => el.box);
      expect(placed(out), of.name).toEqual(placed(of.file.elements));
      // Off the card, Main is as it is with no ride told.
      const off = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => !el.name.includes(CARD)).map((el) => (el.children === undefined ? el : { ...el, children: off(el.children) }));
      expect(off(out), of.name).toEqual(off(shown(of.file.elements, view)));
    }
    expect(carded.some((f) => [...each([named(f.file.elements, CARD)!])].some((el) => el.picture !== undefined && !el.name.startsWith(STRIP)))).toBe(true);
    expect(carded.some((f) => named(f.file.elements, STRIP) !== null)).toBe(true);
    // A file with no card takes a ride told as no ride.
    for (const of of FILES.filter((f) => !carded.includes(f))) {
      const view = viewOn(of.file.elements);
      expect(shown(of.file.elements, { ...view, ride: B }), of.name).toEqual(shown(of.file.elements, view));
    }
  });
});

describe('the road of the Main menu', () => {
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const of of FILES.filter((f) => f.family === family)) {
      const view = viewOn(of.file.elements);
      const controls = pressable(of.file, shown(of.file.elements, view));
      expect(controls.length, of.name).toBeGreaterThan(NONE);
      expect(unanswered(controls, (id) => press(view, id), DEAD), of.name).toEqual([]);
    }
  });
  it('each door opens its screen: Level Select the World Map, Upgrades, the Store, the Stable, the Codex on its first tab; the Resume card its panel where a ride is saved', () => {
    const codex = Object.values(TABS)[NONE]!;
    const doors: [string, string][] = [[LEVEL_SELECT, OPENS.map], [UPGRADES, OPENS.upgrades], [STORE, OPENS.store], [doorKey('stable'), OPENS.stable], [doorKey('codex'), codex]];
    for (const [control, screen] of doors) {
      expect(press(EARNT, control), control).toEqual({ kind: 'open', view: EARNT, screen });
      expect(BINDERS[screen], screen).toBeDefined();
    }
    expect(press(EARNT, RESUME_CARD)).toBeNull();
    const saved = { ...EARNT, run: true };
    expect(press(saved, RESUME_CARD)).toEqual({ kind: 'open', view: saved, screen: OPENS.resume });
    expect(BINDERS[OPENS.resume]).toBeDefined();
    for (const id of [...Object.keys(DEAD), 'menu.common.cancel']) expect(press(EARNT, id)).toBeNull();
  });
  it('a locked door opens its lock tip and no screen; the tip closes on the next press of it, moves to the other locked door, and goes with a press that is taken', () => {
    const [one, two] = EARNED;
    const tipped = { ...LOCKED, tip: one };
    expect(press(LOCKED, doorKey(one))).toEqual({ kind: 'stay', view: tipped });
    expect(press(tipped, doorKey(one))).toEqual({ kind: 'stay', view: LOCKED });
    expect(press(tipped, doorKey(two))).toEqual({ kind: 'stay', view: { ...LOCKED, tip: two } });
    expect(press(tipped, STORE)).toEqual({ kind: 'open', view: LOCKED, screen: OPENS.store });
    expect(press(tipped, LEVEL_SELECT)).toEqual({ kind: 'open', view: LOCKED, screen: OPENS.map });
    // One door earned: it opens, the other still tips.
    const half: MainView = { ...LOCKED, doors: [two] };
    expect(press(half, doorKey(two))?.kind).toBe('open');
    expect(press(half, doorKey(one))).toEqual({ kind: 'stay', view: { ...half, tip: one } });
  });
  it('VIEW VICTORY opens the Victory with the oldest presentation owed; with none owed it takes no press', () => {
    const owed: MainView = { ...EARNT, victory: OWED[NONE]! };
    expect(press(owed, VIEW_VICTORY)).toEqual({ kind: 'open', view: owed, screen: OPENS.victory, with: { presentation: OWED[NONE] } });
    expect(BINDERS[OPENS.victory]).toBeDefined();
    expect(press(EARNT, VIEW_VICTORY)).toBeNull();
    // The other doors open under it as without it, and an open tip goes with the press.
    expect(press(owed, LEVEL_SELECT)).toEqual({ kind: 'open', view: owed, screen: OPENS.map });
    expect(press({ ...LOCKED, victory: OWED[NONE]!, tip: EARNED[NONE]! }, VIEW_VICTORY)?.view.tip).toBeNull();
    // The files that hold it live: its moment under no banner and under the storage banner; read-only it is shown and takes no press (the test below).
    // With a lock tip open beside it, it is live as without one (the keeper's row of rev 278, thing (a)).
    const live = [owed, { ...owed, trouble: UNSAVED }].flatMap((v) => [v, ...EARNED.map((tip) => ({ ...v, doors: [], tip }))]).map((v) => momentOf(v));
    for (const of of FILES) expect(pressable(of.file).includes(VIEW_VICTORY), of.name).toBe(live.includes(of.moment as typeof live[number]));
    // A lock tip beside it is a file of its own, which holds VIEW VICTORY and the door's lock line (tests/ui/binders/main-tip-beside-victory.test.ts).
    for (const tip of EARNED) for (const under of [{}, ...BANNERS.map((trouble) => ({ trouble }))]) {
      const moment = momentOf({ ...LOCKED, ...under, victory: OWED[NONE]!, tip });
      expect(moment).not.toBe(momentOf({ ...LOCKED, ...under, victory: OWED[NONE]! }));
      for (const of of FILES.filter((f) => f.moment === moment)) expect([holds(of.file.elements, VIEW_VICTORY), holds(of.file.elements, lockKey(tip))], of.name).toEqual([true, true]);
    }
    // The oldest is the first of the account's list; a list that is empty owes none.
    expect(viewOf({ ...emptyKept(), pending: OWED }).victory).toEqual(OWED[NONE]);
    expect('victory' in viewOf({ ...emptyKept(), pending: [] })).toBe(false);
    expect('victory' in viewOf(emptyKept())).toBe(false);
  });
  it('the build\'s copy of VIEW VICTORY (not approved) stands in the planning\'s place where the screen holds it: the same page, its seal a row of the kit', () => {
    const owed: MainView = { ...LOCKED, victory: OWED[NONE]! };
    const planned = momentOf(owed);
    const HELD = [VICTORY_BUILT];
    expect(planned).not.toBe(VICTORY_BUILT);
    expect(momentOf(owed, HELD)).toBe(VICTORY_BUILT);
    expect(momentOf(owed, [planned])).toBe(planned);
    // No other view is moved by it: under a banner, with a ride saved, with nothing owed, the moment is as before.
    const others = [LOCKED, EARNT, { ...LOCKED, run: true }, ...EARNED.map((tip) => ({ ...LOCKED, tip })), ...BANNERS.flatMap((trouble) => [{ ...owed, trouble }, { ...LOCKED, trouble }])];
    for (const view of others) expect(momentOf(view, HELD)).toBe(momentOf(view));
    // A copy for every file of the planning's moment, in every window and text size.
    const plans = FILES.filter((f) => f.moment === planned);
    expect(plans.length).toBeGreaterThan(NONE);
    expect(COPIES).toHaveLength(plans.length);
    for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(COPIES.filter((f) => f.family === family && f.size === size), `${family} ${size}`).toHaveLength([family].length);
    const icons = (elements: LayoutElement[]): string[] => [...each(elements)].flatMap((el) => (el.icon === undefined ? [] : [el.icon]));
    const STEP = '/';
    for (const of of COPIES) {
      const plan = plans.find((f) => f.family === of.family && f.size === of.size)!;
      // The same page as the planning's: every element but the icon, and the icon is the name of a row, no step of a path in it.
      const bare = (elements: LayoutElement[]): unknown => JSON.parse(JSON.stringify(elements, (key, value) => (key === 'icon' ? undefined : value)));
      expect(bare(of.file.elements), of.name).toEqual(bare(plan.file.elements));
      expect(icons(of.file.elements).length, of.name).toBeGreaterThan(NONE);
      expect(icons(of.file.elements).length, of.name).toBe(icons(plan.file.elements).length);
      for (const icon of icons(of.file.elements)) expect(icon.includes(STEP), `${of.name} ${icon}`).toBe(false);
      // It is its own view shown, as the planning's is, and VIEW VICTORY is live on it.
      const view = viewOn(of.file.elements);
      expect(view).toEqual(viewOn(plan.file.elements));
      expect(momentOf(view, HELD), of.name).toBe(of.moment);
      expect(look(boundOf(bind, SCREEN, of, view)), of.name).toEqual(look(ruled(of.file.elements)));
      expect(pressable(of.file), of.name).toEqual(pressable(plan.file));
      expect(pressable(of.file), of.name).toContain(VIEW_VICTORY);
      expect(unanswered(pressable(of.file), (id) => press(view, id), DEAD), of.name).toEqual([]);
    }
  });
  it('the read-only Main, under the other tab\'s banner, with a ride saved and with none: what the moments dim takes no press, the Stable and the Codex as without it, the banner\'s offer is the notices\'', () => {
    expect(BANNERS.every((b) => (TROUBLES as readonly string[]).includes(b))).toBe(true);
    const saved: MainView = { ...EARNT, run: true }, held: MainView = { ...saved, trouble: READ_ONLY }, bare: MainView = { ...EARNT, trouble: READ_ONLY };
    expect([readOnly(saved), readOnly(held), readOnly(bare)]).toEqual([false, true, true]);
    expect(new Set([momentOf(held), momentOf(saved), momentOf(bare), momentOf(EARNT)]).size).toBe([held, saved, bare, EARNT].length);
    // VIEW VICTORY and each lock tip stand under the banner, each a moment of its own: nothing gives way to it.
    const owed: MainView = { ...bare, victory: OWED[NONE]! }, tipped: MainView[] = EARNED.map((tip) => ({ ...LOCKED, trouble: READ_ONLY, tip }));
    // The dark card of a ride the build cannot read stands under the banner too, a moment of its own (row O2618), shut as the gold card is.
    const dark: MainView = { ...held, unread: true };
    // A lock tip open beside the card, the gold one and the dark one, stands under the banner too (row O2838); so beside VIEW VICTORY (rev 278 (a)).
    const carded: MainView[] = [held, dark, owed].flatMap((v) => EARNED.map((tip) => ({ ...v, doors: [], tip })));
    const under = [held, bare, owed, ...tipped, dark, ...carded].map((v) => momentOf(v));
    expect(new Set(under).size).toBe(under.length);
    for (const view of [owed, ...tipped, dark, ...carded]) expect(momentOf(view)).not.toBe(momentOf({ ...view, trouble: undefined }));
    expect(press(dark, RESUME_CARD)).toBeNull();
    expect(press({ ...saved, unread: true }, RESUME_CARD)).toEqual({ kind: 'open', view: { ...saved, unread: true }, screen: OPENS.resume });
    for (const id of SHUT_READ_ONLY) { expect(press({ ...saved, victory: OWED[NONE]! }, id)?.kind, id).toBe('open'); for (const view of [held, bare, owed]) expect(press(view, id), id).toBeNull(); }
    for (const door of EARNED) for (const view of [held, bare, owed]) expect(press(view, doorKey(door))?.kind, door).toBe('open');
    // A locked door tells why read-only as it does without the banner, and Back closes its tip.
    for (const view of tipped) {
      expect(press({ ...view, tip: null }, doorKey(view.tip!))).toEqual({ kind: 'stay', view });
      expect(press(view, 'back')).toEqual({ kind: 'stay', view: { ...view, tip: null } });
    }
    const files = FILES.filter((f) => under.includes(f.moment as typeof under[number]));
    expect(files).toHaveLength(FILES.filter((f) => [saved, { ...saved, unread: true as const }, EARNT, { ...EARNT, victory: OWED[NONE]! }, ...EARNED.map((tip) => ({ ...LOCKED, tip })), ...carded.map((v) => ({ ...v, trouble: undefined }))].some((v) => momentOf(v) === f.moment)).length);
    for (const of of files) {
      const controls = pressable(of.file), view = viewOn(of.file.elements);
      expect(view.trouble, of.name).toBe(READ_ONLY);
      // What the file leaves live is what the reducer leaves open: none of the shut, each door, the offer.
      for (const id of SHUT_READ_ONLY) expect(controls, `${of.name} ${id}`).not.toContain(id);
      for (const door of EARNED) expect(controls, `${of.name} ${door}`).toContain(doorKey(door));
      // What is shut and shown is shown in the state the composer gives a control that cannot be used.
      const shut = [...each(of.file.elements)].filter((el) => el.text_key !== undefined && SHUT_READ_ONLY.includes(el.text_key));
      expect(shut.length, of.name).toBeGreaterThan(NONE);
      expect(new Set(shut.map((el) => el.state)).size, of.name).toBe([READ_ONLY].length);
      expect(shut[NONE]!.state, of.name).toBeDefined();
      for (const id of OFFERS[READ_ONLY]) {
        expect(controls, `${of.name} ${id}`).toContain(id);
        expect(press(held, id), id).toBeNull();
        expect(pressNotice({ trouble: READ_ONLY, ground: GROUNDS.find((g) => SCREEN.startsWith(g))! }, id)?.kind, id).toBe('deed');
      }
    }
    for (const other of FILES.filter((f) => !files.includes(f))) for (const id of OFFERS[READ_ONLY]) expect(pressable(other.file), other.name).not.toContain(id);
    // The trouble is the app's to lay and stays from view to view; the account names none.
    expect(viewOf(emptyKept(), { ...LOCKED, trouble: READ_ONLY })).toEqual({ ...LOCKED, trouble: READ_ONLY });
    expect('trouble' in viewOf(emptyKept(), LOCKED)).toBe(false);
  });
  it('the storage banner, with a ride saved and with none: Main is whole under it, its offers live and the notices\'; VIEW VICTORY and a lock tip stand under it', () => {
    const saved: MainView = { ...EARNT, run: true }, unsaved: MainView = { ...saved, trouble: UNSAVED }, bare: MainView = { ...EARNT, trouble: UNSAVED };
    expect(UNSAVED).not.toBe(READ_ONLY);
    expect([readOnly(unsaved), readOnly(bare)]).toEqual([false, false]);
    expect(new Set([momentOf(unsaved), momentOf(saved), momentOf(bare), momentOf(EARNT)]).size).toBe([unsaved, saved, bare, EARNT].length);
    // Nothing is shut: every press is taken as without the banner, the trouble kept in the view it leaves.
    for (const [view, plain] of [[unsaved, saved], [bare, EARNT]] as const) {
      for (const id of [...SHUT_READ_ONLY, ...EARNED.map(doorKey)]) expect(press(view, id), id).toEqual(press(plain, id) === null ? null : { ...press(plain, id), view });
    }
    // VIEW VICTORY and each lock tip stand under the banner, each a moment of its own, and are pressed as without it.
    const owed: MainView = { ...bare, victory: OWED[NONE]! }, tipped: MainView[] = EARNED.map((tip) => ({ ...LOCKED, trouble: UNSAVED, tip }));
    // The dark card of a ride the build cannot read stands under the banner too, a moment of its own (row O2618), pressed as without it.
    const dark: MainView = { ...unsaved, unread: true };
    // A lock tip open beside the card, the gold one and the dark one, stands under the banner too (row O2838); so beside VIEW VICTORY (rev 278 (a)).
    const carded: MainView[] = [unsaved, dark, owed].flatMap((v) => EARNED.map((tip) => ({ ...v, doors: [], tip })));
    const under = [unsaved, bare, owed, ...tipped, dark, ...carded, ...[bare, ...tipped].map((v) => ({ ...v, fresh: true }))].map((v) => momentOf(v));
    expect(new Set(under).size).toBe(under.length);
    for (const view of [owed, ...tipped, dark, ...carded]) expect(momentOf(view)).not.toBe(momentOf({ ...view, trouble: undefined }));
    expect(press(dark, RESUME_CARD)).toEqual({ kind: 'open', view: dark, screen: OPENS.resume });
    expect(press(owed, VIEW_VICTORY)).toEqual({ kind: 'open', view: owed, screen: OPENS.victory, with: { presentation: OWED[NONE] } });
    for (const view of tipped) {
      expect(press({ ...view, tip: null }, doorKey(view.tip!))).toEqual({ kind: 'stay', view });
      expect(press(view, doorKey(view.tip!))).toEqual({ kind: 'stay', view: { ...view, tip: null } });
    }
    const files = FILES.filter((f) => under.includes(f.moment as typeof under[number]));
    const tips: MainView[] = EARNED.map((tip) => ({ ...LOCKED, tip }));
    expect(files).toHaveLength(FILES.filter((f) => [saved, { ...saved, unread: true as const }, EARNT, { ...EARNT, victory: OWED[NONE]! }, ...tips, ...carded.map((v) => ({ ...v, trouble: undefined })), ...[EARNT, ...tips].map((v) => ({ ...v, fresh: true }))].some((v) => momentOf(v) === f.moment)).length);
    for (const of of files) {
      const view = viewOn(of.file.elements), controls = pressable(of.file);
      expect(view.trouble, of.name).toBe(UNSAVED);
      // What the file leaves live is what the plain moment leaves live, and the banner's offers.
      const plain = FILES.find((f) => f.moment === momentOf({ ...view, trouble: undefined }) && f.family === of.family && f.size === of.size)!;
      expect(controls.filter((id) => !OFFERS[UNSAVED].includes(id)).sort(), of.name).toEqual(pressable(plain.file).sort());
      for (const id of OFFERS[UNSAVED]) {
        expect(controls, `${of.name} ${id}`).toContain(id);
        expect(press(view, id), id).toBeNull();
        expect(pressNotice({ trouble: UNSAVED, ground: GROUNDS.find((g) => SCREEN.startsWith(g))! }, id)?.kind, id).toBe('deed');
      }
    }
    for (const other of FILES.filter((f) => !files.includes(f))) for (const id of OFFERS[UNSAVED]) expect(pressable(other.file), other.name).not.toContain(id);
    expect(viewOf(emptyKept(), { ...LOCKED, trouble: UNSAVED })).toEqual({ ...LOCKED, trouble: UNSAVED });
  });
  it('Back closes an open tip and stays; with none open Main is left', () => {
    expect(press({ ...LOCKED, tip: EARNED[NONE]! }, 'back')).toEqual({ kind: 'stay', view: LOCKED });
    expect(press(LOCKED, 'back')).toBeNull();
    expect(press(EARNT, 'back')).toBeNull();
  });
  it('the view of an account: its wallet, the level to win next, its saved ride, its doors; a tip stays open only while its door is locked', () => {
    const empty = emptyKept();
    expect(viewOf(empty)).toEqual(LOCKED);
    const first = levels[NONE]!, done = first.levels.map((l) => l.level);
    const account = { ...empty, gold: done.length, clears: { [first.code!]: done.slice(NONE, done.length - [first].length) }, run: {}, doors: [EARNED[NONE]!] };
    const view = viewOf(account, { ...LOCKED, tip: EARNED[EARNED.length - [first].length]! });
    expect(view).toEqual({ gold: account.gold, open: { land: first.code, level: done[done.length - [first].length] }, run: true, doors: [EARNED[NONE]], tip: EARNED[EARNED.length - [first].length], fresh: false });
    expect(viewOf(account, { ...LOCKED, tip: EARNED[NONE]! }).tip).toBeNull();
    // A land won: the level to win next is the first of the land after it.
    const next = levels[[first].length]!;
    expect(viewOf({ ...empty, clears: { [first.code!]: done } }).open).toEqual({ land: next.code, level: next.levels[NONE]!.level });
  });
});
