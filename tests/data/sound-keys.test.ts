// The keys of the sound's lines that name a thing by its id or its number (DV19): a lord's gate by the phase it
// opens, a mutation stage by its id, a shot that stopped by its body, the land's music by both ring locks, an
// elite's attack by the name of its card's heading. Every expected value is read from the made data; none is
// typed here.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, SOUND_KEY_ANY, proseNumber, soundCues, soundEndLines, soundTrigger, soundTriggerLines, soundTriggers, views } from '../../src/data/index';
import tablesJson from '../../src/data/tables.json';
import catalogueJson from '../../src/data/catalogue.json';
import viewsProvenance from '../../src/data/provenance/views.json';

const names = soundCues as unknown as Record<string, { name: string; group: string }>;
const ids = Object.keys(names);
const linesOf = (id: string) => soundTriggerLines(id) as readonly { trigger: string; key: string }[];
const stages = Object.values((tablesJson as unknown as { tables: { mutations: { rows: Record<string, { stages: { id: string; name: string }[] }> } } }).tables.mutations.rows).flatMap((l) => l.stages);
const groups = (catalogueJson as unknown as { groups: Record<string, { order: string[] }> }).groups;
const bodyIds = new Set(Object.entries(groups).filter(([g]) => g.startsWith('Bestiary')).flatMap(([, g]) => g.order));
const fights = (views as unknown as { lordFights: { order: string[]; lords: Record<string, { phases: string[][] }> } }).lordFights;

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
  });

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
  });

  it('keys a shot that stopped by its body: one line for each body, each a body of the Bestiary, none with an empty key', () => {
    const shots = ids.filter((id) => linesOf(id).some((l) => l.trigger === 'hazardEnded'));
    expect(shots.length).toBeGreaterThan(0);
    for (const id of shots) {
      const lines = linesOf(id).filter((l) => l.trigger === 'hazardEnded');
      expect(new Set(lines.map((l) => l.key)).size, id).toBe(lines.length);
      for (const l of lines) expect(bodyIds.has(l.key), `${id} ${l.key}`).toBe(true);
    }
    expect(soundTrigger('hazardEnded').key).toBe('body');
  });

  it('ends the music of a land at a ring lock of a boss and at the ring lock of the lord', () => {
    const music = ids.filter((id) => linesOf(id).some((l) => l.trigger === 'runBegins.land') && soundEndLines(id).some((l) => l.trigger === 'ringLocked'));
    expect(music.length).toBe(fights.order.length);
    for (const id of music) expect(soundEndLines(id).some((l) => l.trigger === 'ringLocked.lord' && l.key === SOUND_KEY_ANY), id).toBe(true);
  });

  it('uses no trigger the contract does not carry: every line is of the rules, the screens or the scene', () => {
    const sources = new Map(soundTriggers.triggers.map((t) => [t.name as string, t.source as string]));
    const kinds = new Set<string>();
    for (const id of ids) for (const l of linesOf(id)) kinds.add(sources.get(l.trigger)!);
    expect([...kinds].sort()).toEqual(['app', 'rules', 'scene']);
    for (const t of soundTriggers.triggers) if (t.source === 'rules' && 'event' in t) expect(String(t.event).length, t.name).toBeGreaterThan(0);
  });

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
  });
});

describe('StartGap', () => {
  it('is the plan\'s own name and number, on its line of the behaviours', () => {
    const p = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string }> } }).prose.values['StartGap']!;
    expect(p.file).toBe('game-plan/ENEMIES-behaviours.md');
    expect(p.words.startsWith('`StartGap` is ')).toBe(true);
    expect(p.words).toContain(String(proseNumber('StartGap')));
    expect(proseNumber('StartGap')).toBeGreaterThan(0);
  });
});
