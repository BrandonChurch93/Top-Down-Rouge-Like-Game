// The parts register against the painted attacks (npm run parts). THE RULE (the lead's mail of Dec 6, 2026,
// 1:03 AM MT, on the mapper's pick): an attack is `built` when its body is built AND the pack holds the three
// clips, tell, strike and recovery, that the game's own table names for THAT attack; an attack whose table
// names no clip, or a clip the pack does not hold, stays a stand-in. The game's own table is read here from the
// painters' own code, never typed: a named elite's cards and their clips' name from its body
// (src/world/bodies/big, the body's `clips.attacks`), a lord's cards, their set and the phases that play them
// from his body and his section of the plan (src/world/bodies/lord.ts, src/sim/boss/lords/numbers.ts).
// A state moves by `npm run parts -- --state` alone; this file says the line.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import { catalogue } from '../../src/data/index';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { buildData } from '../../src/sim/contract/data';
import { captainBody, houndmasterBody } from '../../src/world/bodies/big/index';
import { LORDS, LORD_FORM, lordBody } from '../../src/world/bodies/lord';

// The script is plain .mjs: its shapes are read here as they come.
const { REGISTER_FILE, PACKS_DIR, PAINTED_KIND, stateCommand } = script as any;

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; gone?: true };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[] };
const live = register.parts.filter((p) => !p.gone);
const attacks = live.filter((p) => p.kind === 'attack');
const bodyState = new Map(live.filter((p) => p.kind === 'body').map((p) => [p.id, p.state]));

/** The words of an attack in the catalogue: the body it is an attack of and the name it is shown by. */
const GROUP = 'Bestiary / Attacks';
const words = (id: string, field: string): string => catalogue[GROUP]?.items[id]?.[field]?.raw ?? '';

/** The sets of a body's part a pack holds, by the look's own lines: the body's id and its part, in any form. */
function setsOf(look: string, part: string): Set<string> {
  const out = new Set<string>();
  for (const pack of readdirSync(join(root, PACKS_DIR)).sort()) {
    const file = join(root, PACKS_DIR, pack, 'pack.json');
    if (!existsSync(file)) continue;
    const looks: unknown = JSON.parse(readFileSync(file, 'utf8')).looks;
    if (!Array.isArray(looks)) continue;
    // a look's `sets`: each set's name with its frames (the sheets' builder's pack.json); a set with no frame is not held
    for (const l of looks as { kind?: string; look?: string; part?: string; sets?: Record<string, unknown> }[]) {
      if (l.kind !== PAINTED_KIND || l.look !== look || l.part !== part) continue;
      for (const [name, frames] of Object.entries(l.sets ?? {})) if (!Array.isArray(frames) || frames.length > 0) out.add(name);
    }
  }
  return out;
}

/** The three clips of one attack, as the game's own table names them: the body, the name shown, the sets a pack must hold. */
interface Named { readonly body: string; readonly part: string; readonly name: string; readonly sets: readonly string[] }

/**
 * THE GAME'S OWN TABLE. A named elite: each card of the rules with the clips' name its painter gives it
 * (`<name>-tell`, `<name>-strike`, `<name>-recovery`: src/world/bodies/big/named.ts). A lord: each card with its
 * set, in every phase whose loop or entry names it, and in every phase for his plain fallback, which the rules
 * may play in any (`p<phase>-<set>-tell`, `-strike`, `-rec`: src/world/bodies/lord.ts, the head's list). A card
 * no phase plays names no clip. A new painted elite or lord enters by its maker's line here; until then its
 * attacks name no clip and stay stand-ins.
 */
function namedByTheGame(): Named[] {
  const out: Named[] = [];
  for (const body of [captainBody(), houndmasterBody()]) {
    for (const a of body.clips.attacks) out.push({ body: body.id, part: body.part, name: a.names[0]!, sets: ['tell', 'strike', 'recovery'].map((step) => `${a.prefix}-${step}`) });
  }
  const data = buildData();
  for (const lord of LORDS) {
    const body = lordBody(lord.id, lord.part, lord.land), section = lordSection(data, lord.land);
    for (const card of body.cards) {
      const code = card.names[0]!;
      const phases = section.order.map((loop, i) => (loop.includes(code) || section.entry[i] === code || section.fallback === code ? i + 1 : 0)).filter((n) => n > 0);
      out.push({ body: body.id, part: body.part, name: card.names[1]!, sets: phases.flatMap((n) => ['tell', 'strike', 'rec'].map((step) => `p${n}-${card.set}-${step}`)) });
    }
  }
  return out;
}

const named = namedByTheGame();
/** What the rule says of one row of the game's table, by the sets a pack holds of its body and by its body's state. */
function ruledOf(row: Named | undefined, held: ReadonlySet<string>, state: string | undefined, said: string): { painted: boolean; why: string } {
  if (!row) return { painted: false, why: `the game's table names no clip of ${said}` };
  if (row.sets.length === 0) return { painted: false, why: 'no phase of his fight plays the card' };
  const lacking = row.sets.filter((s) => !held.has(s));
  if (lacking.length) return { painted: false, why: `no pack holds ${lacking.join(', ')}` };
  if (state !== 'built') return { painted: false, why: `its body ${row.body} is counted ${state ?? 'nothing'}` };
  return { painted: true, why: '' };
}
/** What the rule says of one attack of the register, with its reason where it is not painted. */
function ruled(id: string): { painted: boolean; why: string } {
  const body = words(id, 'Body ID'), name = words(id, 'Shown name');
  const row = named.find((n) => n.body === body && n.name === name);
  return ruledOf(row, row ? setsOf(row.body, row.part) : new Set(), bodyState.get(body), `"${name}" of ${body || 'no body'}`);
}

describe('the parts register and the painted attacks', () => {
  it('the game\'s table is read: it names clips, and each of its rows is an attack of the register', () => {
    expect(named.length).toBeGreaterThan(0);
    for (const n of named) expect(attacks.filter((p) => words(p.id, 'Body ID') === n.body && words(p.id, 'Shown name') === n.name).length, `${n.name} of ${n.body}`).toBe(1);
    // a lord's card is told from its lord's card code too: the catalogue's own word beside the body's
    for (const lord of LORDS) {
      const body = lordBody(lord.id, lord.part, lord.land);
      for (const p of attacks.filter((a) => words(a.id, 'Body ID') === lord.id)) expect(body.cards.find((c) => c.names[1] === words(p.id, 'Shown name'))?.names[0], p.id).toBe(words(p.id, 'Card'));
      expect(setsOf(lord.id, lord.part).size, `${lord.id} in the form ${LORD_FORM}`).toBeGreaterThan(0);
    }
  });

  it('counts no attack a stand-in whose body is built and whose three clips a pack holds', () => {
    const owed = attacks.filter((p) => p.state === 'stand-in' && ruled(p.id).painted).map((p) => `attack:${p.id}`);
    expect(owed, `painted and counted a stand-in. Run: ${stateCommand(owed)}`).toEqual([]);
  });

  it('counts no attack built whose table names no clip, whose clip no pack holds, or whose body is not built', () => {
    const wrong = attacks.filter((p) => p.state === 'built' && !ruled(p.id).painted).map((p) => `attack:${p.id} (${ruled(p.id).why})`);
    expect(wrong, `counted built against the rule. Run: ${stateCommand(wrong.map((w) => w.split(' ')[0]), 'stand-in')}`).toEqual([]);
  });

  it('the rule says no where one clip of the three is not held, where the body is a stand-in, and where the table names none', () => {
    // every row of the game's table is three clips a phase; the rule asks every one of them of the pack
    for (const n of named) expect(n.sets.length % 3, `${n.name} of ${n.body}`).toBe(0);
    const whole = named.filter((n) => n.sets.length > 0 && n.sets.every((s) => setsOf(n.body, n.part).has(s)));
    expect(whole.length).toBeGreaterThan(0);
    for (const n of whole) {
      const held = setsOf(n.body, n.part);
      expect(ruledOf(n, held, 'built', n.name)).toEqual({ painted: true, why: '' });
      for (const lost of n.sets) {
        const said = ruledOf(n, new Set([...held].filter((s) => s !== lost)), 'built', n.name);
        expect(said, `${n.name} without ${lost}`).toEqual({ painted: false, why: `no pack holds ${lost}` });
      }
      expect(ruledOf(n, held, 'stand-in', n.name).painted, `${n.name}, its body a stand-in`).toBe(false);
      expect(ruledOf({ ...n, sets: [] }, held, 'built', n.name).painted, `${n.name}, played by no phase`).toBe(false);
    }
    expect(ruledOf(undefined, new Set(), 'built', 'a card of no painter').painted).toBe(false);
  });
});
