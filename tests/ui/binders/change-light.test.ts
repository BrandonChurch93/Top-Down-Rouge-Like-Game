// THE LIGHT BEHIND THE NEW WEAPON ON THE CHOICE OF A CHANGE (the look sample's line evolve_fuse_choice 147; the
// lead's order of Dec 9, 2026, 2:26 PM MT: "the light behind the new weapon on the evolution and fusion choice
// ... YOU are its painter"). Before: "the picture's glow only" (research/round7/compose/STAND-INS.md l.378).
// WHAT IS RUN: the binder of the choice on every carried file of its screen (four shapes, three text sizes),
// under a chest a real ride opens at its choice (as tests/ui/binders/evolve_fuse_choice.test.ts opens it), and
// the composer on the bound file in the four judged windows. No name and no number of the game is typed: the
// changes are the data's first fusion and its parents' evolved forms; what a light must be is read from the
// file's own boxes and from the look (src/ui/change-light.ts).
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../../src/sim/cards/pool';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { bind, screens } from '../../../src/ui/binders/evolve_fuse_choice';
import { CHANGE_LIGHT, LIGHT, layLights, lightBehind } from '../../../src/ui/change-light';
import type { LayoutElement } from '../../../src/ui/layouts';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../fit/patience';
import { WINDOWS, boundBy, everyFile, familyOf, fileOf, inWindow, momentsOf } from './screens3_helpers';

const SCREEN = screens[0];
const FIRST = 1;
const SEED = 1;
const HALF = 2;
const HALF_TURN = 180;
/** The side of a box the last test makes for itself, in a layout's units: no number of the game. */
const MADE_SIDE = 96;
/** A hair of a layout's unit: what two sums of the same boxes may differ by. */
const HAIR = 1e-6;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const PARENTS = fusions[FUSION]!.parents as [DataId, DataId];
const evolve = (base: DataId): Recipe => ({ into: weapons[base]!.armoury['Evolved ID']!, kind: 'evolve', from: [base, partnerRelic(base)] });
const RECIPES: Recipe[] = [evolve(PARENTS[0]), { into: FUSION, kind: 'fuse', from: [...PARENTS] }, evolve(PARENTS[1])];

/** The state of a ride whose chest stands open at its choice of the test's changes. */
function atChoice(): State {
  const base = buildModules();
  const modules: Modules = {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => structuredClone(RECIPES) },
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const parent of PARENTS) {
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
  const sim = createSim(firstRideStart(), SEED, 'computer', modules);
  while (sim.state.run.overlay === null) sim.step([]);
  const wait = (): void => { for (let o = sim.state.run.overlay; o !== null && sim.state.run.gateTick < o.inputFrom; o = sim.state.run.overlay) sim.step([]); };
  wait();
  if (chestOf(sim.state)?.stage === 'reveal') { sim.step([{ type: 'skip' }]); wait(); }
  expect(chestOf(sim.state)?.stage).toBe('choice');
  return sim.state;
}

const isLight = (el: LayoutElement): boolean => el.name.endsWith(` ${LIGHT}`);
/** Every picture on show under an element, with what holds it and what lies just before it there. */
function pictures(el: LayoutElement, out: { picture: LayoutElement; holder: LayoutElement; before: LayoutElement | undefined }[] = []): typeof out {
  if (el.hidden === true) return out;
  (el.children ?? []).forEach((kid, i, all) => {
    if (kid.hidden === true) return;
    if (kid.picture !== undefined) out.push({ picture: kid, holder: el, before: all[i - 1] });
    pictures(kid, out);
  });
  return out;
}
const cardsOf = (elements: LayoutElement[]): LayoutElement[] => {
  const out: LayoutElement[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) if (el.hidden !== true) { if (el.name.startsWith('card ')) out.push(el); else walk(el.children ?? []); } };
  walk(elements);
  return out;
};
const middle = (box: number[]): { x: number; y: number } => ({ x: box[0]! + box[2]! / HALF, y: box[1]! + box[3]! / HALF });

describe('the light behind the new weapon on the choice of a change', () => {
  it('every picture a card of every carried file shows has ONE light, laid just before it, about the middle of the picture\'s box; a cue the binder takes off and a card with no picture have none', () => {
    const state = atChoice();
    let cards = 0;
    for (const { moment, family, size, file } of everyFile(SCREEN)) {
      const at = `${moment} ${family}${size}`;
      const elements = boundBy(bind, SCREEN, file, state);
      for (const card of cardsOf(elements)) {
        // (A file too narrow for whole cards sets a card's words apart with no picture: no light there.)
        const found = pictures(card);
        for (const { picture, before } of found) {
          expect(before !== undefined && isLight(before), `${at}: ${card.name}: ${picture.name} has its light just before it`).toBe(true);
          const [m, p] = [middle(before!.box!), middle(picture.box!)];
          expect(Math.abs(m.x - p.x), `${at}: ${card.name}: across`).toBeLessThan(HAIR);
          expect(Math.abs(m.y - p.y), `${at}: ${card.name}: up and down`).toBeLessThan(HAIR);
        }
        const lights: LayoutElement[] = [];
        const walk = (el: LayoutElement): void => { if (isLight(el)) lights.push(el); else (el.children ?? []).forEach(walk); };
        walk(card);
        expect(lights.length, `${at}: ${card.name}: as many lights as pictures on show`).toBe(found.length);
        cards += found.length;
      }
    }
    expect(cards).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('NO RAY LEAVES THE ROOM THE FILE GIVES THE PICTURE: both tips of every ray stand in the holder\'s box less the margin the picture keeps from its nearest side, and every ray turns about the light\'s middle', () => {
    const state = atChoice();
    let rays = 0;
    for (const { moment, family, size, file } of everyFile(SCREEN)) {
      const at = `${moment} ${family}${size}`;
      for (const card of cardsOf(boundBy(bind, SCREEN, file, state))) {
        for (const { picture, holder, before } of pictures(card)) {
          const light = before!;
          const [px, py, pw, ph] = picture.box as [number, number, number, number];
          const [, , hw, hh] = holder.box as [number, number, number, number];
          const margin = Math.max(0, Math.min(px, py, hw - px - pw, hh - py - ph));
          const own = { x: light.box![2]! / HALF, y: light.box![3]! / HALF };
          for (const ray of (light.children ?? []).filter((k) => k.rotate !== undefined)) {
            const mid = middle(ray.box!);
            expect(Math.abs(mid.x - own.x) + Math.abs(mid.y - own.y), `${at}: ${ray.name} turns about the light's middle`).toBeLessThan(HAIR);
            const a = (ray.rotate! * Math.PI) / HALF_TURN, half = ray.box![2]! / HALF;
            for (const way of [1, -1]) {
              const tip = { x: light.box![0]! + own.x + way * half * Math.cos(a), y: light.box![1]! + own.y + way * half * Math.sin(a) };
              expect(tip.x, `${at}: ${ray.name}: left`).toBeGreaterThanOrEqual(margin - HAIR);
              expect(tip.y, `${at}: ${ray.name}: top`).toBeGreaterThanOrEqual(margin - HAIR);
              expect(tip.x, `${at}: ${ray.name}: right`).toBeLessThanOrEqual(hw - margin + HAIR);
              expect(tip.y, `${at}: ${ray.name}: foot`).toBeLessThanOrEqual(hh - margin + HAIR);
            }
            rays += 1;
          }
        }
      }
    }
    expect(rays).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('IN THE FOUR WINDOWS the light is drawn UNDER its picture and over its card\'s face: a glow that fades round its middle, then rays that fade along their length and are turned, then the picture', () => {
    const state = atChoice();
    let seen = 0;
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const page = inWindow(bind, SCREEN, moment, window, state);
        if (page === null) continue;
        const items = page.items;
        // The pictures of what the test's changes make (the build's own pictures in the top band are not a card's).
        const arts = items.map((item, n) => ({ item, n })).filter(({ item }) => item.kind !== 'text' && item.art !== undefined && RECIPES.some((r) => item.art!.address.includes(`/${r.into}.`)));
        for (const { item: art, n } of arts) {
          const at = `${window} ${moment} item ${n}`;
          // The light's items are the run of washes and glows that ends just before the picture.
          let from = n;
          while (from > 0) { const b = items[from - 1]!; if (b.kind === 'text' || (b.glow === undefined && b.wash === undefined)) break; from -= 1; }
          const light = items.slice(from, n);
          const glows = light.filter((i) => i.kind !== 'text' && i.glow !== undefined);
          const rays = light.filter((i) => i.kind !== 'text' && i.wash !== undefined);
          expect(glows.length, `${at}: one glow`).toBe(1);
          expect(light[0], `${at}: the glow first`).toBe(glows[0]);
          expect(rays.length, `${at}: its rays`).toBeGreaterThan(0);
          expect(rays.length, `${at}: no more rays than the look's spokes`).toBeLessThanOrEqual(CHANGE_LIGHT.spokes.length);
          const mid = { x: art.rect.x + art.rect.width / HALF, y: art.rect.y + art.rect.height / HALF };
          const glow = glows[0]!;
          if (glow.kind !== 'text') {
            expect(Math.abs(glow.glow!.centre.x - mid.x), `${at}: the glow's middle, across`).toBeLessThan(1);
            expect(Math.abs(glow.glow!.centre.y - mid.y), `${at}: the glow's middle, up and down`).toBeLessThan(1);
          }
          for (const ray of rays) {
            if (ray.kind === 'text') continue;
            expect(ray.turn, `${at}: a ray is turned`).toBeDefined();
            const about = ray.about ?? { x: ray.rect.x + ray.rect.width / HALF, y: ray.rect.y + ray.rect.height / HALF };
            expect(Math.abs(about.x - mid.x) + Math.abs(about.y - mid.y), `${at}: a ray is turned about the picture's middle`).toBeLessThan(HALF);
          }
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('IN THE FOUR WINDOWS EVERY PICTURE A CARD SHOWS IS DRAWN: the new weapon\'s own file, whole in its box, in every window as often as the bound file\'s cards show a picture (a cut counted in the planning\'s picture, which the site does not hold, would leave a bare plate)', () => {
    const state = atChoice();
    let seen = 0;
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const page = inWindow(bind, SCREEN, moment, window, state);
        if (page === null) continue;
        const shown = cardsOf(boundBy(bind, SCREEN, fileOf(SCREEN, moment, familyOf(window)), state)).flatMap((card) => pictures(card));
        // A card past a window that scrolls is made when the player comes to it (LEAD-RULINGS.md LR360): the made
        // pictures are counted at rest and with each of the page's windows at its end, as a set of addresses,
        // against the set of the shown pictures' own.
        const made = (items: typeof page.items): string[] => items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined && RECIPES.some((r) => item.art!.address.includes(`/${r.into}.`)) ? [item.art.address] : []));
        const far = inWindow(bind, SCREEN, moment, window, state, Object.fromEntries(page.scrolls.map((list) => [list.name, list.over])));
        const drawn = new Set([...made(page.items), ...made(far?.items ?? [])]);
        expect(drawn.size, `${window} ${moment}: pictures drawn of ${shown.length} on show`).toBe(new Set(shown.map(({ picture }) => picture.picture)).size);
        for (const { picture } of shown) expect(picture.crop, `${window} ${moment}: ${picture.name} is not cut`).toBeUndefined();
        seen += shown.length;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the light by itself: null for a picture with no box or no size; laid twice it stands once; a hidden picture gets none', () => {
    expect(lightBehind({ name: 'a' })).toBeNull();
    expect(lightBehind({ name: 'a', box: [0, 0, 0, 0] })).toBeNull();
    const side = MADE_SIDE;
    const holder: LayoutElement = { name: 'holder', box: [0, 0, side * HALF, side * HALF], children: [
      { name: 'shown', box: [side / HALF, side / HALF, side, side], picture: 'art/a.webp' },
      { name: 'not shown', box: [0, 0, side, side], picture: 'art/b.webp', hidden: true },
    ] };
    expect(layLights(holder)).toBe(1);
    expect(layLights(holder)).toBe(0);
    expect(holder.children!.map((k) => k.name)).toEqual([`shown ${LIGHT}`, 'shown', 'not shown']);
  }, READS_FILES_MS);
});
