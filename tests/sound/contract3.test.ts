// The sound on the events CONTRACT 3 added (src/sim/contract/events.ts): what src/sound/signals.ts tells from
// them that is more than the event's own name: a gem's size, a shot that missed, a hit no weapon dealt, a line
// of the mount's mutations by its stage, the ring's wall by its land, a lord's phase by its number. The cue ids
// are rows of the plan's sound list (game-plan/SOUND.md section 6); no number of the game is typed here.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { dataTable, musicList, settingNumbers } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { SimEvent } from '../../src/sim/index';
import { mutationId } from '../../src/sim/weapons/frame';
import { ANY, CUE_IDS, KEY_JOIN, OWN_TRACKS, SoundCounter, TRACKS_SUPPLIED, cueCounts, cuesFitting, cuesOf, isLoop, landOf, newMemory, oneTrack, pairing, signalsOf } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import { madeFor } from './events';
import { ROOT } from './gen/pairing-gen';
import { STAGES_FILE, makeStages, stagesText } from './gen/stages-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const start = firstRideStart();
const TICK = 0;
const AT = { x: 0, y: 0 };
const ONE = 1;

/** The cues a run of these events fires, by the count the riders call. */
const fired = (...events: SimEvent[]): string[] => Object.keys(cueCounts(events, start)).sort();
/** The cues of the run's beginning alone: every count holds them. */
const BEGINS = fired();
const besides = (...events: SimEvent[]): string[] => fired(...events).filter((cue) => !BEGINS.includes(cue));
const triggersOf = (signals: Signal[]): string[] => signals.map((signal) => signal.trigger);

describe('the sound on the events CONTRACT 3 added', () => {
  it('a gem sounds by its size: the large one as P002 alone, a smaller one as P001 alone', () => {
    const gem = (size?: number): SimEvent => ({ type: 'pickupCollected', kind: 'gem', amount: ONE, pos: AT, tick: TICK, ...(size === undefined ? {} : { size }) });
    const breaks = settingNumbers('gem_tier_breaks').length;
    expect(besides(gem(breaks))).toEqual(['P002']);
    for (let tier = 0; tier < breaks; tier++) expect(besides(gem(tier))).toEqual(['P001']);
    expect(besides(gem())).toEqual(['P001']);
  });

  it('a shot of a body that shoots sounds its end when it missed (E066), not when it hit, and not for another body or for no owner', () => {
    const ended = (hit: boolean, body?: string): SimEvent => ({ type: 'hazardEnded', attack: 'any', hit, tick: TICK, ...(body === undefined ? {} : { id: ONE, body }) });
    const shooters = pairing['E066']!.map((pair) => pair.key);
    // game-plan/SOUND.md l.1885: the bodies that shoot, each a body of the catalogue.
    expect(shooters.length).toBeGreaterThan(ONE);
    for (const body of shooters) {
      expect(besides(ended(false, body)), body).toEqual(['E066']);
      expect(besides(ended(true, body)), body).toEqual([]);
    }
    expect(besides(ended(false, 'a body that does not shoot'))).toEqual([]);
    expect(besides(ended(false))).toEqual([]);
    const memory = newMemory(start);
    expect(triggersOf(signalsOf(ended(true, 'any'), memory))).toEqual(['hazardEnded.owner']);
    expect(triggersOf(signalsOf(ended(false, 'any'), memory))).toEqual(['hazardEnded', 'hazardEnded.owner']);
    expect(triggersOf(signalsOf(ended(false), memory))).toEqual([]);
  });

  it('a hit an enemy dealt credits no weapon of the rider, and carries none', () => {
    const weapon = start.loadout.starter;
    const hit = (more: object): SimEvent => ({ type: 'enemyHit', id: ONE, weapon, amount: ONE, crit: false, pos: AT, tick: TICK, ...more });
    const spawn: SimEvent = { type: 'enemySpawned', id: ONE, body: 'any', form: 'regular', pos: AT, tick: TICK };
    const memory = newMemory(start);
    signalsOf(spawn, memory);
    expect(triggersOf(signalsOf(hit({}), memory))).toContain('enemyHit.weapon');
    expect(triggersOf(signalsOf(hit({ source: 'enemy' }), memory))).not.toContain('enemyHit.weapon');
    const other = newMemory(start);
    signalsOf(spawn, other);
    const stranger = hit({ weapon: 'a weapon the rider does not carry', source: 'enemy' });
    expect(triggersOf(signalsOf(stranger, other))).not.toContain('weaponCarried');
    expect(other.carried).toEqual(newMemory(start).carried);
  });

  it('a line of the mount\'s mutations sounds by the stage it has reached, each stage its own cue', () => {
    const table = dataTable('mutations');
    const seen = new Set<string>();
    for (const line of table.order) {
      const fire: SimEvent = { type: 'weaponFired', slot: -ONE, weapon: mutationId(line), form: 'base', beat: 'fire', pos: AT, tick: TICK };
      // Before any stage the line has no sound of a stage.
      expect(besides(fire), line).toEqual([]);
      for (const stage of table.rows[line]!.stages ?? []) {
        const cues = cuesOf({ trigger: 'weaponFired', key: `${stage.id}|fire` });
        // The Holy line's first stage heals on a kill and fires nothing of its own.
        if (cues.length === 0) continue;
        expect(cues.length, stage.id).toBe(ONE);
        const gained: SimEvent = { type: 'mutationStage', element: line, stage: stage.stage, tick: TICK };
        const heard = besides(gained, fire).filter((cue) => !besides(gained).includes(cue));
        expect(heard, stage.id).toEqual(cues);
        seen.add(cues[0]!);
      }
    }
    // X007 to X024 but X022 (game-plan/SOUND.md l.365 to l.382): one cue for each stage that fires.
    expect(seen.size).toBe(table.order.flatMap((line) => table.rows[line]!.stages ?? []).length - ONE);
  });

  it('the file of the stages\' ids is the maker\'s, made from the data\'s table of the mutations', () => {
    const file = join(ROOT, STAGES_FILE);
    const text = stagesText(makeStages());
    if (process.env['SOUND_STAGES_WRITE']) writeFileSync(file, text);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('the ring\'s wall sounds by the land of the run, and a body the rider rides into by what it is', () => {
    const bump = (into: 'small' | 'heavy' | 'ringWall' | 'boss'): SimEvent => ({ type: 'riderBumped', into, tick: TICK });
    const wall = cuesOf({ trigger: 'riderBumped.land', key: landOf(start.level) });
    expect(wall.length).toBeGreaterThan(0);
    expect(besides(bump('ringWall'))).toEqual([...wall].sort());
    expect(besides(bump('small'))).toEqual(['M008']);
    expect(besides(bump('heavy'))).toEqual(['M009']);
    expect(besides(bump('boss'))).toEqual(['B004']);
    for (const cue of wall) expect(besides(bump('boss'), bump('small'), bump('heavy'))).not.toContain(cue);
  });

  it('a lord\'s gate sounds by the phase it opens: the first gate\'s cue at phase II, the second\'s at phase III', () => {
    const made = (phase: string): string[] => {
      const lines = madeFor('lordPhase', `Castellan Vane|${phase}`, start)!;
      return Object.keys(cueCounts(lines.events, lines.start)).filter((cue) => !BEGINS.includes(cue)).sort();
    };
    const [first, second] = [cuesOf({ trigger: 'lordPhase', key: 'Castellan Vane|2' }), cuesOf({ trigger: 'lordPhase', key: 'Castellan Vane|3' })];
    expect(first).toContain('D011');
    expect(second).toContain('D012');
    expect(first).not.toContain('D012');
    expect(second).not.toContain('D011');
    expect(made('2')).toEqual([...first].sort());
    expect(made('3')).toEqual([...second].sort());
  });

  it('a veteran elite, a dread warning and a lord\'s entrance each add their own cue to the plain one', () => {
    const arrived = (veteran?: boolean): SimEvent => ({ type: 'eliteArrived', id: ONE, body: 'any', slot: ONE, tick: TICK, ...(veteran ? { veteran } : {}) });
    expect(besides(arrived(true)).filter((cue) => !besides(arrived()).includes(cue))).toEqual(['L081']);
    const warning = (more: object): SimEvent => ({ type: 'bossWarning', fight: ONE, card: 'Castellan Vane', tick: TICK, ...more });
    expect(besides(warning({ dread: true })).filter((cue) => !besides(warning({})).includes(cue))).toEqual(['B006']);
    const entrance = cuesOf({ trigger: 'bossWarning.lord', key: 'Castellan Vane' });
    expect(entrance.length).toBe(ONE);
    expect(besides(warning({ role: 'lord' })).filter((cue) => !besides(warning({})).includes(cue))).toEqual(entrance);
    expect(besides(warning({ role: 'giant' }))).toEqual(besides(warning({})));
  });

  /** A whole fight of a lord, as the contract sends it: the warning, the ring, the victory, the ring's end. */
  const lordFight = (card: string): SimEvent[] => [
    { type: 'bossWarning', fight: ONE, card, role: 'lord', tick: TICK },
    { type: 'ringLocked', fight: ONE, role: 'lord', tick: TICK },
    { type: 'lordKilled', fight: ONE, card, land: ONE, mount: null, opensLand: null, tick: TICK },
    { type: 'bossKilled', fight: ONE, card, last: true, tick: TICK },
    { type: 'ringFell', fight: ONE, tick: TICK },
  ];
  const bossFight = (card: string): SimEvent[] => [
    { type: 'bossWarning', fight: ONE, card, tick: TICK },
    { type: 'ringLocked', fight: ONE, tick: TICK },
    { type: 'bossKilled', fight: ONE, card, last: false, tick: TICK },
    { type: 'ringFell', fight: ONE, tick: TICK },
  ];

  it('a lord\'s ring plays the lords\' music and not the bosses\' too; a boss\'s ring the bosses\' alone; each ends with its fight', () => {
    const lord = Object.keys(cueCounts(lordFight('Castellan Vane'), start));
    expect(lord).toContain('S020');
    for (const cue of ['S018', 'S019', 'S021', 'B005']) expect(lord, cue).not.toContain(cue);
    expect(lord).toContain('S022');
    const boss = Object.keys(cueCounts(bossFight('any'), start));
    for (const cue of ['S018', 'S019', 'B005']) expect(boss, cue).toContain(cue);
    for (const cue of ['S020', 'S021', 'S022']) expect(boss, cue).not.toContain(cue);
    for (const fight of [lordFight('Castellan Vane'), bossFight('any')]) {
      const counter = new SoundCounter(start);
      counter.begin();
      const music = counter.loops().filter((cue) => cue.startsWith('S'));
      expect(music.length).toBe(ONE);
      const [warning, ring, ...rest] = fight;
      counter.event(warning!);
      counter.event(ring!);
      // The land's music gives way to the fight's: one music sounds, the fight's.
      const during = counter.loops().filter((cue) => cue.startsWith('S'));
      expect(during.length, during.join(' ')).toBe(ONE);
      expect(music).not.toContain(during[0]);
      for (const event of rest) counter.event(event);
      expect(counter.loops().filter((cue) => cue.startsWith('S') && isLoop(cue) && !music.includes(cue))).toEqual([]);
    }
  });

  it('HIS RULING: the Dawn Archon\'s ring plays the lord track where his own has no file, his own alone where it has one, never both', () => {
    // The manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT; game-plan/SOUND.md l.1669, l.1690, l.1691.
    expect(OWN_TRACKS).toEqual({ S021: 'S020' });
    expect([...TRACKS_SUPPLIED]).toEqual([]);
    const archon = lordFight('The Dawn Archon');
    const without = cueCounts(archon, start);
    expect(without['S020']).toBe(ONE);
    expect(without['S021']).toBeUndefined();
    const withFile = cueCounts(archon, start, new Set(['S021']));
    expect(withFile['S021']).toBe(ONE);
    expect(withFile['S020']).toBeUndefined();
    // Another lord's ring is the lord track's, file or no file.
    for (const supplied of [undefined, new Set(['S021'])]) {
      const other = cueCounts(lordFight('Castellan Vane'), start, supplied);
      expect(other['S020']).toBe(ONE);
      expect(other['S021']).toBeUndefined();
    }
    // Whichever of the two sounds ends at his last hit.
    for (const supplied of [new Set<string>(), new Set(['S021'])]) {
      const counter = new SoundCounter(start, supplied);
      counter.begin();
      const [warning, ring, killed] = archon;
      counter.event(warning!);
      counter.event(ring!);
      const track = supplied.has('S021') ? 'S021' : 'S020';
      expect(counter.loops()).toContain(track);
      expect(counter.loops()).not.toContain(track === 'S021' ? 'S020' : 'S021');
      counter.event(killed!);
      expect(counter.loops()).not.toContain(track);
    }
    // The rule itself, on bare lists.
    expect(oneTrack(['S018', 'S020', 'S021'])).toEqual(['S018', 'S020']);
    expect(oneTrack(['S018', 'S020', 'S021'], new Set(['S021']))).toEqual(['S018', 'S021']);
    expect(oneTrack(['S021'])).toEqual(['S020']);
    expect(oneTrack(['S021'], new Set(['S021']))).toEqual(['S021']);
    expect(oneTrack(['S018', 'S020'])).toEqual(['S018', 'S020']);
  });

  it('THE ORDER: of two tracks paired with one trigger, one at a named key and one at `*`, the named one alone fires at that key', () => {
    // The lead's mail of Dec 3, 2026, 5:17 AM MT, on the manager's mail BUILD-24 (5:10 AM MT), point 3.
    // The two lines as they stand (src/sound/pairing-ahead.json, S020 and S021; the data's view once it holds them).
    expect(pairing['S020']).toEqual([{ trigger: 'ringLocked.lord', key: ANY }]);
    expect(pairing['S021']).toEqual([{ trigger: 'ringLocked.lord', key: 'The Dawn Archon' }]);
    const lock = (card: string): Signal => ({ trigger: 'ringLocked.lord', key: card });
    // The control: as paired, his lock fits both. With the rule out, cuesOf is cuesFitting and the lines after fail.
    expect(cuesFitting(lock('The Dawn Archon'))).toEqual(['S020', 'S021']);
    // The rule: his own alone at his ring, the lords' track at every other lord's.
    expect(cuesOf(lock('The Dawn Archon'))).toEqual(['S021']);
    expect(cuesOf(lock('Castellan Vane'))).toEqual(['S020']);
    expect(cuesFitting(lock('Castellan Vane'))).toEqual(['S020']);
    expect(OWN_TRACKS).toEqual({ S021: 'S020' });

    // Every other two cues that meet at one trigger this way, one at `*` and one at a named key: none is of two
    // tracks of the music list, and each still fires with the other (the PICK of src/sound/pairing.ts).
    const tracks = Object.keys(musicList).filter((cue) => musicList[cue as keyof typeof musicList]['kind'] === 'track');
    const any: Record<string, string[]> = {};
    const named: Record<string, { cue: string; key: string }[]> = {};
    for (const cue of CUE_IDS) {
      for (const pair of pairing[cue]!) {
        if (pair.key === ANY) (any[pair.trigger] ??= []).push(cue);
        else if (!pair.key.split(KEY_JOIN).includes(ANY)) (named[pair.trigger] ??= []).push({ cue, key: pair.key });
      }
    }
    const told: string[] = [];
    let pairs = 0;
    let ofTracks = 0;
    for (const trigger of Object.keys(any)) {
      const others = named[trigger] ?? [];
      if (others.length === 0) continue;
      const cues = new Set(others.map((other) => other.cue));
      for (const star of any[trigger]!) {
        for (const cue of cues) {
          if (cue === star) continue;
          pairs += ONE;
          if (!tracks.includes(star) || !tracks.includes(cue)) continue;
          ofTracks += ONE;
          expect([star, cue]).toEqual(['S020', 'S021']);
        }
      }
      if (trigger === 'ringLocked.lord') continue;
      told.push(`${trigger}: ${any[trigger]!.join(', ')} with ${cues.size} named`);
      // Both still fire: the first named key of the trigger fires its own cue and every cue at `*`.
      const first = others[0]!;
      const heard = cuesOf({ trigger: trigger as Signal['trigger'], key: first.key });
      expect(heard, trigger).toContain(first.cue);
      for (const star of any[trigger]!) expect(heard, trigger).toContain(star);
    }
    expect(ofTracks).toBe(ONE);
    console.log(`SOUND pairs of cues that meet at one trigger, one at \`*\` and one at a named key: ${pairs}, of two tracks ${ofTracks} (S020, S021); the other ${pairs - ofTracks} at ${told.length} triggers, all sounding together: ${told.join('; ')}`);
  });
});
