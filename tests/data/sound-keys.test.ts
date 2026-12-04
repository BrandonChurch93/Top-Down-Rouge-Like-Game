// The keys of the sound's lines that name a thing by its id or its number (DV19): a lord's gate by the phase it
// opens, a mutation stage by its id, a shot that stopped by its body, the land's music by both ring locks, an
// elite's attack by the name of its card's heading; and (DV22) a boss's attack by the name of its card, only on
// the bosses that own it. Every expected value is read from the made data; none is
// typed here.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, SOUND_KEY_ANY, attackCardsOf, bossAttackCards, kitCards, proseNumber, soundCues, soundEndLines, soundTrigger, soundTriggerLines, soundTriggers, views } from '../../src/data/index';
import tablesJson from '../../src/data/tables.json';
import catalogueJson from '../../src/data/catalogue.json';
import viewsProvenance from '../../src/data/provenance/views.json';
import soundProvenance from '../../src/data/provenance/sound-triggers.json';

const names = soundCues as unknown as Record<string, { name: string; group: string }>;
const ids = Object.keys(names);
const linesOf = (id: string) => soundTriggerLines(id) as readonly { trigger: string; key: string }[];
const stages = Object.values((tablesJson as unknown as { tables: { mutations: { rows: Record<string, { stages: { id: string; name: string }[] }> } } }).tables.mutations.rows).flatMap((l) => l.stages);
const groups = (catalogueJson as unknown as { groups: Record<string, { order: string[] }> }).groups;
const bodyIds = new Set(Object.entries(groups).filter(([g]) => g.startsWith('Bestiary')).flatMap(([, g]) => g.order));
const fights = (views as unknown as { lordFights: { order: string[]; lords: Record<string, { phases: string[][] }> } }).lordFights;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the keys of the sound lines', () => {
  it('keys a gate of a lord by the lord and the number of the phase it opens, one line a gate, each phase after the first once', () => {
    const byLord = new Map<string, number[]>();
    for (const id of ids) for (const l of linesOf(id)) {
      if (l.trigger !== 'lordPhase') continue;
      const [lord, phase] = l.key.split(SOUND_KEY_JOIN);
      // the one shared row of any lord and any gate
      if (lord === SOUND_KEY_ANY) { expect(phase, id).toBe(SOUND_KEY_ANY); continue; }
      expect(fights.lords[lord!], id).toBeDefined();
      expect(String(Number(phase)), id).toBe(phase);
      byLord.set(lord!, [...(byLord.get(lord!) ?? []), Number(phase)]);
    }
    expect([...byLord.keys()].sort()).toEqual([...fights.order].sort());
    for (const lord of fights.order) {
      const count = fights.lords[lord]!.phases.length;
      // the phases after the first, counted from one as the plan counts them
      expect(byLord.get(lord)!.sort(), lord).toEqual(Array.from({ length: count - 1 }, (_, i) => i + 2));
    }
  }, READS_MADE_DATA_MS);

  it('keys the effect of a mutation stage by the id of the stage its row names', () => {
    let seen = 0;
    for (const id of ids) {
      if (names[id]!.group !== 'X') continue;
      for (const l of linesOf(id)) {
        if (l.trigger !== 'weaponFired') continue;
        const [stage] = l.key.split(SOUND_KEY_JOIN);
        const of = stages.find((s) => s.id === stage);
        expect(of, `${id} ${l.key}`).toBeDefined();
        expect(names[id]!.name.startsWith(`${of!.name}:`), id).toBe(true);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
    // every stage has its line but those whose effect is no firing (a stage that heals)
    const fired = new Set(ids.flatMap((id) => linesOf(id).filter((l) => l.trigger === 'weaponFired').map((l) => l.key.split(SOUND_KEY_JOIN)[0])));
    const healed = ids.filter((id) => names[id]!.group === 'X' && linesOf(id).some((l) => l.trigger === 'riderHealed')).length;
    expect(stages.filter((s) => fired.has(s.id)).length).toBe(stages.length - healed);
  }, READS_MADE_DATA_MS);

  it('keys a shot that stopped by its body: one line for each body, each a body of the Bestiary, none with an empty key', () => {
    const shots = ids.filter((id) => linesOf(id).some((l) => l.trigger === 'hazardEnded'));
    expect(shots.length).toBeGreaterThan(0);
    for (const id of shots) {
      const lines = linesOf(id).filter((l) => l.trigger === 'hazardEnded');
      expect(new Set(lines.map((l) => l.key)).size, id).toBe(lines.length);
      for (const l of lines) expect(bodyIds.has(l.key), `${id} ${l.key}`).toBe(true);
    }
    expect(soundTrigger('hazardEnded').key).toBe('body');
  }, READS_MADE_DATA_MS);

  it('ends the music of a land at a ring lock of a boss and at the ring lock of the lord', () => {
    const music = ids.filter((id) => linesOf(id).some((l) => l.trigger === 'runBegins.land') && soundEndLines(id).some((l) => l.trigger === 'ringLocked'));
    expect(music.length).toBe(fights.order.length);
    for (const id of music) expect(soundEndLines(id).some((l) => l.trigger === 'ringLocked.lord' && l.key === SOUND_KEY_ANY), id).toBe(true);
  }, READS_MADE_DATA_MS);

  it('uses no trigger the contract does not carry: every line is of the rules, the screens or the scene', () => {
    const sources = new Map(soundTriggers.triggers.map((t) => [t.name as string, t.source as string]));
    const kinds = new Set<string>();
    for (const id of ids) for (const l of linesOf(id)) kinds.add(sources.get(l.trigger)!);
    expect([...kinds].sort()).toEqual(['app', 'rules', 'scene']);
    for (const t of soundTriggers.triggers) if (t.source === 'rules' && 'event' in t) expect(String(t.event).length, t.name).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('keys an attack of a named elite by the name its card heading gives it', () => {
    const order = (views as unknown as { eliteAttacks: { order: string[] } }).eliteAttacks.order;
    const cards = order.map((h) => ({ attack: h.slice(0, h.lastIndexOf(', ')), elite: h.slice(h.lastIndexOf(', ') + 2) }));
    let widened = 0;
    for (const id of ids) {
      if (names[id]!.group !== 'L') continue;
      const m = /^(.+?) \(LA\d+,[^)]*\): ([^,]+), /.exec(names[id]!.name);
      if (!m) continue;
      const mine = cards.filter((c) => c.elite === m[1]);
      const said = m[2]!;
      const whole = mine.filter((c) => c.attack !== said && c.attack.endsWith(` ${said}`));
      if (mine.some((c) => c.attack === said) || whole.length !== 1) continue;
      for (const l of linesOf(id).filter((x) => x.trigger === 'attackBeat')) expect(l.key.split(SOUND_KEY_JOIN)[1], id).toBe(whole[0]!.attack);
      widened++;
    }
    expect(widened).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});

describe('the attacks of the bosses in the sound lines (DV22)', () => {
  // What each boss owns, by its body's id, from the made data: its kit cards by the kit's names, a giant's
  // inherited move by its card's name, its signature, and the behaviour cards of its land.
  const kitNameOf = (code: string) => (kitCards as unknown as Record<string, { name: string }>)[code]?.name;
  const behaviours = attackCardsOf('behaviours').map((c) => { const parts = c.card.split(', '); return { name: parts[0]!, who: parts.slice(1).join(', ') }; });
  const shown = new Map<string, string>();
  for (const [g, group] of Object.entries(groups as unknown as Record<string, { order: string[]; items: Record<string, Record<string, { raw: string }>> }>)) {
    const land = /^Bestiary \/ (LA\d+):/.exec(g)?.[1];
    if (land) for (const id of group.order) shown.set(`${land} ${group.items[id]!['Shown name']!.raw}`, id);
  }
  const signatures = (views as unknown as { bossSignatures: { bosses: Record<string, { name: string }> } }).bossSignatures.bosses;
  const own = new Map<string, Set<string>>();
  for (const boss of bossAttackCards()) {
    const id = shown.get(`${boss.land} ${boss.name}`)!;
    const attacks = (boss.attacks as unknown as { kind: string; card?: string; kitCard?: string; name?: string }[])
      .map((a) => (a.kind === 'inherited' ? a.card!.split(', ')[0]! : (a.kitCard !== undefined && kitNameOf(a.kitCard)) || a.name!));
    own.set(id, new Set([...attacks, ...(signatures[id] ? [signatures[id]!.name] : []), ...behaviours.filter((c) => c.who.startsWith(`${boss.land} `)).map((c) => c.name)]));
  }
  const notOwned = (soundProvenance as unknown as { notOwned: { cue: string; key: string }[] }).notOwned;

  it('finds a body of the Bestiary for every boss of the attack cards', () => {
    expect(own.size).toBe(bossAttackCards().length);
    expect([...own.keys()].every((id) => typeof id === 'string' && bodyIds.has(id))).toBe(true);
  }, READS_MADE_DATA_MS);

  it('makes no line of a boss with an attack it does not own, but in a row that names no attack of any of its bosses', () => {
    let lines = 0, kept = 0;
    for (const id of ids) {
      const mine = linesOf(id).filter((l) => l.trigger === 'attackBeat').map((l) => l.key.split(SOUND_KEY_JOIN)).filter(([body, attack]) => own.has(body!) && attack !== SOUND_KEY_ANY);
      const owned = mine.filter(([body, attack]) => own.get(body!)!.has(attack!));
      lines += mine.length;
      // every line owned, or none (a row that would keep no line keeps them all)
      if (owned.length !== mine.length) { expect(owned.length, id).toBe(0); expect(mine.length, id).toBe(linesOf(id).length); kept++; }
    }
    expect(lines).toBeGreaterThan(0);
    // the lines left out are named in the provenance, each a boss and an attack it does not own, and none is made
    expect(notOwned.length).toBeGreaterThan(0);
    for (const { cue, key } of notOwned) {
      const [body, attack] = key.split(SOUND_KEY_JOIN);
      expect(own.get(body!)!.has(attack!), `${cue} ${key}`).toBe(false);
      expect(linesOf(cue).some((l) => l.trigger === 'attackBeat' && l.key === key), `${cue} ${key}`).toBe(false);
      expect(linesOf(cue).length, cue).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);

  it('keys a move a giant inherits by the name of its card, and only on the giants that inherit it', () => {
    const giants = bossAttackCards().filter((b) => (b.attacks as unknown as { kind: string }[]).some((a) => a.kind === 'inherited'));
    expect(giants.length).toBeGreaterThan(0);
    const moves = new Set(giants.flatMap((b) => (b.attacks as unknown as { kind: string; card?: string }[]).filter((a) => a.kind === 'inherited').map((a) => a.card!.split(', ')[0]!)));
    const heard = new Set<string>();
    for (const id of ids) for (const l of linesOf(id)) {
      if (l.trigger !== 'attackBeat') continue;
      const [body, attack] = l.key.split(SOUND_KEY_JOIN);
      if (!moves.has(attack!) || !own.has(body!)) continue;
      expect(own.get(body!)!.has(attack!), `${id} ${l.key}`).toBe(true);
      heard.add(attack!);
    }
    expect([...heard].sort()).toEqual([...moves].sort());
  }, READS_MADE_DATA_MS);

  it('keys an attack of a behaviour card by the whole name of its heading where a row says only its first words', () => {
    let widened = 0;
    for (const id of ids) {
      if (names[id]!.group !== 'E') continue;
      const said = names[id]!.name.split(/[,:]/)[0]!.trim();
      const begun = behaviours.filter((c) => c.name.startsWith(said));
      if (behaviours.some((c) => c.name === said) || begun.length !== 1) continue;
      const beats = linesOf(id).filter((l) => l.trigger === 'attackBeat');
      if (beats.length === 0) continue;
      for (const l of beats) expect(l.key.split(SOUND_KEY_JOIN)[1], id).toBe(begun[0]!.name);
      widened++;
    }
    expect(widened).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});

describe('StartGap', () => {
  it('is the plan\'s own name and number, on its line of the behaviours', () => {
    const p = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string }> } }).prose.values['StartGap']!;
    expect(p.file).toBe('game-plan/ENEMIES-behaviours.md');
    expect(p.words.startsWith('`StartGap` is ')).toBe(true);
    expect(p.words).toContain(String(proseNumber('StartGap')));
    expect(proseNumber('StartGap')).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);
});
