// THE DATA'S LINE ON THE SECOND CUE OF AN ELITE CARD PLAYED AT A DEATH (the mapper's row O1380, its second
// step; the lead's order of Dec 5, 2026, 1:31 AM MT: "(1) enemies: the signal at that tick; (2) data: a line
// on it in views.eliteMoveSounds.onDeath; (3) sound: plays it").
//
// THE PLAN: game-plan/ENEMIES-behaviours.md, the card "Backlog Brood, elite Splitter on death": l.351, "Start
// the second cue 0.55 s after the first strike ends"; l.352, "Two separate split or chitter cues, the second
// quieter from beneath the crust."
//
// THE SIGNAL: since round T58 the rules say the moment (tests/sim/enemies/brood-second-cue.test.ts, the
// enemies' builder's): one attackBeat on the tick the second group's birth circles are laid, its attack the
// card's name up to its comma, its body the dead elite's.
//
// WHAT IS ASKED:
//   1. a card played at a death whose block gives a second cue holds `second`: the trigger of an attack's
//      beat, a beat that trigger's lines know, and for every cue of the card's first cue one line a body, keyed
//      by the body, the card's own attack and that beat; the plan's words of the second's sound stand on the
//      line of the card's sound and the words that give the second cue on a line of the card's own block;
//   2. `eliteMoveSecondLines(cue)` gives those lines and none for a cue of no such card, and no line of them
//      starts a cue by any other list of the data (a cue is not started twice);
//   3. IN PLAY, for the Splitter of every land's roster, killed as an elite in the enemies' own bed of hands:
//      the beat the rules send at the second cue is keyed, as the sound keys a beat of an attack
//      (`body|attack|beat`), by a line of `second` under a cue that the same body's first cue starts.
// NOT asked: how much quieter the second is. No line of game-plan/SOUND.md names this cue, so the data holds
// the plan's words and no level; the play is the sound's (step 3). No name of a card, no cue and no number of
// the game is typed here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eliteMoveDeathLines, eliteMoveSecondLines, eliteMoveSoundLines, soundTriggerLines, soundTriggers, views, SOUND_KEY_JOIN } from '../../src/data/index';
import type { SoundTriggerLine } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import { buildData } from '../../src/sim/contract/index';
import type { SimEvent } from '../../src/sim/contract/index';
import { num } from '../../src/sim/enemies/reads';
import { splitter } from '../../src/sim/enemies/splitter';
import { VIEW_OF_ONE } from '../sim/enemies/driver';
import { makeHandBed } from '../sim/enemies/handbed';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. The first two read the made
// data and a file of the plan; the third runs the enemies' own hands.
const READS_MADE_DATA_MS = 60_000;
const RUNS_THE_LOOP_MS = 240_000;

interface Second { trigger: string; beat: string; cues: Record<string, SoundTriggerLine[]>; words: string }
interface Death { regular: string; trigger: string; cues: Record<string, SoundTriggerLine[]>; words: string; second?: Second }
interface Prov { cardsFile: string; cards: Record<string, { line: number }>; onDeath: Record<string, { line: number; second?: { line: number; words: string } }> }
const prov = (viewsProvenance as unknown as { eliteMoveSounds: Prov }).eliteMoveSounds;
const planLines = (file: string): string[] => readFileSync(file, 'utf8').split('\n');

const view = views.eliteMoveSounds;
const deaths = view.onDeath.order.map((card) => ({ card, d: view.onDeath.cards[card] as unknown as Death }));
const withSecond = deaths.filter((x) => x.d.second !== undefined) as { card: (typeof deaths)[number]['card']; d: Death & { second: Second } }[];
describe('the data\'s line on the second cue of an elite card played at a death (ENEMIES-behaviours.md l.351, l.352; row O1380)', () => {
  it('a card whose block gives a second cue holds the lines of it: one a body under each cue of its first cue, keyed by the body, the card\'s attack and the beat, with the plan\'s words', () => {
    expect(withSecond.length, 'no card played at a death holds a second cue').toBeGreaterThan(0);
    const beats = new Set(Object.values(soundTriggers.cues).flat().filter((l) => l.trigger === view.trigger).map((l) => l.key.split(SOUND_KEY_JOIN).at(-1)!));
    for (const { card, d } of withSecond) {
      const s = d.second;
      const attack = view.cards[card].attack;
      expect(s.trigger, card).toBe(view.trigger);
      expect(s.trigger, card).not.toBe(d.trigger);
      expect(beats.has(s.beat), `${card}: the beat "${s.beat}" is a beat of ${view.trigger}'s lines`).toBe(true);
      // the same cues as the first cue, the same bodies in the same order, each line keyed body|attack|beat
      expect(Object.keys(s.cues), card).toEqual(Object.keys(d.cues));
      for (const [cue, first] of Object.entries(d.cues)) {
        expect(first.length, cue).toBeGreaterThan(0);
        expect(s.cues[cue], cue).toEqual(first.map((l) => ({ trigger: s.trigger, key: [l.key.split(SOUND_KEY_JOIN)[0], attack, s.beat].join(SOUND_KEY_JOIN) })));
      }
      // the plan's words: the second's sound on the line of the card's sound, the second cue in the card's block
      const lines = planLines(prov.cardsFile);
      const at = prov.onDeath[card]!;
      expect(s.words.length, card).toBeGreaterThan(0);
      expect(d.words.includes(s.words), card).toBe(true);
      expect(d.words.length, card).toBeGreaterThan(s.words.length);
      expect(lines[at.line - 1]!.includes(s.words), card).toBe(true);
      expect(at.second, card).toBeDefined();
      expect(at.second!.words.length, card).toBeGreaterThan(0);
      expect(lines[at.second!.line - 1]!.includes(at.second!.words), card).toBe(true);
      expect(at.second!.line, card).toBeGreaterThan(prov.cards[card]!.line);
      expect(lines.slice(prov.cards[card]!.line, at.second!.line - 1).filter((l) => /^#{1,6} /.test(l)).length, card).toBe(0);
    }
  }, READS_MADE_DATA_MS);

  it('eliteMoveSecondLines(cue) gives those lines and none for a cue of no such card; no line of them starts a cue by another list of the data', () => {
    expect(withSecond.length).toBeGreaterThan(0);
    const mine = new Set<string>();
    for (const { d } of withSecond) {
      for (const [cue, lines] of Object.entries(d.second.cues)) {
        expect(eliteMoveSecondLines(cue), cue).toEqual(lines);
        for (const l of lines) mine.add(`${l.trigger} ${l.key}`);
      }
    }
    const none = Object.keys(soundTriggers.cues).find((cue) => !withSecond.some(({ d }) => cue in d.second.cues))!;
    expect(none).toBeDefined();
    expect(eliteMoveSecondLines(none)).toEqual([]);
    // every key once among the second's own, and in no other list
    expect(mine.size).toBe(withSecond.flatMap(({ d }) => Object.values(d.second.cues).flat()).length);
    for (const cue of Object.keys(soundTriggers.cues)) {
      for (const l of [...soundTriggerLines(cue), ...eliteMoveSoundLines(cue), ...eliteMoveDeathLines(cue)]) expect(mine.has(`${l.trigger} ${l.key}`), `${cue}: ${l.key}`).toBe(false);
    }
  }, READS_MADE_DATA_MS);

  // The Splitter of every land's roster: the body whose first cue the card's lines start.
  const data = buildData();
  const bodies = data.tables.rosters.flatMap((land) => land.bodies.map((b) => ({ land: land.code, name: b.name })));
  const SNAP = 'Shell Snap, Splitter';
  const SPLIT = 'Split, Splitter on death';

  it('in play: the beat the rules send at the second cue of every land\'s elite Splitter is keyed by a line of `second`, under a cue its own first cue starts', () => {
    expect(withSecond.length).toBeGreaterThan(0);
    let asked = 0;
    for (const { card, d } of withSecond) {
      const attack = view.cards[card].attack;
      const firstBodies = new Map<string, string[]>();
      for (const [cue, lines] of Object.entries(d.cues)) for (const l of lines) (firstBodies.get(l.key.split(SOUND_KEY_JOIN)[0]!) ?? firstBodies.set(l.key.split(SOUND_KEY_JOIN)[0]!, []).get(l.key.split(SOUND_KEY_JOIN)[0]!)!).push(cue);
      expect(firstBodies.size, card).toBeGreaterThan(1);
      const met = new Set<string>();
      for (const b of bodies) {
        // The enemies' bed at a view of one, the rider clear of the Snap and of the brood's places.
        const bed = makeHandBed([splitter], undefined, VIEW_OF_ONE);
        bed.rider({ x: num(SNAP, 'range_L') + num(SPLIT, 'childOffset_L') + num(SPLIT, 'childOffset_L'), y: 0 });
        let e;
        try { e = bed.put(b.land, b.name, 'elite', { x: 0, y: 0 }); } catch { continue; }
        if (!firstBodies.has(e.body)) continue;
        const told: Extract<SimEvent, { type: 'attackBeat' }>[] = [];
        const take = (): void => { for (const ev of bed.ctx.takeEvents()) if (ev.type === 'attackBeat' && ev.attack === attack) told.push(ev); };
        take();
        bed.kill(e);
        take();
        // Through the first group's tell and rise, the gap and the second's tell: the cue is said once.
        bed.step(bed.ctx.ticks(num(SPLIT, 'tell_s')) + bed.ctx.ticks(num(SPLIT, 'rise_s')) + bed.ctx.ticks(num(card, 'secondGap_s')) + bed.ctx.ticks(num(card, 'secondTell_s')), take);
        expect(told.length, `${b.land}, ${b.name}: beats of ${attack}`).toBe(1);
        const ev = told[0]!;
        expect(ev.body, `${b.land}, ${b.name}`).toBe(e.body);
        const key = [ev.body, ev.attack, ev.beat].join(SOUND_KEY_JOIN);
        const under = Object.entries(d.second.cues).filter(([, lines]) => lines.some((l) => l.trigger === ev.type && l.key === key)).map(([cue]) => cue);
        expect(under, `${b.land}, ${b.name}: "${key}"`).toEqual(firstBodies.get(e.body));
        met.add(e.body);
        asked++;
      }
      // every body of the card's lines was killed and heard
      expect([...met].sort(), card).toEqual([...firstBodies.keys()].sort());
    }
    expect(asked).toBeGreaterThan(1);
    console.log(`[brood-second-cue-line] ${asked} bodies killed as elites; each beat keyed by a line of second`);
  }, RUNS_THE_LOOP_MS);
});
