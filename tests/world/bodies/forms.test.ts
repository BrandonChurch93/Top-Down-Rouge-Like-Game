// THE FORMS A PAINTED REGULAR COMES IN (the lead's word of Dec 5, 2026, 3:56 AM MT, from the mapper's table of land 1:
// "the Ogre-Knight, the Crossbowman and the Herald as an event's body or a boss's helper are a stand-in disc today
// (painted in the form regular alone ...): the forms' lines are YOURS, a line a form in src/world/bodies/index.ts and
// no new picture, red first"). The register names a painter by (pack, kind, look, form): a body the rules send as
// `event` (a stampede's, a ring's, an ambush's: src/sim/director/index.ts, request) or as `helper` (a boss's guard:
// src/sim/boss/index.ts l.2422, src/sim/boss/lords/frame.ts l.556; the Keep's Warlord's guards are the roles Swarmer,
// Pack Flanker and Heavy Shieldbearer, src/sim/boss/warlord.ts l.75) has no line under `regular` alone.
// What is held: every painted regular is named in the three forms; and WHY one painter may wear all three: the rules
// make the body of an `event` and of a `helper` as the regular's whole (src/sim/enemies/bodies.ts, bodyDef: the class,
// the radii, the gait and the cards turn on `elite` alone), so the keys cut for the regular's length stand on the same
// radius. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { buildData } from '../../../src/sim/contract/data';
import { bodyDef } from '../../../src/sim/enemies/bodies';
import { PAINTED, bodyLines, deathBoxL } from '../../../src/world/bodies/index';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { regularBody, regularPainter } from '../../../src/world/bodies/regular';
import { bodyTopL } from '../../../src/world/bodies/top';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The forms the rules send a roster's regular in beside its elite (src/sim/contract/types.ts, EnemyForm): the words of the contract, not numbers. */
const FORMS = ['regular', 'event', 'helper'] as const;
const REGULARS = PAINTED.filter((b) => b.elite !== true);
const data = buildData();
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 1 / 2, ay: 1 });
const item = (look: string, form: string, over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over }) as unknown as WorldItem;

describe('the forms a painted regular comes in', () => {
  it('holds the ten painted regulars of land 1', () => {
    expect(REGULARS.filter(b => b.pack === 'la1').map((b) => b.id)).toEqual(['enemy_la1_boar_raider', 'enemy_la1_gargoyle_hound', 'enemy_la1_ogre_knight', 'enemy_la1_brigand_crossbowman', 'enemy_la1_warhorn_herald', 'enemy_la1_battering_rammer', 'enemy_la1_siege_sapper', 'enemy_la1_rookery_gargoyle', 'enemy_la1_camp_looter', 'enemy_la1_carrion_crow_swarm']);
  });

  it.each(REGULARS.map((b) => [b.id, b] as const))('%s: is named as a regular, as an event\'s body and as a boss\'s helper, a line a form', (_id, b) => {
    expect(b.forms).toEqual([...FORMS]);
    // the look's lines but its elite's, which is another row of PAINTED on another part
    expect(bodyLines().filter((l) => l.look === b.id && l.form !== 'elite').map((l) => [l.pack, l.form])).toEqual(FORMS.map((f) => [b.pack, f]));
  });

  it.each(REGULARS.map((b) => [b.id, b] as const))('%s: the rules make an event\'s body and a helper as the regular\'s whole: its class, its radii, its gait, its cards', (_id, b) => {
    const regular = bodyDef(data, b.id, 'regular');
    for (const form of FORMS) expect(bodyDef(data, b.id, form), form).toEqual(regular);
  });

  it('RED CONTROL: the rules make an elite another body, so an elite has its own part and its own line', () => {
    const boar = REGULARS[0]!;
    const regular = bodyDef(data, boar.id, 'regular'), elite = bodyDef(data, boar.id, 'elite');
    expect(elite.radius).toBeGreaterThan(regular.radius);
    expect(elite.hpClass).not.toBe(regular.hpClass);
    expect(PAINTED.filter((b) => b.elite === true).every((b) => b.forms.join() === 'elite')).toBe(true);
  });

  it.each(REGULARS.map((b) => [b.id, b] as const))('%s: the painter lays in each form what it lays for the regular, tick for tick of its walk, and says one death box and one top', (_id, b) => {
    const body = regularBody(b.id, b.part);
    const paint = regularPainter(body, every);
    const laidAs = (form: string): string[] => {
      const out: string[] = [];
      for (let now = 0; now < Math.ceil(body.clips.move.ticks); now++) {
        const sink: WorldSink = withWord({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (...call: unknown[]) => { out.push(JSON.stringify(call)); } });
        paint(item(b.id, form), sink);
      }
      return out;
    };
    const regular = laidAs('regular');
    expect(regular.length).toBeGreaterThan(0);
    for (const form of FORMS) {
      expect(laidAs(form), form).toEqual(regular);
      expect(deathBoxL(b.id, form, every), form).toEqual(deathBoxL(b.id, 'regular', every));
      expect(bodyTopL(b.id, form), form).toBe(bodyTopL(b.id, 'regular'));
    }
    expect(deathBoxL(b.id, 'regular', every)).not.toBeNull();
  });
});
