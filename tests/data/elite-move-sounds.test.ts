// The sound of an elite form's move (views.eliteMoveSounds, `eliteMoveSoundLines(cue)`): "the elite form of a
// regular enemy's move plays the regular's sound one fixed step lower, set once here: a playback rate of ..."
// (game-plan/SOUND.md, section 5.3; the lead's ruling of Dec 4, 2026, 11:37 PM MT: the plan's line rules). No
// name of a card and no number is typed here: the rate is held to the figures of the plan's own line, and each
// line to the line of the regular's move in the sound triggers.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { soundCues, eliteMoveDeathLines, eliteMoveSoundLines, soundTriggerLines, soundTriggers, views, SOUND_KEY_JOIN } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

interface Prov { file: string; line: number; words: string; where: string; cardsFile: string; cards: Record<string, { line: number; regularLine: number; behaviourLine: number }>; onDeath: Record<string, { line: number }> }
const prov = (viewsProvenance as unknown as { eliteMoveSounds: Prov }).eliteMoveSounds;
const planLine = (file: string, line: number): string => readFileSync(file, 'utf8').split('\n')[line - 1]!;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and two files of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the sound of an elite form\'s move', () => {
  it('holds the rate in the figures of the plan\'s own line, a rate below one', () => {
    const view = views.eliteMoveSounds;
    expect(prov.line).toBeGreaterThan(0);
    const line = planLine(prov.file, prov.line);
    expect(line.includes(prov.words)).toBe(true);
    expect(prov.words.includes(String(view.rate))).toBe(true);
    // "one fixed step lower": a rate that lowers
    expect(view.rate).toBeGreaterThan(0);
    expect(view.rate).toBeLessThan(1);
  }, READS_MADE_DATA_MS);

  it('gives every elite card the lines of the regular\'s move that stands before it in the plan, with its own attack\'s name', () => {
    const view = views.eliteMoveSounds;
    expect(view.order.length).toBeGreaterThan(0);
    let lines = 0;
    for (const card of view.order) {
      const c = view.cards[card];
      const at = prov.cards[card]!;
      expect(planLine(prov.cardsFile, at.line).endsWith(` ${card}`), card).toBe(true);
      expect(planLine(prov.cardsFile, at.regularLine).endsWith(` ${c.regular}`), card).toBe(true);
      expect(at.regularLine, card).toBeLessThan(at.line);
      expect(card.startsWith(`${c.attack}, `), card).toBe(true);
      expect(c.regular.startsWith(`${c.regularAttack}, `), card).toBe(true);
      lines += c.lines;
    }
    expect(lines).toBe(view.counts.lines);
    const cues = Object.keys(view.cues);
    expect(cues.length).toBe(view.counts.cues);
    const attackOf = new Map(view.order.map((card) => [view.cards[card].attack, view.cards[card].regularAttack]));
    for (const cue of cues) {
      const regular = soundTriggerLines(cue);
      for (const l of eliteMoveSoundLines(cue)) {
        const parts = l.key.split(SOUND_KEY_JOIN);
        expect(l.trigger, l.key).toBe(view.trigger);
        expect(attackOf.has(parts[1]!), l.key).toBe(true);
        const from = [parts[0], attackOf.get(parts[1]!), ...parts.slice(2)].join(SOUND_KEY_JOIN);
        expect(regular.some((r) => r.trigger === l.trigger && r.key === from), `${cue} ${l.key}`).toBe(true);
        // the line stands beside the sound triggers, not in them
        expect(regular.some((r) => r.trigger === l.trigger && r.key === l.key), `${cue} ${l.key}`).toBe(false);
      }
    }
  }, READS_MADE_DATA_MS);

  it('misses no line of a regular\'s move that has an elite form, and gives a cue of no such move no line', () => {
    const view = views.eliteMoveSounds;
    const regulars = new Set(view.order.map((card) => view.cards[card].regularAttack));
    let expected = 0;
    for (const [cue, list] of Object.entries(soundTriggers.cues)) {
      const own = list.filter((l) => l.trigger === view.trigger && regulars.has(l.key.split(SOUND_KEY_JOIN)[1]!));
      expected += own.length;
      expect(eliteMoveSoundLines(cue).length, cue).toBe(own.length);
    }
    expect(expected).toBe(view.counts.lines);
    expect(expected).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('gives an elite card played at the body\'s death the cues of the regular\'s move that a death starts, and the plan\'s words of its sound', () => {
    const view = views.eliteMoveSounds;
    expect(view.onDeath.order.length).toBeGreaterThan(0);
    for (const card of view.onDeath.order) {
      const d = view.onDeath.cards[card]!;
      const c = view.cards[card];
      expect(c.lines, card).toBe(0);
      expect(planLine(prov.cardsFile, prov.onDeath[card]!.line).includes(d.words), card).toBe(true);
      expect(prov.onDeath[card]!.line, card).toBeGreaterThan(prov.cards[card]!.line);
      const ids = Object.keys(d.cues);
      expect(ids.length, card).toBeGreaterThan(0);
      for (const cue of ids) {
        expect(String((soundCues as Record<string, Record<string, string | number | null>>)[cue]!['name']).startsWith(`${c.regularAttack} `), cue).toBe(true);
        const own = soundTriggerLines(cue).filter((l) => l.trigger === d.trigger);
        expect(own.length, cue).toBeGreaterThan(0);
        expect(eliteMoveDeathLines(cue), cue).toEqual(own);
      }
    }
    // a cue of no such move has none
    const none = Object.keys(soundTriggers.cues).find((cue) => !view.onDeath.order.some((card) => cue in view.onDeath.cards[card]!.cues))!;
    expect(eliteMoveDeathLines(none)).toEqual([]);
  }, READS_MADE_DATA_MS);

  it('marks the cards that add a sound of their own, as many as the plan\'s line counts', () => {
    const view = views.eliteMoveSounds;
    const own = view.order.filter((card) => view.cards[card].ownSound);
    for (const card of view.order) {
      const named = Object.values(soundTriggers.cues).flat().some((l) => l.trigger === view.trigger && l.key.split(SOUND_KEY_JOIN)[1] === view.cards[card].attack);
      expect(view.cards[card].ownSound, card).toBe(named);
    }
    expect(own.length).toBe(view.counts.ownSounds);
    const line = planLine(prov.file, prov.line);
    expect(new RegExp(`\\b${view.counts.ownSounds} add a short sound of their own`).test(line)).toBe(true);
    expect(new RegExp(`\\b${view.counts.cards + view.counts.giantCards - view.counts.ownSounds} of the ${view.counts.cards + view.counts.giantCards} `).test(line)).toBe(true);
  }, READS_MADE_DATA_MS);
});
