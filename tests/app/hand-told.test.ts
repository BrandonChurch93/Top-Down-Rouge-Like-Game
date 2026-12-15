// WHAT A PICK TELLS IS THE RULES' OWN WORD (the lead's ruling of Dec 5, 2026, 9:46 AM MT: "the binder works out
// NO rule"; his order of 9:54 AM MT, the second child). The hand's card bears the tag `Mutation` and the line
// "Your mount gains {stage}." where the door of the cards says the pick would show a new stage of the mount, and
// the tag `Evolve Ready` where it says the pick leaves a weapon ready to evolve that is not ready now
// (src/sim/cards/told.ts `cardTold`; game-plan/GAME-PLAN-text.md l.143, l.144, l.151); never more than the
// binder's own count of tags (l.145). The HUD's slot shows its ready frame and star where the door says the
// carried weapon stands ready (`slotReady`). The fusion's strip is the door's row (src/sim/chests/after.ts
// `weaponsAfter`), and the Armoury's material is the element the rules hold (`factsOf`).
//
// The hands and the builds are MADE (a slot's rank, a relic carried): every expectation is asked of the door on
// the same made state, of the data, or of the composed file. No item, stage, rank, word or place is typed here.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { settingNumber, weapons } from '../../src/data/index';
import { fallbackCard, itemCard } from '../../src/sim/cards/hand';
import { cardTold, slotReady } from '../../src/sim/cards/told';
import { weaponsAfter as rowAfter } from '../../src/sim/chests/after';
import type { HandCard, Slot, State } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { each } from '../../src/ui/bind';
import { materialKey } from '../../src/ui/binders/codex_armoury';
import { changeOf } from '../../src/ui/binders/evolve_fuse_choice';
import { weaponsAfter } from '../../src/ui/binders/fusion';
import * as level from '../../src/ui/binders/level_up';
import { LINES } from '../../src/ui/binders/stable';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { partnerLine } from '../../src/ui/card-lines';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { FUSION, PARENT_A, PARENT_B } from '../ui/binders/run_screens_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutFile, makeCore, toHand } from './helpers';
import { SEED, WINDOW_NAMES, composed, servedLaid, stepTo, windowOf } from './helpers';

/** The moments a live hand of items is shown at (src/ui/flow.ts). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** The moments of the HUD over a live field (src/ui/layouts/hud). */
const HUD_MOMENTS = ['hud_wave', 'hud_chest_arrow', 'hud_guide_arrows_off', 'hud_levelups_waiting'];
/** The keys of the text (game-plan/GAME-PLAN-text.md l.141 to l.151). */
const MUTATION = 'run.card.badge_mutation';
const READY = 'run.card.badge_evolve_ready';
const HELD = 'run.card.badge_held';
const MOUNT_LINE = 'run.card.mutation_line';
/** The binder's own count of the tags a card may bear (src/ui/binders/level_up.ts). */
const MOST = (level as { MOST_TAGS?: number }).MOST_TAGS;
/** The rounding of the sums of a layout's boxes, in its units. */
const HAIR = 1 / 100;
const [X, Y, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
const end = (el: LayoutElement): number => el.box![Y]! + el.box![HEIGHT]!;
const right = (el: LayoutElement): number => el.box![X]! + el.box![WIDTH]!;
const crosses = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! < right(b) - HAIR && b.box![X]! < right(a) - HAIR && a.box![Y]! < end(b) - HAIR && b.box![Y]! < end(a) - HAIR;
const isTag = (el: LayoutElement): boolean => el.name.startsWith('badge ');
/** A line of a card's lower part: a line of its body, a foot, a foot's picture, the foot rule. */
const isLower = (el: LayoutElement): boolean => / (line \d+|foot \d+( picture \d+)?|foot rule)$/.test(el.name);

function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ')) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}

/** An open hand of a first ride, its state, and the build as the ride began it. */
function openHand(): { state: State; ui: RunUi } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  if (state.run.overlay === null || state.run.overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui() };
}
function setHand(state: State, cards: HandCard[]): void {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  overlay.cards = cards;
}

const { state, ui } = openHand();
const began = structuredClone(state.build);
/**
 * The ride's first weapon, the rank it began at (ranks count from it, and a pick gives one rank: the first rank is
 * the step between two), the last rank of the rules, and the relic the rules pair the weapon with.
 */
const OWN = began.weapons[0]!.item;
const FIRST = began.weapons[0]!.rank;
const CAP = settingNumber('rank_cap');
const RELIC = factsOf(OWN)!.relic;
const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
/** The build as the ride began it, with the weapons and the relics a scene carries. */
const carry = (carried: Slot[], relics: Slot[] = []): void => { Object.assign(state.build, structuredClone(began), { weapons: structuredClone(carried), relics: structuredClone(relics) }); };
const ranks = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

/** A made build and the cards shown over it, each a card of the rules' own making against that build. */
interface Scene { what: string; weapons: Slot[]; relics: Slot[]; cards: () => HandCard[] }
const others = Object.keys(weapons).filter((id) => id !== OWN);
const scenes: Scene[] = [
  // The first weapon of an element (and a second weapon of the element the build shows already).
  { what: 'a new weapon', weapons: [slot(OWN, FIRST)], relics: [], cards: () => others.map((id) => itemCard(state, id, false, false)) },
  // The carried weapon, rank by rank, to the rank before the last.
  ...ranks(FIRST, CAP - FIRST).map((rank): Scene => ({ what: `rank ${rank} of the carried weapon`, weapons: [slot(OWN, rank)], relics: [], cards: () => [itemCard(state, OWN, false, false)] })),
  // The last rank, its relic carried; the same card held.
  { what: 'the last rank, the relic carried', weapons: [slot(OWN, CAP - FIRST)], relics: [slot(RELIC, FIRST)], cards: () => [itemCard(state, OWN, false, false), itemCard(state, OWN, true, false)] },
  // The relic of a weapon at its last rank: new, and new and held (one tag more than a card may bear).
  { what: 'the relic of a weapon at its last rank', weapons: [slot(OWN, CAP)], relics: [], cards: () => [itemCard(state, RELIC, false, false), itemCard(state, RELIC, true, false)] },
  // A new weapon of a new element, held.
  { what: 'a new weapon, held', weapons: [slot(OWN, FIRST)], relics: [], cards: () => others.map((id) => itemCard(state, id, true, false)) },
  { what: 'supplies', weapons: [slot(OWN, FIRST)], relics: [], cards: () => [fallbackCard('heal'), fallbackCard('gold')] },
];

describe('a card of the hand tells what the rules\' door tells of its pick', () => {
  // The table of the faces' widths: the lines the mount's line takes are measured, not guessed.
  beforeAll(() => widths());

  it('the binder names how many tags a card may bear', () => {
    expect(MOST).toBeDefined();
    expect(MOST!).toBeGreaterThan(0);
  });

  for (const family of FAMILIES) for (const scale of textScales()) {
    // Whether a card of the shape's files bears a partner's foot: only there is the mount's line asked of a card.
    const footed = MOMENTS.some((moment) => cardsOf(layoutFile('level_up', moment, family, scale).elements).some((card) => kidsOf(card).some((k) => k.text_key?.startsWith('run.card.partner_') === true)));
    it(`${family} at ${scale}: Mutation${footed ? ' and the mount\'s line with the stage\'s name' : ''}, Evolve Ready, neither, as the door says${footed ? '' : '; no line of the mount on a card, where none bears a partner\'s feet'}; never more tags than the binder's count`, () => {
      const found: string[] = [];
      const stages = new Set<string>();
      const seen = { cards: 0, feet: 0, mutation: 0, ready: 0, neither: 0, full: 0, horseshoe: 0 };
      for (const moment of MOMENTS) {
        const file = layoutFile('level_up', moment, family, scale);
        const samples = cardsOf(file.elements);
        expect(samples.length, `${moment}: the file's cards`).toBeGreaterThan(0);
        // The file's own Mutation tag (its horseshoe), where a card of it bears one.
        const sampleTag = samples.flatMap(kidsOf).find((k) => isTag(k) && k.text_key === MUTATION);
        for (const scene of scenes) {
          carry(scene.weapons, scene.relics);
          for (const c of scene.cards()) {
            // The same card in every place of the file.
            setHand(state, samples.map(() => c));
            const told = cardTold(state, c);
            const fallback = c.item === null;
            const stage = told.mount === null ? undefined : nameOf(LINES[told.mount.element.toLowerCase()]![told.mount.stage - 1]!);
            cardsOf(bound('level_up', file, state, ui, true).elements).forEach((card, place) => {
              const where = `${moment} place ${place + 1}, ${scene.what}, ${c.item ?? c.kind}${c.held ? ' held' : ''}`;
              seen.cards += 1;
              const tags = kidsOf(card).filter((k) => isTag(k) && shown(k)).sort((a, b) => a.box![X]! - b.box![X]!);
              const keys = tags.map((k) => k.text_key);
              // What the card would bear: what it is, New (never on a held card: game-plan/GAME-PLAN-text.md l.145), Mutation, Evolve Ready, Held.
              const fresh = c.isNew && !fallback && !c.held;
              const all = 1 + [fresh, told.mount !== null, told.ready, c.held].filter(Boolean).length;
              if (MOST !== undefined && all > MOST) seen.full += 1;
              if (MOST === undefined || keys.length > MOST) found.push(`${where}: ${keys.length} tags (${keys.join(', ')})`);
              if (new Set(keys).size !== keys.length) found.push(`${where}: a tag twice (${keys.join(', ')})`);
              tags.forEach((tag, i) => { const next = tags[i + 1]; if (next !== undefined && right(tag) > next.box![X]! + HAIR) found.push(`${where}: the tag ${tag.text_key} lies on ${next.text_key}`); });
              // Evolve Ready and Held are said nowhere else on the card: they stand wherever they hold.
              if (keys.includes(READY) !== told.ready) found.push(`${where}: Evolve Ready ${keys.includes(READY) ? 'shown' : 'not shown'}, the door says ${told.ready}`);
              if (c.held && !keys.includes(HELD)) found.push(`${where}: a held card without Held (${keys.join(', ')})`);
              // Mutation stands where the door tells a stage, unless the card is full without New.
              const room = MOST === undefined || all - (fresh ? 1 : 0) <= MOST;
              if (told.mount === null ? keys.includes(MUTATION) : room && !keys.includes(MUTATION)) found.push(`${where}: Mutation ${keys.includes(MUTATION) ? 'shown' : 'not shown'}, the door says ${JSON.stringify(told.mount)}`);
              const tag = tags.find((k) => k.text_key === MUTATION);
              if (tag !== undefined && sampleTag?.icon !== undefined) { seen.horseshoe += 1; if (tag.icon !== sampleTag.icon) found.push(`${where}: the Mutation tag bears ${tag.icon}, the file's ${sampleTag.icon}`); }
              if (tag !== undefined) seen.mutation += 1;
              if (told.ready) seen.ready += 1;
              if (told.mount === null && !told.ready) seen.neither += 1;

              // The mount's line: where the door tells a stage, on a card that bears its feet (a place whose file
              // holds a partner's foot, a card the plan gives a partner line).
              const lines = kidsOf(card).filter((k) => k.text_key === MOUNT_LINE && shown(k));
              const feet = kidsOf(samples[place]!).some((k) => k.text_key?.startsWith('run.card.partner_') === true) && partnerLine(c.kind, c.item) !== null;
              if (feet) seen.feet += 1;
              const want = stage !== undefined && feet ? 1 : 0;
              if (lines.length !== want) { found.push(`${where}: ${lines.length} lines of the mount, ${want} told (${JSON.stringify(told.mount)})`); return; }
              const [line] = lines;
              if (line === undefined || stage === undefined) return;
              stages.add(stage);
              if (line.vars?.['stage'] !== stage) found.push(`${where}: the mount gains "${String(line.vars?.['stage'])}", the door's stage is "${stage}"`);
              if (!words(MOUNT_LINE, line.vars).includes(stage)) found.push(`${where}: the line does not name ${stage}`);
              if (line.box![X]! < -HAIR || line.box![Y]! < -HAIR || right(line) > card.box![WIDTH]! + HAIR || end(line) > card.box![HEIGHT]! + HAIR) found.push(`${where}: the mount's line leaves the card`);
              for (const other of kidsOf(card)) if (other !== line && shown(other) && isLower(other) && crosses(line, other)) found.push(`${where}: the mount's line lies on "${other.name}"`);
            });
          }
        }
      }
      carry(began.weapons, began.relics);
      // Each of the lead's cases but one was met: a first stage and a later one by their names, a ready pick, a pick
      // that tells neither, a Mutation tag with the file's horseshoe. The card that would bear more tags than it may
      // is met by none of these builds: the comment over the judge of the list says why, and where its yield is asked.
      expect(seen.cards).toBeGreaterThan(0);
      // Where a card of the shape bears feet the line was met, of a first stage and of a later one. Where none does
      // (the phone held on its side, whose hand a script has laid) no line is laid on a card, and such a card is
      // RIGHT: the mount's line stands on demand and nowhere else (kit/addenda/037-level-up-is-a-moment.md l.130,
      // rule 4; the lead's fr5zt (1) and (2) of Dec 14, 2026, 10:50 PM MT). The last case of this describe asks it.
      expect(seen.feet > 0, 'GUARD OF THE PREMISE: the case met a footed card exactly where a card of the shape\'s files bears a foot').toBe(footed);
      if (seen.feet > 0) expect(stages.size, `the stages named: ${[...stages].join(', ')}`).toBeGreaterThan(1);
      expect(seen.mutation).toBeGreaterThan(0);
      expect(seen.horseshoe).toBeGreaterThan(0);
      expect(seen.ready).toBeGreaterThan(0);
      expect(seen.neither).toBeGreaterThan(0);
      // Since `Held` stands in the place of `New` (game-plan/GAME-PLAN-text.md l.145) no card of these builds would
      // bear more than the count (the door tells no stage and Evolve Ready of one pick here): the yield is asked of
      // the binder's `tagsOf` itself in tests/app/held-tag.test.ts. `seen.full` counts what is met and requires none.
      expect(found.slice(0, 12)).toEqual([]);
    });
  }

  // ON DEMAND, ON A HAND A SCRIPT HAS LAID (kit/addenda/037-level-up-is-a-moment.md l.130, rule 4: "Everything
  // else a card says today stands on demand and nowhere else: [...] the mount's line [...]. On demand is: [...]
  // the sheet over the card, wherever a finger rests on a card for `level_up_long_press_s`, on every shape"; the
  // lead's ruling of Dec 6, 2026, 12:19 PM MT, as tests/ui/binders/hand-detail.test.ts holds it on the CARRIED
  // files: "the stage word above the name, the name, the one line of that stage"). The lead's fr5zt (3) of Dec
  // 14, 2026, 10:50 PM MT, by floor reader 5's read: no case asked it where the page serves the files a script
  // lays (src/ui/laid/level_up/: the phone held on its side). THE ROAD, through the core alone: a first ride to
  // its first hand at rest; every place of the hand set to one card the rules themselves make (`itemCard`) of a
  // weapon the build does not carry whose pick the rules' door says shows a new stage (`cardTold`); a finger
  // rested on the first card for the setting's time. No item, stage, word, size or time is typed here. Row O4177.
  it('ON DEMAND, ON A HAND A SCRIPT HAS LAID (the phone held on its side, at each Text size): a finger rested on a card whose pick would bring a new stage of the mount: the page says the one line of that stage, once', () => {
    const SIDEWAYS: (typeof FAMILIES)[number] = 'sideways_phone';
    const [HAND, RIDE, REST, CARD] = ['level_up', 'menu.title.ride', 'rest', /^card:\d+$/] as const;
    const stageLine = (id: string): string => `card.mutation.${id}.line`;
    const plain = (line: string): string => line.replace(/\s+/g, ' ').trim();
    const page = (window: string) => createCore({ window: windowOf(window), seed: SEED, handMoment: true });
    const window = WINDOW_NAMES.find((name) => page(name).layout().family === SIDEWAYS)!;
    expect(textScales().length, 'GUARD OF THE PREMISE: the Text sizes are not none').toBeGreaterThan(0);
    for (const scale of textScales()) {
      const at = `${window} at Text ${pctOf(scale)}`;
      const core = page(window);
      core.setTextSize(pctOf(scale));
      core.act(RIDE);
      stepTo(core, HAND);
      while (core.ui().handMoment!.name !== REST) if (!core.step()) throw new Error(`${at}: the hand came to no rest`);
      const live = core.state()!;
      const own = live.build.weapons.map((s) => s.item);
      const card = Object.keys(weapons).filter((id) => !own.includes(id)).map((id) => itemCard(live, id, false, false)).find((c) => cardTold(live, c).mount !== null);
      // GUARD OF THE PREMISE: the rules' door tells a new stage of the mount for a weapon this ride can be dealt.
      expect([at, card !== undefined]).toEqual([at, true]);
      const dealt = live.run.overlay !== null && live.run.overlay.kind === 'hand' ? live.run.overlay.cards : [];
      setHand(live, dealt.map(() => ({ ...card! })));
      // GUARD OF THE PREMISE: with the cards set, the page serves the file a script has laid.
      expect([at, servedLaid(core)]).toEqual([at, true]);
      const first = composed(core).controls.find((c) => CARD.test(c.id))!;
      core.handRest({ id: first.id, name: first.name });
      for (let step = 0; step < ticksOf(settingNumber('level_up_long_press_s')); step += 1) core.step();
      // GUARD OF THE PREMISE: the time of the rest is whole and the fact of the finger's rest stands.
      expect([at, (core.ui().handDetail ?? null) !== null]).toEqual([at, true]);
      // THE ASK: the one line of the stage the door names, said once on the page as composed.
      const stage = cardTold(live, card!).mount!.id;
      const said = composed(core).items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [plain(item.text)] : []));
      expect([at, stage, said.filter((line) => line === plain(words(stageLine(stage)))).length]).toEqual([at, stage, 1]);
    }
  }, RIDES_LOOP_MS);
});

describe('the HUD\'s slot shows its ready frame and star where the door says the weapon stands ready', () => {
  const READY_PIECE = /^weapon slot (\d+) ready /;
  const piecesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => READY_PIECE.test(el.name));
  const slotBox = (elements: LayoutElement[], place: number): number[] | undefined => [...each(elements)].find((el) => el.name === `weapon slot ${place}`)?.box;
  const other = others[0]!;
  // Builds: as the ride began; the first weapon ready in the first slot; ready in the second slot, another before it.
  const builds: { what: string; weapons: Slot[]; relics: Slot[] }[] = [
    { what: 'the build as the ride began it', weapons: structuredClone(began.weapons), relics: structuredClone(began.relics) },
    { what: 'the first slot ready', weapons: [slot(OWN, CAP)], relics: [slot(RELIC, FIRST)] },
    { what: 'the second slot ready', weapons: [slot(other, FIRST), slot(OWN, CAP)], relics: [slot(RELIC, FIRST)] },
    { what: 'the last rank without the relic', weapons: [slot(OWN, CAP)], relics: [] },
  ];

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: a ready slot bears the file's own frame and star in its own place, and no other slot does`, () => {
      const found: string[] = [];
      const seen = { ready: 0, moved: 0, bare: 0 };
      for (const moment of HUD_MOMENTS) {
        const file = layoutFile('hud', moment, family, scale);
        // The file's own pair and the slot it stands on.
        const pair = piecesOf(file.elements);
        expect(pair.length, `${moment}: the file's ready pieces`).toBeGreaterThan(0);
        const of = Number(READY_PIECE.exec(pair[0]!.name)![1]);
        const from = slotBox(file.elements, of)!;
        for (const build of builds) {
          carry(build.weapons, build.relics);
          const elements = bound('hud', file, state, ui, true).elements;
          const pieces = piecesOf(elements).filter(shown);
          state.build.weapons.forEach((carried, i) => {
            const place = i + 1;
            const where = `${moment}, ${build.what}, slot ${place}`;
            const own = pieces.filter((el) => Number(READY_PIECE.exec(el.name)![1]) === place);
            if (!slotReady(state, carried.item)) { seen.bare += 1; if (own.length > 0) found.push(`${where}: ${own.map((el) => el.name).join(', ')} shown, the door says not ready`); return; }
            seen.ready += 1;
            if (own.length !== pair.length) { found.push(`${where}: ${own.length} ready pieces shown of the file's ${pair.length}`); return; }
            const to = slotBox(elements, place)!;
            if (place !== of) seen.moved += 1;
            // Each piece stands from its slot as the file's own stands from the file's.
            pair.forEach((piece) => {
              const mine = own.find((el) => el.name === piece.name.replace(`weapon slot ${of}`, `weapon slot ${place}`));
              if (mine === undefined) { found.push(`${where}: no ${piece.name}`); return; }
              const want = [piece.box![X]! + to[X]! - from[X]!, piece.box![Y]! + to[Y]! - from[Y]!, piece.box![WIDTH]!, piece.box![HEIGHT]!];
              if (want.some((v, at) => Math.abs(v - mine.box![at]!) > HAIR)) found.push(`${where}: ${mine.name} at ${JSON.stringify(mine.box)}, as the file's it is ${JSON.stringify(want)}`);
              if (mine.part !== piece.part || mine.state !== piece.state) found.push(`${where}: ${mine.name} is ${mine.part} ${mine.state}, the file's ${piece.part} ${piece.state}`);
            });
          });
          // No ready piece on a slot the build does not fill.
          for (const el of pieces) if (Number(READY_PIECE.exec(el.name)![1]) > state.build.weapons.length) found.push(`${moment}, ${build.what}: ${el.name} shown on an empty slot`);
        }
      }
      carry(began.weapons, began.relics);
      expect(seen.ready).toBeGreaterThan(0);
      expect(seen.moved).toBeGreaterThan(0);
      expect(seen.bare).toBeGreaterThan(0);
      expect(found.slice(0, 12)).toEqual([]);
    });
  }
});

describe('the fusion\'s strip and the Armoury\'s material read the rules', () => {
  it('a fusion that is not ready leaves the strip as the build stands: the row is the door\'s, not the binder\'s own', () => {
    const change = changeOf(FUSION)!;
    // Both parents carried, at the rank a ride begins a weapon with: the door makes no change of it.
    carry([slot(PARENT_A, FIRST), slot(PARENT_B, FIRST)]);
    const row = rowAfter(state, change.into);
    expect(row.map((s) => s.item)).toEqual(state.build.weapons.map((s) => s.item));
    const strip = weaponsAfter(state, change);
    expect(strip.map((s) => s.item)).toEqual(row.map((s) => s.item));
    expect(strip.map((s) => s.fused)).toEqual(row.map((s) => s.form === 'fusion'));
    carry(began.weapons, began.relics);
  });

  it('the Armoury\'s material of every weapon is the element the rules hold for it', () => {
    const ids = Object.keys(weapons);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(materialKey(id), id).toBe(`card.element.${factsOf(id)!.element.toLowerCase()}`);
  });
});
