// The pairing of src/sound/pairing.ts is the data's view (src/data/sound-triggers.json, DV15) with the cues that
// are ahead of it laid over: src/sound/pairing-ahead.json. That file is made, never mended by hand: this test
// makes the pairing again from the cues of src/data/sound.json, the plan's map (game-plan/sound/coverage.tsv)
// and the ids of the catalogue, and holds the file to what the view does not hold yet. A cue the view has taken
// since the file was made may still stand in the file, with the lines the maker and the view both give: the day
// the data's view moves is not a red day for the sound.
// To write the file: SOUND_PAIRING_WRITE=1 npx vitest run tests/sound/pairing.test.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, attackCards, bossAttackCards, kitCards, levels, soundCues, soundTriggers } from '../../src/data/index';
import { WEAPON_BEATS } from '../../src/sim/index';
import { ANY, KEY_JOIN, TRIGGERS } from '../../src/sound/triggers';
import { AHEAD_FILE, ROOT, aheadOf, bossAttacks, makePairing, textOf } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const made = makePairing();
const ahead = aheadOf(made, soundTriggers.cues);
const file = join(ROOT, AHEAD_FILE);

describe('the pairing of every sound cue with what fires it', () => {
  it('every cue ahead of the data\'s view is in the file, and the file holds no line the maker does not make', () => {
    if (process.env['SOUND_PAIRING_WRITE']) writeFileSync(file, textOf(ahead));
    const held = JSON.parse(readFileSync(file, 'utf8')) as Record<string, { trigger: string; key: string }[]>;
    for (const [cue, pairs] of Object.entries(ahead)) expect(held[cue], cue).toEqual(pairs);
    for (const [cue, pairs] of Object.entries(held)) expect(pairs, cue).toEqual(made.pairing[cue]);
    // The file is in the maker's order, and its text is the maker's text of its own lines.
    expect(readFileSync(file, 'utf8')).toBe(textOf(Object.fromEntries(Object.keys(made.pairing).filter((cue) => cue in held).map((cue) => [cue, made.pairing[cue]!]))));
  });

  it('is the data\'s view with the cues ahead laid over, line for line', async () => {
    // Loaded here, after the file is written: src/sound/pairing.ts reads it.
    const { CUES_AHEAD, CUES_CAUGHT_UP, CUE_IDS, pairing } = await import('../../src/sound/pairing');
    expect(CUE_IDS).toEqual(Object.keys(soundTriggers.cues));
    expect(CUES_AHEAD).toEqual(Object.keys(ahead));
    for (const cue of CUES_CAUGHT_UP) expect(CUES_AHEAD).not.toContain(cue);
    for (const cue of CUE_IDS) {
      const lines = pairing[cue]!.map((pair) => ({ trigger: pair.trigger, key: pair.key }));
      expect(lines, cue).toEqual(made.pairing[cue]);
      if (!CUES_AHEAD.includes(cue)) expect(lines, cue).toEqual(soundTriggers.cues[cue as keyof typeof soundTriggers.cues].map((line) => ({ trigger: line.trigger, key: line.key })));
    }
    const names = new Set(soundTriggers.triggers.map((trigger) => trigger.name as string));
    const mine = Object.keys(TRIGGERS);
    console.log(`SOUND pairing: ${CUE_IDS.length} cues by the data's view; ${CUES_AHEAD.length} ahead of it`
      + `${CUES_CAUGHT_UP.length > 0 ? ` (${CUES_CAUGHT_UP.length} more of the file the view holds by now)` : ''}; `
      + `triggers of the sound the view does not name: ${mine.filter((name) => !names.has(name)).join(', ') || 'none'}; `
      + `triggers of the view the sound does not name: ${[...names].filter((name) => !mine.includes(name)).join(', ') || 'none'}`);
  });

  it('joins a key and says "any" as the data\'s view does', () => {
    expect(ANY).toBe(SOUND_KEY_ANY);
    expect(KEY_JOIN).toBe(SOUND_KEY_JOIN);
  });

  it('pairs every cue of the data, and no cue the data does not hold', () => {
    expect(Object.keys(made.pairing)).toEqual(Object.keys(soundCues));
    for (const pairs of Object.values(made.pairing)) expect(pairs.length).toBeGreaterThan(0);
  });

  it('names only triggers of the list', () => {
    for (const pairs of Object.values(made.pairing)) for (const p of pairs) expect(Object.keys(TRIGGERS)).toContain(p.trigger);
  });

  it('finds an id of the catalogue for every member the plan\'s map names', () => {
    expect(made.unresolved).toEqual([]);
  });

  it('names in every line of an attack\'s beat an attack the data holds', () => {
    // The names a beat may carry: a card's heading up to its first comma, without a lord's code ("V1. Gate Sweep,
    // Castellan Vane" sends `Gate Sweep`: src/sim/boss/lords/cards.ts), a kit card's name, a boss's own attack and
    // a boss's signature (the words before the colon of its cell).
    const names = new Set<string>([
      ...attackCards.cards.map((card) => card.card.split(',')[0]!.replace(/^[A-Z]+\d+\. /, '').trim()),
      ...Object.values(kitCards).map((card) => card.name),
      ...bossAttackCards().flatMap((boss) => boss.attacks.map((attack) => attack.name ?? '')),
      ...levels.flatMap((land) => land.bosses.map((boss) => boss['Signature']?.raw.split(':')[0]!.trim() ?? '')),
    ]);
    const lines = Object.entries(made.pairing).flatMap(([cue, pairs]) => pairs.filter((p) => p.trigger === 'attackBeat').map((p) => ({ cue, attack: p.key.split(KEY_JOIN)[1]! })));
    const strange = lines.filter((line) => line.attack !== ANY && !names.has(line.attack));
    console.log(`SOUND attack names: ${lines.length} lines of attackBeat in ${new Set(lines.map((line) => line.cue)).size} cues; `
      + `${strange.length} name no attack of the data${strange.length > 0 ? `: ${strange.map((line) => `${line.cue} "${line.attack}"`).join(', ')}` : ''}`);
    expect(lines.length).toBeGreaterThan(0);
    expect(strange).toEqual([]);
  });

  it('names in every line of a weapon\'s beat a beat of the contract', () => {
    // The contract's list is closed (src/sim/contract/events.ts, WEAPON_BEATS): a beat no weapon can send is a cue
    // that never sounds.
    const lines = Object.entries(made.pairing).flatMap(([cue, pairs]) => pairs.filter((p) => p.trigger === 'weaponFired').map((p) => ({ cue, beat: p.key.split(KEY_JOIN)[1]! })));
    const strange = lines.filter((line) => !(WEAPON_BEATS as readonly string[]).includes(line.beat));
    const used = new Set(lines.map((line) => line.beat));
    console.log(`SOUND weapons' beats: ${lines.length} lines of weaponFired in ${new Set(lines.map((line) => line.cue)).size} cues name ${used.size} of the contract's `
      + `${WEAPON_BEATS.length} beats; ${strange.length} name none; beats of the contract no cue sounds at: ${WEAPON_BEATS.filter((beat) => !used.has(beat)).join(', ') || 'none'}`);
    expect(lines.length).toBeGreaterThan(0);
    expect(strange).toEqual([]);
  });

  it('names for a boss only an attack that boss owns', () => {
    // A giant's move is its own card ("Giant Hook"), not its regular's ("Hook"), and a kit card is its own role's:
    // the name alone being a name of the data (the proof above) does not say so.
    const own = bossAttacks();
    const lines = Object.entries(made.pairing).flatMap(([cue, pairs]) => pairs.filter((p) => p.trigger === 'attackBeat')
      .map((p) => ({ cue, body: p.key.split(KEY_JOIN)[0]!, attack: p.key.split(KEY_JOIN)[1]! }))).filter((line) => own[line.body] !== undefined);
    const strange = lines.filter((line) => line.attack !== ANY && !own[line.body]!.includes(line.attack));
    console.log(`SOUND bosses' attacks: ${Object.keys(own).length} bosses; ${lines.length} lines of attackBeat name one of them, `
      + `${strange.length} with an attack that boss does not own; ${made.notOwned.length} such lines not made, in the rows of several bodies or attacks `
      + `${[...new Set(made.notOwned.map((line) => line.cue))].join(', ')}`);
    expect(lines.length).toBeGreaterThan(0);
    expect(strange.map((line) => `${line.cue} ${line.body} ${line.attack}`)).toEqual([]);
    for (const line of made.notOwned) expect(made.pairing[line.cue]!.length, line.cue).toBeGreaterThan(0);
  });
});
