// The binder of a fusion's reveal: the two weapons used, the weapon made, what it does and the slot that comes
// free, on the four moments; the reveal's own two buttons; when it shows. The fusion is chosen from a chest
// through the rules. Every expectation is read from the data, the state or the file as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, weapons } from '../../../src/data/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { chestTold } from '../../../src/sim/chests/told';
import { buildModules, createSim, firstRideStart, type DataId, type InputBody, type Recipe } from '../../../src/sim/index';
import { chestOf } from '../../../src/ui/binders/chest';
import { bind as bindChoice, changeOf } from '../../../src/ui/binders/evolve_fuse_choice';
import { CONTINUE, KEY_RECIPE, MOMENTS, SKIP, atRest, bind, fusionOf, momentOf, onward, press, revealOf, screens, weaponsAfter } from '../../../src/ui/binders/fusion';
import { BINDERS } from '../../../src/ui/bound';
import type { LayoutElement } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { FUSE, FUSION, PARENT_A, PARENT_B, chestWith, rideOn, uiWith } from './run_screens_helpers';
import { ROAD_BACK, WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, said, showing, wordFaults } from './screens3_helpers';
import { ruled } from './g3-rules';
import { bind as bindHand } from '../../../src/ui/binders/level_up';
import { xpNeed } from '../../../src/sim/cards/xp';
import { SceneModel } from '../../../src/scenes/level/model';
import { weaponLines } from '../../../src/world/effects/index';
import { COMET_BALL } from '../../../src/world/effects/comet';
import pack from '../../../public/assets/common/pack.json';
import { bindHud, named, SLOT_FINAL_PART } from '../../../src/ui/bind';

const SCREEN = screens[0];
const files = everyFile(SCREEN);
const REST = MOMENTS[MOMENTS.length - 1]!;
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const EVOLVE: Recipe = { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] };
const MADE = fusions[FUSION]!.armoury['Shown name']!;
const fileId = (el: LayoutElement): string => el.picture!.split('/').pop()!.split('.')[0]!;
const pictures = (elements: LayoutElement[]): string[] => [...showing(elements)].filter((el) => el.picture !== undefined).map(fileId);
const sayings = (elements: LayoutElement[]): string[] => [...showing(elements)].filter((el) => el.text_key !== undefined || el.name_id !== undefined || el.text !== undefined).map(said);
/** The strip of slots on a card: its slots in order, each with the picture it holds or null. */
const strips = (elements: LayoutElement[]): { part: string; art: string | null; name: string }[] =>
  [...showing(elements)].filter((el) => el.name.startsWith('card ')).flatMap((card) => [...showing([card])]).flatMap((group) => (group.children ?? []).filter((k) => k.part?.startsWith('slot.') === true))
    .map((slot) => ({ part: slot.part!, name: slot.name, art: (slot.children ?? []).find((k) => k.picture !== undefined)?.picture?.split('/').pop()!.split('.')[0] ?? null }));

describe('the binder of a fusion\'s reveal', () => {
  it('names and pictures Pyre of Kings when Frostfire consumes the evolved weapon', () => {
    const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: ['pyre_nova'] }, 1, 'phone', buildModules());
    const { state, ctx, modules, data } = sim;
    for (const id of ['pyre_nova', 'frost_horn']) {
      for (let i = 0; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, id);
    }
    modules.cards.grant(state, ctx, partnerRelic('pyre_nova'));
    const evolved = 'evolved_pyre_of_kings';
    modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolved)!);
    modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    sim.step();
    const accept = (input: InputBody) => {
      while (state.run.overlay && state.run.gateTick < state.run.overlay.inputFrom) sim.step();
      sim.step([input]);
    };
    if (chestOf(state)?.stage === 'reveal') accept({ type: 'skip' });
    const choice = 'evolve_fuse_choice';
    const page = boundBy(bindChoice, choice, fileOf(choice, 'choice_one_fusion', 'upright_phone', ''), state);
    expect(sayings(page)).toContain(words('run.chest.choice_uses_fuse', {
      weapon_a: nameOf(evolved), weapon_b: nameOf('frost_horn'),
    }));
    accept({ type: 'prompt', prompt: 'chestChoice', choice: 'frostfire_maelstrom' });
    const reveal = boundBy(bind, SCREEN, fileOf(SCREEN, 'fusion_m1', 'upright_phone', ''), state);
    const parts = reveal.filter(el => el.name.startsWith('part '));
    expect(pictures(parts)).toEqual([evolved, 'frost_horn']);
    expect(sayings(parts)).toEqual([nameOf(evolved), nameOf('frost_horn')]);
  });

  it('previews the same final slots as combat, then fills Comet’s freed sixth slot from the next hand', () => {
    const start = firstRideStart(), flail = 'spiked_flail', comet = 'comet_flail', bell = 'thunder_bell';
    const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: flail } }, 1, 'computer', buildModules());
    const { state, ctx, modules, data } = sim;
    const scene = new SceneModel();
    const step = (...inputs: InputBody[]) => {
      const { events } = sim.step(inputs);
      scene.tick(state, events);
      return events;
    };
    const press = (input: InputBody) => {
      while (state.run.overlay && state.run.gateTick < state.run.overlay.inputFrom) step();
      return step(input);
    };
    for (const id of [flail, bell, 'iron_bulwark', 'fireball', 'frost_horn', 'censer']) {
      const rank = [flail, bell, 'fireball'].includes(id) ? data.number('rank_cap') : 1;
      for (let i = Number(id === flail); i < rank; i++) modules.cards.grant(state, ctx, id);
    }
    modules.cards.grant(state, ctx, partnerRelic(bell));
    modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
    step();
    modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
    step();
    if (chestOf(state)?.stage === 'reveal') press({ type: 'skip' });
    press({ type: 'prompt', prompt: 'chestChoice', choice: comet });
    const preview = strips(boundBy(bind, SCREEN, fileOf(SCREEN, REST, 'computer', ''), state));
    expect(preview.map(p => p.art)).toEqual([comet, 'evolved_doom_bell', 'iron_bulwark', 'frost_horn', 'censer', null]);
    press({ type: 'prompt', prompt: 'chestCollect' });
    const hud = () => {
      const { elements } = fileOf('hud', 'hud_wave', 'computer', '');
      bindHud(elements, state);
      return preview.map((_, i) => named(elements, 'weapon slot ' + (i + 1))!);
    };
    expect(hud().slice(0, 2).map(s => s.part)).toEqual([SLOT_FINAL_PART, SLOT_FINAL_PART]);
    expect(preview.map(p => p.part)).toEqual(hud().map(s => s.part));
    const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === comet)!.painter;
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: 2.1, y: 0 }, hpMult: 1, hp: 5000, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = ctx.ticks(6);
    const heads: string[] = [];
    for (let i = 0; i < data.stepHz; i++) {
      if (!step().some(e => e.type === 'enemyHit' && e.weapon === comet && e.id === foe.id)) continue;
      for (const q of scene.list(state, 1).filter(q => q.kind === 'shape' && q.look === comet)) {
        paint(q, { now: state.clock.tick, add() {}, picture(key) { if (key === COMET_BALL) heads.push(key); } });
      }
      break;
    }
    expect(heads).toContain(COMET_BALL);
    modules.cards.gainXp(state, ctx, xpNeed(state.xp.level), 'gem');
    for (let i = 0; i < data.stepHz && !state.run.overlay; i++) step();
    const hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw Error('missing hand');
    const position = hand.cards.findIndex(c => c.kind === 'weapon' && c.isNew);
    const item = hand.cards[position]!.item!;
    expect([flail, 'fireball']).not.toContain(item);
    const offered = boundBy(bindHand, 'level_up', fileOf('level_up', 'hand_standard', 'computer'), state);
    const card = [...showing(offered)].filter(e => e.role === 'row' && e.name.startsWith('card '))[position]!;
    expect(pictures([card])).toContain(item);
    expect(hud()[5]!.children).toBeUndefined();
    press({ type: 'pick', position });
    expect(state.build.weapons[5]).toMatchObject({ item, rank: 1 });
    expect(hud()[5]!.children?.some(c => c.picture === 'art/cache/' + item + '.webp')).toBe(true);
    for (let i = 0; i < ctx.ticks(3); i++) {
      if (step({ type: 'face', x: 1000, y: 0, side: 1 }).some(e => e.type === 'enemyHit' && e.weapon === item)) return;
    }
    throw Error('missing attack from ' + item);
  });
  it('is found by its file; its moments are the folder\'s, in the reveal\'s order', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect([...MOMENTS].sort()).toEqual(momentsOf(SCREEN).sort());
    expect(files.length).toBeGreaterThan(0);
  });

  it('the reveal is the app\'s: with none given the screen does not show; with one it runs moment by moment to the card at rest', () => {
    const { state } = chestWith([FUSE]);
    expect(fusionOf(state)).toEqual(changeOf(FUSION));
    expect(chestOf(state)!.stage).toBe('summary');
    // No field of the state says how far a reveal has come (exact-rules D7: the reveal is visual only).
    expect(momentOf(state, uiWith())).toBeNull();
    let reveal = revealOf(state)!;
    expect(reveal.chestId).toBe(chestOf(state)!.chestId);
    for (const moment of MOMENTS) {
      expect(momentOf(state, uiWith({ reveal }))).toBe(moment);
      expect(atRest(reveal)).toBe(moment === REST);
      reveal = onward(reveal);
    }
    expect(momentOf(state, uiWith({ reveal }))).toBe(REST);
    // Another chest's reveal, a lost controller, an evolution, a chest with no change, no chest: not this screen.
    expect(momentOf(state, uiWith({ reveal: { ...reveal, chestId: reveal.chestId + 1 } }))).toBeNull();
    expect(momentOf(state, { ...uiWith({ reveal }), controllerLost: true })).toBeNull();
    const evolved = chestWith([EVOLVE]).state;
    expect(fusionOf(evolved)).toBeNull();
    expect(revealOf(evolved)).toBeNull();
    expect(momentOf(evolved, uiWith({ reveal: { chestId: chestOf(evolved)!.chestId, step: 0 } }))).toBeNull();
    expect(revealOf(chestWith([]).state)).toBeNull();
    expect(revealOf(rideOn().state)).toBeNull();
  });

  it('Skip lands on the card at rest, CONTINUE there leaves the reveal, Back and every other press do nothing', () => {
    const first = revealOf(chestWith([FUSE]).state)!;
    const rest = press(first, SKIP)!;
    expect(atRest(first)).toBe(false);
    expect(atRest(rest)).toBe(true);
    expect(press(onward(first), SKIP)).toEqual(rest);
    expect(press(rest, SKIP)).toEqual(rest);
    expect(press(first, CONTINUE)).toEqual(first);
    expect(press(rest, CONTINUE)).toBeNull();
    for (const reveal of [first, rest]) expect(press(reveal, ROAD_BACK)).toEqual(reveal);
    // The controls the files leave live are these two and no other: Skip before the rest, CONTINUE on it.
    const { state } = chestWith([FUSE]);
    for (const moment of MOMENTS) {
      for (const window of WINDOWS) {
        const made = inWindow(bind, SCREEN, moment, window, state);
        expect(made).not.toBeNull();
        expect(made!.controls.filter((k) => k.enabled).map((k) => k.id)).toEqual([moment === REST ? CONTINUE : SKIP]);
      }
    }
  });

  it('every moment names the weapon made and shows its two parents or the card of what is made, in every file', () => {
    const { state } = chestWith([FUSE]);
    const parents = [PARENT_A, PARENT_B].map(nameOf);
    expect(new Set([MADE, ...parents]).size).toBe(parents.length + 1);
    for (const { moment, file } of files) {
      const before = JSON.stringify(file);
      const elements = boundBy(bind, SCREEN, file, state);
      expect(JSON.stringify(file)).toBe(before);
      const says = sayings(elements);
      expect(says).toContain(words('run.fuse.title'));
      expect(says).toContain(MADE);
      expect(wordFaults(elements)).toEqual([]);
      const cards = [...showing(elements)].filter((el) => el.name.startsWith('card ') && (el.children ?? []).some((k) => k.picture !== undefined));
      const made = cards.filter((card) => pictures(card.children ?? []).includes(FUSION));
      const used = cards.filter((card) => !made.includes(card));
      if (used.length > 0) {
        // The two weapons used, each by its picture and its name, in the data's order; no card of the weapon made yet.
        expect(made).toEqual([]);
        expect(used.map((card) => pictures(card.children ?? []))).toEqual([[PARENT_A], [PARENT_B]]);
        expect(used.map((card) => sayings(card.children ?? []))).toEqual(parents.map((name) => [name]));
      } else {
        expect(made.length).toBe(1);
        const card = sayings(made[0]!.children ?? []);
        expect(card).toContain(MADE);
        const recipe = words(KEY_RECIPE, { weapon_a: parents[0]!, weapon_b: parents[1]! });
        if (moment === REST) {
          expect(card).toContain(words(`card.fusion.${FUSION}.desc`));
          expect(card).toContain(words('run.fuse.slot_freed'));
          const stages = chestTold(state, chestOf(state)!)[0]!;
          const cues = [...showing(elements)].filter(el => el.name.startsWith('mount cue cut-out'));
          expect(cues.map(fileId)).toEqual(stages.map(stage => stage.id));
        } else expect(card).toContain(recipe);
      }
    }
  });

  it('the card at rest shows the weapons as the fusion leaves them: the fusion in the earlier parent\'s slot, the other gone, the next slot freed', () => {
    const { state } = chestWith([FUSE]);
    const change = fusionOf(state)!;
    const carried = state.build.weapons.map((slot) => slot.item);
    const after = weaponsAfter(state, change);
    // exact-rules D4, as the rules make it at Collect: one weapon fewer, the fusion where the earlier parent stood.
    expect(after.length).toBe(carried.length - 1);
    expect(after.findIndex((slot) => slot.item === FUSION)).toBe(Math.min(carried.indexOf(PARENT_A), carried.indexOf(PARENT_B)));
    expect(after.filter((slot) => slot.fused).map((slot) => slot.item)).toEqual([FUSION]);
    expect(after.map((slot) => slot.item).filter((item) => item === PARENT_A || item === PARENT_B)).toEqual([]);
    const collected = chestWith([FUSE]);
    for (let overlay = collected.state.run.overlay; overlay !== null && collected.state.run.gateTick < overlay.inputFrom; overlay = collected.state.run.overlay) collected.step([]);
    collected.step([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(chestOf(collected.state)).toBeNull();
    expect(collected.state.build.weapons.map((slot) => slot.item)).toEqual(after.map((slot) => slot.item));
    // Once made, the build is shown as it stands.
    expect(weaponsAfter(collected.state, change)).toEqual(after);
    for (const { file } of files.filter((f) => f.moment === REST)) {
      const composed = strips(file.elements);
      const strip = strips(boundBy(bind, SCREEN, file, state));
      expect(composed.length).toBeGreaterThan(0);
      expect(strip.length).toBe(composed.length);
      expect(strip.length).toBeGreaterThan(after.length);
      expect(strip.map((slot) => slot.art)).toEqual(composed.map((_, i) => after[i]?.item ?? null));
      // The fusion's slot wears the part the file gives the sample's fusion; the freed slot's name follows the weapons.
      const final = composed.find((slot) => slot.art !== null && slot.part !== composed[0]!.part)!.part;
      expect(strip.map((slot) => slot.part === final)).toEqual(composed.map((_, i) => after[i]?.final === true));
      const freed = composed.filter((slot) => slot.art === null)[0]!.name;
      expect(strip.findIndex((slot) => slot.name === freed)).toBe(after.length);
      expect(new Set(strip.map((slot) => slot.name)).size).toBe(strip.length);
    }
  });

  it('leaves a file as it stands with no run, no chest or a chest that made no fusion', () => {
    const others = [chestWith([EVOLVE]).state, chestWith([]).state, rideOn().state];
    const own = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => el.name_id !== undefined || /^(part \d+|card .*|new card.*)$/.test(el.name));
    for (const { file } of files) {
      expect(boundBy(bind, SCREEN, file)).toEqual(ruled(file.elements));
      expect(own(file.elements).length).toBeGreaterThan(0);
      for (const state of others) expect(own(boundBy(bind, SCREEN, file, state))).toEqual(own(ruled(file.elements)));
    }
  });
});
