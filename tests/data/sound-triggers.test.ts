// What fires each sound cue, as code reads it. Every expected value is read from the made data or its
// provenance; none is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, catalogue, cueNumber, cueNumberHas, soundCues, soundCueIsLoose, soundEnds, soundTrigger, soundTriggerLines, soundTriggers } from '../../src/data/index';
import type { CueNumberCue } from '../../src/data/index';
import provenance from '../../src/data/provenance/sound-triggers.json';
import views from '../../src/data/views.json';

const prov = provenance as unknown as { where: string; map: string; triggers: Record<string, { file: string; line: number }>; cues: Record<string, { file: string; line: number; field: string; how: string; whereLines?: number[]; mapLines?: number[] }> };

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the sound triggers', () => {
  it('gives every cue of the sound list at least one line of a listed trigger, with its plan file and line', () => {
    const ids = Object.keys(soundCues);
    expect(ids.length).toBeGreaterThan(0);
    expect(Object.keys(soundTriggers.cues).sort()).toEqual([...ids].sort());
    expect(soundTriggers.counts.cues).toBe(ids.length);
    let lines = 0;
    for (const id of ids) {
      const of = soundTriggerLines(id);
      expect(of.length, id).toBeGreaterThan(0);
      lines += of.length;
      for (const l of of) expect(soundTrigger(l.trigger).name, id).toBe(l.trigger);
      expect(prov.cues[id]!.line, id).toBeGreaterThan(0);
      expect(prov.cues[id]!.how.length, id).toBeGreaterThan(0);
    }
    expect(soundTriggers.counts.lines).toBe(lines);
    for (const t of soundTriggers.triggers) expect(prov.triggers[t.name]!.file).toBe(prov.where);
  }, READS_MADE_DATA_MS);

  it('lists no trigger that waits: each is named by a line that starts a cue or by an end of a loop, and each says who tells it (O1324)', () => {
    // The lead's ruling of Dec 4, 2026, 11:03 PM MT (said by the mapper, row O1324): the word of the contract
    // not yet written leaves the data. A trigger no line names is told by no one: it is a row that waits.
    const named = new Set<string>();
    for (const lines of Object.values(soundTriggers.cues)) for (const l of lines) named.add(l.trigger);
    for (const lines of Object.values(soundEnds.ends)) for (const l of lines) named.add(l.trigger);
    expect(soundTriggers.triggers.map((t) => t.name as string).filter((name) => !named.has(name))).toEqual([]);
    // who tells a trigger is who tells some line of a cue: the counts by source are of the lines, part by part
    const tellers = new Set(Object.keys(soundTriggers.counts.bySource).flatMap((s) => s.split('+')));
    for (const t of soundTriggers.triggers) expect(tellers.has(t.source), `${t.name}: ${t.source}`).toBe(true);
  }, READS_MADE_DATA_MS);

  it('throws on a cue or a trigger the data does not hold, and says which cues are keyed by their own words', () => {
    expect(() => soundTriggerLines('no such cue of the plan')).toThrow(/hold no cue/);
    expect(() => soundTrigger('no such trigger')).toThrow(/hold no trigger/);
    expect(soundTriggers.loose.length).toBe(soundTriggers.counts.loose);
    for (const id of soundTriggers.loose) expect(soundCueIsLoose(id)).toBe(true);
    expect(soundCueIsLoose('no such cue of the plan')).toBe(false);
    expect(SOUND_KEY_ANY).toBe(soundTriggers.any);
    expect(SOUND_KEY_JOIN).toBe(soundTriggers.join);
    expect(SOUND_KEY_ANY).not.toBe(SOUND_KEY_JOIN);
  }, READS_MADE_DATA_MS);
  it('keys the tell of a signature by the signature, and the last beat of a tell by the cue (O818)', () => {
    // "tell of the signature <name>, after W2": the attack is the signature; the kit card says when.
    const cue = soundCues as unknown as Record<string, { group: string; plays_when: string }>;
    const opens = /^(?:the )?tell of (?:the )?signature ([^,(:]+)/i;
    const signatures = new Set(Object.values((views as unknown as { bossSignatures: { bosses: Record<string, { name: string }> } }).bossSignatures.bosses).map((b) => b.name));
    const signed = Object.keys(cue).filter((id) => cue[id]!.group === 'B' && opens.test(cue[id]!.plays_when) && signatures.has(opens.exec(cue[id]!.plays_when)![1]!.trim()) && !/\blast beat of\b/.test(cue[id]!.plays_when));
    expect(signed.length).toBeGreaterThan(0);
    let withKit = 0;
    for (const id of signed) {
      const name = opens.exec(cue[id]!.plays_when)![1]!.trim();
      const lines = soundTriggerLines(id);
      expect(lines.map((l) => l.trigger), id).toEqual(['attackBeat']);
      expect(lines[0]!.key.split(SOUND_KEY_JOIN).slice(1), id).toEqual([name, 'tell']);
      const head = cue[id]!.plays_when.split(':')[0]!;
      if (/\b(?:B|M|Bo|S|W|R|G)\d\b/.test(head.slice(head.indexOf(name) + name.length))) withKit++;
    }
    expect(withKit).toBeGreaterThan(0);
    // "tell of R1: ..., last beat of the linked R1 tell": no attack's beat carries it; the cue keys it.
    const last = Object.keys(cue).filter((id) => cue[id]!.group === 'B' && /^(?:the )?tell of /i.test(cue[id]!.plays_when) && /\blast beat of (?:the )?[^:]*\btell\b/i.test(cue[id]!.plays_when));
    expect(last.length).toBeGreaterThan(0);
    for (const id of last) {
      const lines = soundTriggerLines(id);
      expect(lines.map((l) => l.trigger), id).toEqual(['bossBeat']);
      expect(lines[0]!.key.split(SOUND_KEY_JOIN)[1], id).toBe(id);
    }
  }, READS_MADE_DATA_MS);

  it('fires a named elite\'s own moment at the same beat of each body the map lays as a member of the cue', () => {
    // L078 (the copy's step): the Huntsman first, then the three regulars of his land that carry Fae Glamour, by the
    // rows of the plan's map; the names are read here from the made lines and the rosters, none is typed.
    const many = Object.keys(soundCues).filter((id) => soundTriggerLines(id).length > 1 && soundTriggerLines(id).every((l) => l.trigger === 'enemyBeat') && prov.cues[id]!.how.startsWith('a named elite\'s own moment'));
    expect(many.length).toBeGreaterThan(0);
    for (const id of many) {
      const lines = soundTriggerLines(id);
      const keys = lines.map((l) => l.key.split(SOUND_KEY_JOIN));
      expect(new Set(keys.map((k) => k[1])).size, id).toBe(1);
      expect(new Set(keys.map((k) => k[0])).size, id).toBe(lines.length);
      const land = /^enemy_(la\d)_/.exec(keys[0]![0]!)![1]!;
      for (const k of keys) expect(k[0]!.startsWith(`enemy_${land}_`), `${id} ${k[0]}`).toBe(true);
      expect(prov.cues[id]!.whereLines!.length, id).toBe(1);
      expect(prov.cues[id]!.mapLines!.length, id).toBe(lines.length - 1);
    }
  }, READS_MADE_DATA_MS);

  it('fires a cue of a fall whose links may be cut while the caster lives at the fall and, after it, at the beat of the same bodies', () => {
    // A cue with a line of a fall and a line of a beat of a body (E087, mapper's row O738): the beats stand after
    // the falls, each of a body that also falls, all of one beat, from one row of the where file and rows of the map.
    const both = Object.keys(soundCues).filter((id) => soundTriggerLines(id).some((l) => l.trigger === 'enemyKilled.body') && soundTriggerLines(id).some((l) => l.trigger === 'enemyBeat'));
    expect(both.length).toBeGreaterThan(0);
    for (const id of both) {
      const lines = soundTriggerLines(id);
      const falls = lines.filter((l) => l.trigger === 'enemyKilled.body');
      const beats = lines.filter((l) => l.trigger === 'enemyBeat');
      expect(lines, id).toEqual([...falls, ...beats]);
      const bodies = falls.map((l) => l.key);
      const said = new Set(beats.map((l) => l.key.split(SOUND_KEY_JOIN)[1]));
      expect(said.size, id).toBe(1);
      for (const l of beats) expect(bodies, id).toContain(l.key.split(SOUND_KEY_JOIN)[0]);
      expect(beats.length, id).toBeLessThan(falls.length);
      expect(prov.cues[id]!.whereLines!.length, id).toBe(1);
      expect(prov.cues[id]!.mapLines!.length, id).toBe(falls.length);
    }
  }, READS_MADE_DATA_MS);

  it('starts the cue of a body that splits at the beat of its split and at no fall, and the elite card played at a death carries those lines (O1548)', () => {
    // Mapper's row O1548, the sound owner's lines of Dec 5, 2026, 11:17 AM MT: a body that dies and does not
    // split tells no beat. The cues are the ones an atBeat row of the where file names; no id, body or beat is typed here.
    const whereLines = readFileSync(join(process.cwd(), prov.where), 'utf8').split('\n');
    const rows = whereLines.map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => r.cells[0] === 'atBeat');
    expect(rows.length).toBeGreaterThan(0);
    const fall = soundTrigger('enemyKilled.body').name;
    const atBeat = new Set<string>();
    for (const row of rows) {
      const [, id, name, trigger, beat] = row.cells as [string, string, string, string, string];
      atBeat.add(id);
      expect(String((soundCues as Record<string, Record<string, string | number | null>>)[id]!['name']), id).toBe(name);
      const lines = soundTriggerLines(id);
      expect(lines.length, id).toBeGreaterThan(0);
      expect(lines.length, id).toBe(prov.cues[id]!.mapLines!.length);
      expect(prov.cues[id]!.whereLines, id).toEqual([row.line]);
      for (const l of lines) {
        expect(l.trigger, id).toBe(trigger);
        expect(l.trigger, id).not.toBe(fall);
        const parts = l.key.split(SOUND_KEY_JOIN);
        expect(parts.length, id).toBe(2);
        expect(parts[1], id).toBe(beat);
        expect(parts[0]!.length, id).toBeGreaterThan(0);
      }
      expect(new Set(lines.map((l) => l.key)).size, id).toBe(lines.length);
    }
    // the elite card played at a death: its cues are among these, with these lines and their trigger
    const view = views.eliteMoveSounds;
    let carried = 0;
    for (const card of view.onDeath.order) {
      const d = view.onDeath.cards[card as keyof typeof view.onDeath.cards]!;
      for (const [cue, lines] of Object.entries(d.cues)) {
        expect(atBeat.has(cue), `${card}: ${cue}`).toBe(true);
        expect(lines, cue).toEqual(soundTriggerLines(cue));
        for (const l of lines) expect(l.trigger, cue).toBe(d.trigger);
        carried++;
      }
    }
    expect(carried).toBe(atBeat.size);
  }, READS_MADE_DATA_MS);

  it('starts a boss cue that a signatureBeat row names at that beat of the signature of its own card, in one line', () => {
    // The sound owner's line of Dec 5, 2026, 1:09 PM MT (the ice chunks' landing, "not the landing of the stomp
    // itself"): the cues are the ones a signatureBeat row of the where file names; no id, body, attack or beat is typed here.
    const whereLines = readFileSync(join(process.cwd(), prov.where), 'utf8').split('\n');
    const rows = whereLines.map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => r.cells[0] === 'signatureBeat');
    expect(rows.length).toBeGreaterThan(0);
    const signatures = views.bossSignatures.bosses as unknown as Record<string, { name: string; shown: string }>;
    for (const row of rows) {
      const [, id, name, trigger, beat] = row.cells as [string, string, string, string, string];
      expect(String((soundCues as Record<string, Record<string, string | number | null>>)[id]!['name']), id).toBe(name);
      const lines = soundTriggerLines(id);
      expect(lines.length, id).toBe(1);
      expect(lines[0]!.trigger, id).toBe(trigger);
      const parts = lines[0]!.key.split(SOUND_KEY_JOIN);
      expect(parts.length, id).toBe(3);
      const signature = signatures[parts[0]!];
      expect(signature, `${id}: ${parts[0]}`).toBeDefined();
      expect(parts[1], id).toBe(signature!.name);
      expect(parts[2], id).toBe(beat);
      expect(name.startsWith(signature!.shown), id).toBe(true);
      expect(prov.cues[id]!.whereLines, id).toEqual([row.line]);
    }
  }, READS_MADE_DATA_MS);

  it('starts a boss loop that a fromEntry row names at the row\'s beat of each attack its words name and then, last, at the entry of its body', () => {
    // The sound owner's line of Dec 6, 2026, 4:36 PM MT, by the lead's word of 1:04 PM MT (the Mosquito Queen's wing
    // buzz: "the flight loop from entry on; the cut is the moment the loop stops, at the lock of the ... tell"): the
    // cues are the ones a fromEntry row of the where file names; no id, body, attack or beat is typed here. The
    // return at the row's beat is the sound owner's pick with the lead's yes: the plan names the cut and no return.
    const whereLines = readFileSync(join(process.cwd(), prov.where), 'utf8').split('\n');
    const rows = whereLines.map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => r.cells[0] === 'fromEntry');
    expect(rows.length).toBeGreaterThan(0);
    const cue = soundCues as unknown as Record<string, { name: string; plays_when: string }>;
    for (const row of rows) {
      const [, id, name, trigger, beat] = row.cells as [string, string, string, string, string];
      expect(cue[id]!.name, id).toBe(name);
      expect(cue[id]!.plays_when, id).toMatch(/\bfrom entry on\b/);
      expect(prov.cues[id]!.whereLines, id).toEqual([row.line]);
      const lines = soundTriggerLines(id);
      expect(lines.length, id).toBeGreaterThan(1);
      const last = lines[lines.length - 1]!;
      const entry = soundTrigger(last.trigger) as unknown as { event?: string; key: string };
      expect(entry.event, id).toBe('enemySpawned');
      expect(entry.key, id).toBe('body');
      const body = last.key;
      expect(body.includes(SOUND_KEY_JOIN), id).toBe(false);
      const attacks: string[] = [];
      for (const l of lines.slice(0, -1)) {
        expect(l.trigger, id).toBe(trigger);
        const parts = l.key.split(SOUND_KEY_JOIN);
        expect(parts.length, id).toBe(3);
        expect(parts[0], id).toBe(body);
        expect(parts[2], id).toBe(beat);
        expect(parts[1]!.length, id).toBeGreaterThan(0);
        attacks.push(parts[1]!);
      }
      expect(new Set(attacks).size, id).toBe(attacks.length);
      // no start of the loop stands on a beat that ends it: each attack's end is another beat than the row's
      const ends = (soundEnds.ends as unknown as Record<string, { trigger: string; key: string }[]>)[id]!;
      expect(ends, id).toBeDefined();
      const starts = new Set(lines.map((l) => `${l.trigger} ${l.key}`));
      for (const e of ends) expect(starts.has(`${e.trigger} ${e.key}`), `${id}: ${e.trigger} ${e.key}`).toBe(false);
      for (const a of attacks) {
        const cut = ends.filter((e) => e.trigger === trigger && e.key.split(SOUND_KEY_JOIN)[0] === body && e.key.split(SOUND_KEY_JOIN)[1] === a);
        expect(cut.length, `${id}: ${a}`).toBe(1);
        expect(cut[0]!.key.split(SOUND_KEY_JOIN)[2], `${id}: ${a}`).not.toBe(beat);
      }
    }
  }, READS_MADE_DATA_MS);

  it('keys a signature named first, before a bracket with a kit card, by the signature; and a strike only when a signature marks it by the cue (O868, O881)', () => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    const signatures = new Set(Object.values((views as unknown as { bossSignatures: { bosses: Record<string, { name: string }> } }).bossSignatures.bosses).map((b) => b.name));
    const boss = (id: string): boolean => cue[id]!.group === 'B' && /\(LA\d\): /.test(cue[id]!.name);
    // "start of the tell of <signature> (third shot of M2)": the attack is the signature; the kit card says where.
    const first = /^(?:start of )?(?:the )?tell of (?:the )?([^,(:]+?) \(([^)]*)\)/i;
    const named = Object.keys(cue).filter((id) => boss(id) && first.test(cue[id]!.plays_when) && signatures.has(first.exec(cue[id]!.plays_when)![1]!.trim()) && /\b(?:B|M|Bo|S|W|R|G)\d\b/.test(first.exec(cue[id]!.plays_when)![2]!) && !/\blast beat of\b/.test(cue[id]!.plays_when));
    expect(named.length).toBeGreaterThan(0);
    for (const id of named) {
      const lines = soundTriggerLines(id);
      expect(lines.map((l) => l.trigger), id).toEqual(['attackBeat']);
      expect(lines[0]!.key.split(SOUND_KEY_JOIN).slice(1), id).toEqual([first.exec(cue[id]!.plays_when)![1]!.trim(), 'tell']);
      expect(soundCueIsLoose(id), id).toBe(false);
    }
    // "strike of ..., only when ... <signature>": not every strike carries it; the cue keys it.
    const only = (id: string): RegExpExecArray | null => /\bonly when\b(.*)$/i.exec(cue[id]!.plays_when.split(':')[0]!);
    const signed = Object.keys(cue).filter((id) => boss(id) && /^(?:the )?(?:strike|landing|release|bursts?|blast)s? of /i.test(cue[id]!.plays_when) && only(id) !== null && [...signatures].some((name) => only(id)![1]!.includes(name)));
    expect(signed.length).toBeGreaterThan(0);
    for (const id of signed) {
      const lines = soundTriggerLines(id);
      expect(lines.map((l) => l.trigger), id).toEqual(['bossBeat']);
      expect(lines[0]!.key.split(SOUND_KEY_JOIN)[1], id).toBe(id);
      expect(soundCueIsLoose(id), id).toBe(true);
      expect(prov.cues[id]!.how, id).toMatch(/only when a signature/);
    }
  }, READS_MADE_DATA_MS);

  // A boss cue whose row names, beside the beat of a card, a SECOND MOMENT that is no beat of any card (the words
  // "also ..." in its brackets): the simulation tells that moment by the cue (`bossBeat <body>|<cue>`), and the
  // card's own beat stays. The lead's YES of Dec 11, 2026 on the pairing by the plan's rows (his cm223 to the core
  // math's builder); the lines are hand rows of pipeline/sound-triggers.where.tsv. The cues are named here by the
  // keeper's rows; every key is read from the plan's row and the made data.
  const ALSO_AT_A_MOMENT_OF_ITS_OWN: readonly { row: string; id: string; beat: string }[] = [
    { row: 'O3278', id: 'B281', beat: 'tell' },
  ];
  it.each(ALSO_AT_A_MOMENT_OF_ITS_OWN)('starts the boss cue $id at the $beat of the card its row names first and, beside it, at a moment of its own told by the cue (row $row)', ({ id, beat }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    const bosses = (views as unknown as { bossSignatures: { bosses: Record<string, { shown: string }> } }).bossSignatures.bosses;
    // The body: the boss the cue's name opens with, by its shown name.
    const bodies = Object.keys(bosses).filter((body) => cue[id]!.name.startsWith(`${bosses[body]!.shown} (`));
    expect(bodies.length, `${id}: the boss of the cue's name`).toBe(1);
    // The card: the words after the kit card's letter and number, up to the first comma, colon or bracket.
    const named = /^(?:the )?(?:tell|strike|landing) of (?:B|M|Bo|S|W|R|G)\d ([^,(:]+)/i.exec(cue[id]!.plays_when);
    expect(named, `${id}: the card its row names first`).not.toBeNull();
    expect(cue[id]!.plays_when, `${id}: the second moment in its brackets`).toMatch(/\(also /);
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => l.trigger), id).toEqual(['attackBeat', 'bossBeat']);
    expect(lines[0]!.key, id).toBe([bodies[0]!, named![1]!.trim(), beat].join(SOUND_KEY_JOIN));
    expect(lines[1]!.key, id).toBe([bodies[0]!, id].join(SOUND_KEY_JOIN));
    expect(prov.cues[id]!.whereLines?.length, `${id}: its hand rows`).toBe(lines.length);
  }, READS_MADE_DATA_MS);

  // A boss cue whose row names ONE LANE of a card that has more than one ("tell of the second lane of B4 Twin
  // Charge"): the card's own tell comes once for the whole card, at its first lane, so no beat of the card is the
  // cue's moment. The simulation tells the lane's moment by the cue, and the cue holds that one line and no beat of
  // the card (the same ask, the keeper's row O3278). Until the simulation says the moment, the cue is silent there.
  // The plan writes the same moment in a second way, "the second tell of B4 Twin Charge" (the Ogre's maul whirl,
  // B019: the tell between the two runs; the keeper's row O3293, the bosses' builder's ask).
  const AT_ONE_LANE_OF_A_CARD: readonly { row: string; id: string }[] = [
    { row: 'O3278', id: 'B288' },
    { row: 'O3293', id: 'B019' },
  ];
  it.each(AT_ONE_LANE_OF_A_CARD)('starts the boss cue $id, whose row names one lane of a card, at that moment told by the cue and at no beat of the card (row $row)', ({ id }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    const bosses = (views as unknown as { bossSignatures: { bosses: Record<string, { shown: string }> } }).bossSignatures.bosses;
    const bodies = Object.keys(bosses).filter((body) => cue[id]!.name.startsWith(`${bosses[body]!.shown} (`));
    expect(bodies.length, `${id}: the boss of the cue's name`).toBe(1);
    expect(cue[id]!.plays_when, `${id}: one lane of a card`).toMatch(/\b(?:tell of the (?:first|second) lane|the (?:first|second) tell) of (?:B|M|Bo|S|W|R|G)\d /);
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => l.trigger), id).toEqual(['bossBeat']);
    expect(lines[0]!.key, id).toBe([bodies[0]!, id].join(SOUND_KEY_JOIN));
    expect(prov.cues[id]!.whereLines?.length, `${id}: its hand row`).toBe(1);
  }, READS_MADE_DATA_MS);

  // A sound of a Pounce Chain's Tell. The card writes ONE sound for the Tell (game-plan/ENEMIES-bosses.md, card G2:
  // "Sound: a snarl, then three panting breaths"), and the loop says the card's tell beat as EACH lane of the Chain is
  // shown, so a cue paired with that beat is asked once a lane (the core math's builder's and floor reader 5's red
  // tests of the lands, the keeper's row O3281). Such a cue is told by a moment of its own, once a Chain, for each of
  // its bodies, and holds no beat of the card. The two cues are named here by the keeper's row; the bodies are read
  // from the cue's own name or, for a family's row, from the members of the plan's map, and their ids from the
  // catalogue. A giant's own snarl is the same sound of the same Tell: the Giant Gargoyle Hound's (B069, "warning
  // (tell) of G2") is RULED once a Chain, at the first lane's tell (the lead, Dec 12, 2026, 12:29 AM MT, pb83 (4);
  // game-plan/ENEMIES-bosses.md, card G2; game-plan/SOUND.md, the cue's row).
  const ONCE_A_CHAIN: readonly { row: string; id: string }[] = [
    { row: 'O3281', id: 'B344' },
    { row: 'O3281', id: 'B441' },
    { row: 'pb83 (4)', id: 'B069' },
  ];
  it.each(ONCE_A_CHAIN)('asks the cue $id of a Pounce Chain\'s Tell at a moment told by the cue, once for each of its bodies, and at no beat of the card (row $row)', ({ id }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    expect(cue[id]!.plays_when, id).toMatch(/^(?:tell of G2 Pounce Chain|warning \(tell\) of G2)\b/);
    // The ids of the bodies, by land and shown name, from the catalogue's bestiary.
    const ids = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) ids.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    // The bodies of the cue: the one its name opens with, or the members the plan's map lays under a family's row.
    const own = /^(.+?) \((LA\d+)\): /.exec(cue[id]!.name);
    const map = readFileSync(join(process.cwd(), prov.map), 'utf8').split('\n').map((row) => row.split('\t'));
    const members = map.filter((row) => row[1] === 'member' && (row[5] ?? '').split(/[ ,;]+/).includes(id)).map((row) => /\(([^,()]+), (LA\d+)\)$/.exec(row[0]!));
    const named = own ? [`${own[2]!}|${own[1]!}`] : members.map((m) => (m ? `${m[2]!}|${m[1]!}` : ''));
    expect(named.length, `${id}: its bodies`).toBeGreaterThan(0);
    const bodies = named.map((name) => ids.get(name));
    for (const [i, body] of bodies.entries()) expect(body, `${id}: ${named[i]!} in the catalogue`).toBeDefined();
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => l.trigger), id).toEqual(bodies.map(() => 'bossBeat'));
    expect(lines.map((l) => l.key), id).toEqual(bodies.map((body) => [body!, id].join(SOUND_KEY_JOIN)));
  }, READS_MADE_DATA_MS);

  // The landing of a Pounce Chain's lunge. The plan's row says "landing or hit of G2", and a line at the card's
  // strike beat is said on a lunge's FIRST tick, so the hound is heard landing as it leaves the ground (the core
  // math's builder's red test of Land 7, the keeper's row O3298). RULED: "the landing sound belongs at the end of
  // the lunge, where the body lands; the bound at the release" (the lead, Dec 11, 2026, 11:36 PM MT, cm224 (5)).
  // The simulation tells the landing by the cue, and the cue holds that one line and no beat of the card; the bound
  // of the same body stays at the strike's beat. The cues are named here by the keeper's row; the body is read
  // from the cue's own name and the catalogue.
  const AT_A_LUNGES_END: readonly { row: string; id: string; bound: string }[] = [{ row: 'O3298', id: 'B346', bound: 'B345' }];
  it.each(AT_A_LUNGES_END)('asks the landing sound $id of a Pounce Chain\'s lunge at a moment told by the cue and at no beat of the card, and the bound $bound at the strike (row $row)', ({ id, bound }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    expect(cue[id]!.plays_when, id).toMatch(/^landing or hit of G2\b/);
    expect(cue[bound]!.plays_when, bound).toMatch(/^release or travel of G2\b/);
    // The body both names open with, and its id by land and shown name, from the catalogue's bestiary.
    const own = /^(.+?) \((LA\d+)\): /.exec(cue[id]!.name);
    expect(own, `${id}: the body of the cue's name`).not.toBeNull();
    expect(cue[bound]!.name.startsWith(own![0]!), `${bound}: the same body`).toBe(true);
    const ids = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) ids.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    const body = ids.get(`${own![2]!}|${own![1]!}`);
    expect(body, `${id}: ${own![1]!} in the catalogue`).toBeDefined();
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => l.trigger), id).toEqual(['bossBeat']);
    expect(lines[0]!.key, id).toBe([body!, id].join(SOUND_KEY_JOIN));
    expect(prov.cues[id]!.whereLines?.length, `${id}: its hand row`).toBe(1);
    const stays = soundTriggerLines(bound).filter((l) => l.trigger === 'attackBeat');
    expect(stays.length, `${bound}: one beat of the card`).toBe(1);
    expect(stays[0]!.key, bound).toBe([body!, 'Pounce Chain', 'strike'].join(SOUND_KEY_JOIN));
  }, READS_MADE_DATA_MS);

  // The bound of a giant's Pounce Chain, heard also as the giant comes in. The plan's map of the shared entry sound
  // gives the bound a key of the giant's own entry ("<card> with <sound> at entry key <n>", the keeper's row O3296),
  // and the frame says, for a giant, each cue the data pairs with a moment told by the cue on the first tick of that
  // key (the bosses' builder, Dec 12, 2026, 2:07 AM MT; the core math's builder's red test of Land 7,
  // tests/lands/la7/entry-key-sounds.test.ts; the keeper's row O3318). So the bound holds two lines for the one
  // body: the line it had, which stays, and a moment told by the cue. The cue and the line it had are named here by
  // the keeper's row; the body is read from the cue's own name and the catalogue.
  // A family's row names no body, so its card is named beside it; the lines a cue had stand first, `<body>` for the
  // body's id. The Lantern Courtier's two arches and the Hob Horse-Thief's coins are the boss roles' builder's keys
  // of the same row (Dec 12, 2026, 2:14 AM MT); the family's line of the coins stays for every Runner. The Moth's
  // squeak and the Herald's crack are said by the role's entry at their keys too (the same builder, 2:26 AM MT).
  // Row O3532 (the keeper's, Dec 12, 2026, 11:30 PM MT) gives the family's coins a second card, the Fox
  // Plunder-Rider at its own entry key: one moment more, after the first, by one hand row more (`alsoOf`).
  const BODY = '<body>';
  const ALSO_AT_ITS_ENTRY_KEY: readonly { row: string; id: string; stands: readonly string[]; card?: string; alsoOf?: readonly { row: string; card: string }[] }[] = [
    { row: 'O3318', id: 'B345', stands: ['attackBeat', BODY, 'Pounce Chain', 'strike'] },
    { row: 'O3318', id: 'B292', stands: ['attackBeat', BODY, 'Follow Her Through', 'tell'] },
    { row: 'O3318', id: 'B293', stands: ['attackBeat', BODY, 'Fall Back', 'strike'] },
    { row: 'O3318', id: 'B430', stands: ['bossBeat', SOUND_KEY_ANY, 'coins'], card: 'LA7|Hob Horse-Thief', alsoOf: [{ row: 'O3532', card: 'LA1|Fox Plunder-Rider' }] },
    { row: 'O3318', id: 'B315', stands: ['attackBeat', BODY, 'Rookery Call', 'strike'] },
    { row: 'O3318', id: 'B323', stands: ['attackBeat', BODY, 'Call to Arms', 'tell'] },
    // Land 1's two giants, the first a new save meets: the Giant Boar Raider's snort and his cleaver on the shield,
    // the Giant Gargoyle Hound's landing (the keeper's row O3332; the bosses' builder's red test on the real loop,
    // tests/sim/boss/giant-entry-key-sounds-first-land.test.ts, Dec 12, 2026, 3:21 AM MT). The snort's own row names
    // its entry key; the other two have theirs from the map (tests/data/cue-entry-keys.test.ts).
    { row: 'O3332', id: 'B064', stands: ['attackBeat', BODY, 'Warcry Rally', 'recovery'] },
    { row: 'O3332', id: 'B065', stands: ['attackBeat', BODY, 'Warcry Rally', 'tell'] },
    { row: 'O3332', id: 'B071', stands: ['attackBeat', BODY, 'Pounce Chain', 'strike'] },
    // Land 5's Avalanche Ettin: the roar of its two heads. The plan's row names two places, the pose of its entry
    // and the held last tell of an attack; the tell's line stays and the entry is heard at its key (the keeper's
    // row O3351; the lead's bb97 (c) to the bosses' builder, Dec 12, 2026, 6:11 AM MT: "each row is held to its own
    // words in the plan"; the bosses' builder's red test agent/boss_builder-entry-keys-all).
    { row: 'O3351', id: 'B219', stands: ['attackBeat', BODY, 'Quake Stomp', 'tell'] },
    // Seven cues of six giants and a boss whose row of the sound list names a tell or a strike and no key, while
    // the plan's map of the shared entry sound gives each a key of the body's entry. The plan's own word governs
    // both (game-plan/SOUND.md, the part on the entry of a boss or giant; the lead's bb98 to the bosses' builder,
    // Dec 12, 2026, 6:20 AM MT: "cured like B219: the key added, the tells pairing kept"). The key of each is read
    // from the map (tests/data/cue-entry-keys.test.ts).
    { row: 'O3351', id: 'B563', stands: ['attackBeat', BODY, 'Giant Hook', 'tell'] },
    { row: 'O3351', id: 'B122', stands: ['attackBeat', BODY, 'Breaker Charge', 'tell'] },
    { row: 'O3351', id: 'B246', stands: ['attackBeat', BODY, 'Wall Breaker', 'tell'] },
    { row: 'O3351', id: 'B275', stands: ['attackBeat', BODY, 'Wall Breaker', 'tell'] },
    { row: 'O3351', id: 'B414', stands: ['attackBeat', BODY, 'Pounce Chain', 'tell'] },
    { row: 'O3351', id: 'B417', stands: ['attackBeat', BODY, 'Pounce Chain', 'strike'] },
    { row: 'O3351', id: 'B420', stands: ['attackBeat', BODY, 'Wall Breaker', 'tell'] },
  ];
  it.each(ALSO_AT_ITS_ENTRY_KEY)('asks the cue $id at the line it had and also at a moment told by the cue, for the one body, where the plan gives it an entry key (row $row)', ({ id, stands, card, alsoOf }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    expect(cueNumberHas(id as CueNumberCue, 'entryKey'), `${id}: an entry key in the view of the cues' numbers`).toBe(true);
    const own = /^(.+?) \((LA\d+)\): /.exec(cue[id]!.name);
    const named = card ?? (own ? `${own[2]!}|${own[1]!}` : undefined);
    expect(named, `${id}: the body of the cue's name, or the card named beside a family's row`).toBeDefined();
    const ids = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) ids.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    const body = ids.get(named!);
    expect(body, `${id}: ${named!} in the catalogue`).toBeDefined();
    const more = (alsoOf ?? []).map((a) => ({ row: a.row, card: a.card, body: ids.get(a.card) }));
    for (const m of more) expect(m.body, `${id}: ${m.card} in the catalogue (row ${m.row})`).toBeDefined();
    const [trigger, ...parts] = stands;
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => `${l.trigger} ${l.key}`), id).toEqual([
      `${trigger!} ${parts.map((part) => (part === BODY ? body! : part)).join(SOUND_KEY_JOIN)}`,
      `bossBeat ${[body!, id].join(SOUND_KEY_JOIN)}`,
      ...more.map((m) => `bossBeat ${[m.body!, id].join(SOUND_KEY_JOIN)}`),
    ]);
    expect(prov.cues[id]!.whereLines?.length, `${id}: its two hand rows, and one more for each card a later row gives`).toBe(2 + more.length);
  }, READS_MADE_DATA_MS);

  // A giant's cue whose whole row is its entry key ("Entry key 2"). RULED by the plan (the lead, pb85 (2), Dec 12,
  // 2026, 3:37 AM MT; game-plan/SOUND.md, the rows of the two cues): a player hears it on the first step of its own
  // entry key, counted from the step the ring locks, not on the ring's locking itself. So the cue holds one line, a
  // moment told by the cue for its body, and no line at the ring's locking; the simulation says the moment at the
  // key the view of the cues' numbers holds. The second place the plan's row of B612 names is a proposal of the
  // plan and is not built. The cues are named here by the ruling; the body is read from the cue's name.
  const AT_ITS_ENTRY_KEY_ONLY: readonly { row: string; id: string }[] = [
    { row: 'pb85 (2)', id: 'B340' },
    { row: 'pb85 (2)', id: 'B612' },
  ];
  it.each(AT_ITS_ENTRY_KEY_ONLY)('starts the giant\'s cue $id, whose row is its entry key, at a moment told by the cue and not at the ring\'s locking ($row)', ({ id }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    expect(cue[id]!.plays_when, `${id}: its row opens on its entry key`).toMatch(/^Entry key \d+\b/);
    expect(cueNumberHas(id as CueNumberCue, 'entryKey'), `${id}: an entry key in the view of the cues' numbers`).toBe(true);
    const own = /^(.+?) \((LA\d+)\): /.exec(cue[id]!.name);
    expect(own, `${id}: the body of the cue's name`).not.toBeNull();
    const ids = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) ids.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    const body = ids.get(`${own![2]!}|${own![1]!}`);
    expect(body, `${id}: ${own![1]!} in the catalogue`).toBeDefined();
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => `${l.trigger} ${l.key}`), id).toEqual([`bossBeat ${[body!, id].join(SOUND_KEY_JOIN)}`]);
    expect(prov.cues[id]!.whereLines?.length, `${id}: its hand row`).toBe(1);
  }, READS_MADE_DATA_MS);

  // A cue of a boss's or giant's entry that the data asked a key early: at the ring's locking, or when the body is
  // set down. RULED as the keeper's row O3332 (the lead's bb97 (c) to the bosses' builder, Dec 12, 2026, 6:11 AM
  // MT: "Where the plans row names a key of the entry, the sound is heard on the first step of that key and the
  // DATA is cured"; "B353 and B696, a key early: cured to the key their row names"). So each holds one line, a
  // moment told by the cue for its body, and nothing earlier; the simulation says the moment at the key the view
  // of the cues' numbers holds. Where the key stands is said beside each: in the cue's own row of the sound list,
  // read again here from that row, or in the plan's map of the shared entry sound (tests/data/cue-entry-keys.test.ts
  // reads that one again). The Giant Blackthorn Knight's glaive is the lead's WORKING PICK, marked, for the first
  // listening stop: its row says UNKNOWN and then that the glaive moves only at a key of the entry, and the pick
  // is the first step of that key; the plan's file is not touched.
  // The cues are named here by the keeper's row; the body is read from the cue's name.
  const AT_ITS_ENTRY_KEY_NOT_EARLIER: readonly { row: string; id: string; key: 'its row' | 'the map'; pick?: true }[] = [
    { row: 'O3351', id: 'B696', key: 'its row' },
    { row: 'O3351', id: 'B353', key: 'the map' },
    { row: 'O3351', id: 'B613', key: 'its row', pick: true },
  ];
  it.each(AT_ITS_ENTRY_KEY_NOT_EARLIER)('starts the cue $id at a moment told by the cue on its entry key, which $key names, and at nothing earlier (row $row)', ({ id, key, pick }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    expect(cueNumberHas(id as CueNumberCue, 'entryKey'), `${id}: an entry key in the view of the cues' numbers`).toBe(true);
    const written = /\bentry key (\d+)\b/i.exec(cue[id]!.plays_when);
    if (key === 'its row') {
      expect(written, `${id}: its own row names a key of the entry`).not.toBeNull();
      expect(cueNumber(id as CueNumberCue, 'entryKey'), `${id}: the key its own row names`).toBe(Number(written![1]));
    } else expect(written, `${id}: its own row names no key of the entry`).toBeNull();
    const own = /^(.+?) \((LA\d+)\): /.exec(cue[id]!.name);
    expect(own, `${id}: the body of the cue's name`).not.toBeNull();
    const ids = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) ids.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    const body = ids.get(`${own![2]!}|${own![1]!}`);
    expect(body, `${id}: ${own![1]!} in the catalogue`).toBeDefined();
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => `${l.trigger} ${l.key}`), id).toEqual([`bossBeat ${[body!, id].join(SOUND_KEY_JOIN)}`]);
    // The pick's line stood before the pick, read from the row's own words by the reader's rule: no hand row.
    if (pick) expect(prov.cues[id]!.whereLines, `${id}: no hand row`).toBeUndefined();
    else expect(prov.cues[id]!.whereLines?.length, `${id}: its hand row`).toBe(1);
  }, READS_MADE_DATA_MS);

  // The shared sound of a boss or giant that comes in through its land's ring wall. The plan gives it to "a body
  // that comes through the wall and names no entry sound" (game-plan/SOUND.md, the cue's own row; its part 5.4: "A
  // body that steps in over the ring, or through a thing it grew, plays no shared sound"), and the plan's map lays
  // every such card under the cue, marking with the words "[its own]" the bodies whose entry is their own. The cue
  // starts at the ring's locking for each card the map does not mark, in the map's order, and for none it marks
  // (the keeper's row O3297; the lead's cm224 (4) to the core math's builder). The cue is named here by the keeper's
  // row; every card is read from the map.
  const SHARED_ENTRY: readonly { row: string; id: string }[] = [{ row: 'O3297', id: 'B001' }];
  it.each(SHARED_ENTRY)('starts the shared entry sound $id for the cards the plan\'s map lays under it and does not mark as their own, and for none it marks (row $row)', ({ id }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    expect(cue[id]!.plays_when, id).toMatch(/\bnames no entry sound\b/);
    const map = readFileSync(join(process.cwd(), prov.map), 'utf8').split('\n').map((row) => row.split('\t'));
    const members = map.filter((row) => row[1] === 'member' && (row[5] ?? '').split(/[ ,;]+/).includes(id)).map((row) => row[0]!);
    // A member is a card's shown name, its land in brackets and, after it, what the map says of its entry.
    const card = (thing: string): string => thing.replace(/\s*\(LA\d+\).*$/, '');
    for (const thing of members) expect(card(thing), `${id}: the card of "${thing}"`).not.toBe(thing);
    const own = members.filter((thing) => /\(LA\d+\) \[its own\]/.test(thing));
    const shared = members.filter((thing) => !own.includes(thing));
    expect(own.length, `${id}: the cards the map marks as their own`).toBeGreaterThan(0);
    expect(shared.length, `${id}: the cards the map leaves the shared sound`).toBeGreaterThan(0);
    const lines = soundTriggerLines(id);
    for (const thing of own) expect(lines.some((l) => l.key === card(thing)), `${id}: ${card(thing)} is marked as its own`).toBe(false);
    expect(lines.map((l) => l.trigger), id).toEqual(shared.map(() => 'ringLocked'));
    expect(lines.map((l) => l.key), id).toEqual(shared.map(card));
  }, READS_MADE_DATA_MS);

  // THE RULE OF A CUT (the lead, Dec 12, 2026, lb234 (2) and lb235): a cut of the game carries no half of the sound
  // pairing. A cue of the tables above whose moment the simulation under this cut does not say is out of its table
  // and holds, as before the pairing by a moment of its own, the beats of its card: no moment told by the cue and
  // no hand row of pipeline/sound-triggers.where.tsv. Each comes back to its table in the head that brings the
  // simulation's side (the keeper's row beside it). The cards and beats are named here as the data held them
  // before those rows; a body is read from the cue's own name and the catalogue, a family's bodies from the
  // members of the plan's map, in the map's order.
  const HELD_UNTIL_ITS_MOMENT_IS_SAID: readonly { row: string; id: string; held: readonly (readonly [string, string])[] }[] = [
    { row: 'O3277', id: 'B283', held: [['Overhead Smash', 'strike']] },
  ];
  it.each(HELD_UNTIL_ITS_MOMENT_IS_SAID)('holds for the cue $id the beats of its card and no moment told by the cue, while the cut holds no sender of that moment (row $row; lb234 (2))', ({ id, held }) => {
    const cue = soundCues as unknown as Record<string, { group: string; name: string; plays_when: string }>;
    // The ids of the bodies, by land and shown name, from the catalogue's bestiary.
    const ids = new Map<string, string>();
    for (const [group, of] of Object.entries(catalogue)) {
      const land = /^Bestiary \/ LA(\d+):/.exec(group);
      if (land) for (const body of of.order) ids.set(`LA${land[1]!}|${of.items[body]!['Shown name']!.raw}`, body);
    }
    // The bodies of the cue: the one its name opens with, or the members the plan's map lays under a family's row.
    const own = /^(.+?) \((LA\d+)\): /.exec(cue[id]!.name);
    const map = readFileSync(join(process.cwd(), prov.map), 'utf8').split('\n').map((row) => row.split('\t'));
    const members = map.filter((row) => row[1] === 'member' && (row[5] ?? '').split(/[ ,;]+/).includes(id)).map((row) => /\(([^,()]+), (LA\d+)\)$/.exec(row[0]!));
    const named = own ? [`${own[2]!}|${own[1]!}`] : members.map((m) => (m ? `${m[2]!}|${m[1]!}` : ''));
    expect(named.length, `${id}: its bodies`).toBeGreaterThan(0);
    const bodies = named.map((name) => ids.get(name));
    for (const [i, body] of bodies.entries()) expect(body, `${id}: ${named[i]!} in the catalogue`).toBeDefined();
    const lines = soundTriggerLines(id);
    expect(lines.map((l) => `${l.trigger} ${l.key}`), id).toEqual(bodies.flatMap((body) => held.map(([card, beat]) => `attackBeat ${[body!, card, beat].join(SOUND_KEY_JOIN)}`)));
    expect(lines.some((l) => l.trigger === 'bossBeat'), `${id}: no moment told by the cue`).toBe(false);
    expect(prov.cues[id]!.whereLines, `${id}: no hand row`).toBeUndefined();
  }, READS_MADE_DATA_MS);
});
