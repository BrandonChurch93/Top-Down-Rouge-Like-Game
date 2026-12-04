// The lords' numbers against the plan's own lines: every measure src/sim/boss/lords/ reads from the data, by
// name or by its place in a field (THE SEAM OF THE DATA, numbers.ts), is read again here off its line of
// game-plan/ENEMIES-lords.md by its own words. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { attackCard, attackCardsOf, levels, lordFightOfLand } from '../../../../src/data/index';
import { gateHealth, lordHealth, lordKit, lordOf, lordSection } from '../../../../src/sim/boss/lords/index';
import { classOf, timesOf } from '../../../../src/sim/boss/lords/cards';
import { countWord, measure, measureCount, named, PLACE } from '../../../../src/sim/boss/lords/numbers';
import { lordFixture } from './helpers';
import { SHARED_PHASES, SHARED_SPACE, loopSeconds, planCard, take, takeLine, takeWords, tempoRow } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const f = lordFixture();
const kit = lordKit(f.data, 1);
const section = lordSection(f.data, 1);
const h = section.cardHeading;

describe('what every lord shares, against the plan', () => {
  it('the entrance: its length is the setting and the field clears at the moment the Arrival line names', () => {
    expect(kit.warningS).toBe(f.data.number('lord_entry_warning_s'));
    expect(kit.warningS).toBe(take(SHARED_SPACE, 'Arrival', '`lord_entry_warning_s` = NUM s')[0]);
    expect(kit.clearAtS).toBe(take(SHARED_SPACE, 'Arrival', 'At NUM s into the warning')[0]);
  });

  it('the ring: its radius, the room the locked rider has, the stand toward the gate', () => {
    expect(kit.ringR).toBe(take(SHARED_SPACE, 'Arena', 'Radius is NUM L unless')[0]);
    expect(kit.insideL).toBe(take(SHARED_SPACE, 'Arena', 'at least NUM L inside')[0]);
    expect(kit.standL).toBe(take(SHARED_SPACE, 'Arena', 'gate-side offset up to NUM L')[0]);
  });

  it('the first pass through the loop of Phase I, the approach, the grace, the head of a lane', () => {
    expect(kit.firstLoopExtraS).toBe(take(SHARED_SPACE, 'Tell floors', 'Add NUM s to every tell in the first pass')[0]);
    expect(kit.approachS).toBe(take(SHARED_PHASES, 'Loops', 'Approach at Walk up to NUM s')[0]);
    expect(kit.hitGraceS).toBe(take(SHARED_SPACE, 'Damage and resets', '`lord_hit_grace_s` = NUM s')[0]);
    expect(kit.headDepthL).toBe(take(SHARED_SPACE, 'Targeting', '`lord_moving_head_depth_L` = NUM L')[0]);
  });

  it('the phases, the break, the helpers, the death', () => {
    expect(takeWords(SHARED_PHASES, 'Phases', 'All lords have (\\w+) phases')[0]).toBe(['zero', 'one', 'two', 'three'][kit.phases]);
    expect(kit.breakS).toBe(take(SHARED_PHASES, 'Phases', '`lord_phase_break_s` = NUM s')[0]);
    expect(kit.helperLifeS).toBe(take(SHARED_PHASES, 'Helpers', '`lord_helper_lifetime_s` = NUM s')[0]);
    expect(kit.helperClearL).toBe(take(SHARED_PHASES, 'Helpers', '`lord_helper_clearance_L` = NUM L')[0]);
    expect(kit.deathS).toBe(take(SHARED_PHASES, 'End states', '`lord_death_s` = NUM s')[0]);
  });

  it('the rest after a recovery is the exact evenly stepped base rest of the land (l.767), which the table of the fight tempo rounds for display', () => {
    // "Use the exact evenly stepped base rest: 0.65 s less 0.25 s multiplied by the fraction of the seven
    // steps between the Keep and the present land. The table rounds the durations only for display."
    const { groups } = takeLine('Use the exact evenly stepped base rest: NUM s less NUM s multiplied by the fraction of the (\\w+) steps between the Keep and the present land');
    const [start, drop] = [Number(groups[0]), Number(groups[1])];
    const steps = countWord(groups[2]!);
    const lands = f.data.tables.levels.filter((l) => l.lord).map((l) => l.number);
    expect(lands).toHaveLength(steps + 1);
    for (const land of lands) {
      const rest = lordKit(f.data, land).restS;
      expect(rest).toBeCloseTo(start - (drop * (land - 1)) / steps, 12);
      // The table's cell is this rest rounded to the places it prints.
      const cell = tempoRow(land)['Base rest, s']!;
      const places = cell.includes('.') ? cell.split('.')[1]!.length : 0;
      expect(rest.toFixed(places)).toBe(Number(cell).toFixed(places));
      expect(rest).toBeGreaterThan(0);
    }
    // The first land's is the sentence's first number and the last land's is that less the whole drop.
    expect(lordKit(f.data, lands[0]!).restS).toBe(start);
    expect(lordKit(f.data, lands[lands.length - 1]!).restS).toBeCloseTo(start - drop, 12);
  });

  it('the gates: the health a phase ends at is the share of the bar the plan names for that gate (l.38)', () => {
    // "Put two notches on one bar at `lord_three_phase_gate_first_share` = two thirds and
    // `lord_three_phase_gate_second_share` = one third of maximum health remaining."
    const words = takeWords(SHARED_PHASES, 'Phases', '`lord_three_phase_gate_first_share` = (\\w+) (\\w+) and `lord_three_phase_gate_second_share` = (\\w+) (\\w+) of maximum health remaining');
    const PARTS: Record<string, string> = { thirds: 'three', third: 'three' };
    const share = (count: string, part: string): number => countWord(count) / countWord(PARTS[part]!);
    const whole = lordHealth(f.data, f.state.meta.level.land, f.state.meta.level.level);
    expect(whole).toBeGreaterThan(0);
    expect(gateHealth(whole, 1, kit.phases)).toBeCloseTo(whole * share(words[0]!, words[1]!), 9);
    expect(gateHealth(whole, 2, kit.phases)).toBeCloseTo(whole * share(words[2]!, words[3]!), 9);
    // The last phase ends at nothing, and a fight of another count of phases has no gate the plan names.
    expect(gateHealth(whole, kit.phases, kit.phases)).toBe(0);
    expect(() => gateHealth(whole, 1, kit.phases + 1)).toThrow(/gates of a lord/);
  });
});

describe("the data's attack cards (DV15) and the lords' reads, for the lords of lands 1 to 4", () => {
  const CLASS = /\b(Graze|Hit|Heavy|Crushing)\b/;
  it("a card's class is the first class word of its Strike on the plan's own line; its tell and its plain recovery are the attack card's", () => {
    const all = new Set<string>();
    for (const land of [1, 2, 3, 4]) {
      const headings = lordSection(f.data, land).cardHeading;
      for (const heading of Object.values(headings)) {
        all.add(heading);
        const card = attackCard('lords', heading);
        // The plan's line, read here by its words: the class the Strike names first, or none.
        const strike = planCard(heading)['Strike']?.text ?? '';
        expect(classOf(heading), heading).toBe(CLASS.exec(strike)?.[1] ?? null);
        expect(classOf(heading), heading).toBe(card.strikeClass);
        expect(timesOf(heading).tellS, heading).toBe(card.tell_s);
        expect(timesOf(heading).recoveryS, heading).toBe(card.recovery_s);
      }
    }
    // Every card of the four is a card of the data's set, once.
    expect(all.size).toBeGreaterThan(0);
    expect(attackCardsOf('lords').filter((c) => all.has(c.card))).toHaveLength(all.size);
  });
});

describe("Castellan Vane's section, against the plan", () => {
  const heading = 'Borderland Keep: Castellan Vane';

  it('his fight order, his fallback and his signature are the words of his Fight order', () => {
    const words = takeWords(heading, 'Fight order', '^I: ([^.]+)\\. II: ([^.]+)\\. III: ([^.]+)\\. Plain fallback: (\\w+)\\. Signature: (\\w+)\\.');
    expect(section.order.map((p) => p.join(', '))).toEqual(words.slice(0, 3));
    expect(section.fallback).toBe(words[3]);
    expect(section.signature).toBe(words[4]);
    expect(section.order).toHaveLength(kit.phases);
  });

  it('a lord resets at a gate where his Fight order says "Reset in the ...", and only there; Vane does, in the gate-side half (l.54)', () => {
    const lords = levels.filter((l) => l.lord);
    expect(lords.length).toBeGreaterThan(0);
    let resetting = 0;
    for (const l of lords) {
      const s = lordSection(f.data, l.number);
      const said = /\bReset in the ([\w-]+ half)\b/.exec(planCard(s.heading)['Fight order']!.text);
      expect(s.resets, s.name).toBe(said !== null);
      // The view carries the plan's own words of where (DV19).
      expect(lordFightOfLand(l.code!).reset, s.name).toBe(said ? said[1] : null);
      if (said) resetting += 1;
    }
    expect(resetting).toBeGreaterThan(0);
    expect(section.resets).toBe(true);
  });

  it('his mount and the land he opens are the ones his Death and reward names', () => {
    const [mount, picture, land] = takeWords(heading, 'Death and reward', 'First clear: (.+?) \\((MO[\\d-]+)\\) and ([^.]+)\\.');
    const stable = f.data.tables.catalogue['Stable']!;
    expect(stable.items[section.mount!]!['Shown name']!.raw).toBe(mount);
    expect(stable.items[section.mount!]!['Picture']!.raw).toBe(picture);
    expect(f.data.tables.levels.find((l) => l.number === section.opensLand)!.name).toBe(land);
    expect(section.opensLand).toBe(section.land + 1);
  });

  it('his helpers: the regular, the cap and the post-call rest of his Helpers line', () => {
    const lord = lordOf(f.ctx, 1);
    const [name, cap] = takeWords(heading, 'Helpers', '^\\w+ base (.+?)s, cap (\\w+);');
    expect(lord.helpers!.name).toBe(name);
    expect(['none', 'one', 'two', 'three'][lord.helpers!.cap]).toBe(cap);
    expect(lord.helpers!.postCallRestS).toBe(take(heading, 'Helpers', 'Post-call rest: NUM s')[0]);
  });
});

describe("Castellan Vane's cards, against the plan", () => {
  it('V1 Gate Sweep', () => {
    expect(named(h['V1']!, 'When', 'within_L')).toBe(take(h['V1']!, 'When', '^Rider within NUM L')[0]);
    expect(timesOf(h['V1']!).tellS).toBe(take(h['V1']!, 'Tell', '^Cone, NUM s')[0]);
    const [strikeS, angle, reach] = take(h['V1']!, 'Strike', '^NUM s, Heavy\\. The blade crosses a NUM-degree fan out to NUM L');
    expect(named(h['V1']!, 'Strike', 'duration_s')).toBe(strikeS);
    expect(named(h['V1']!, 'Strike', 'angle_deg')).toBe(angle);
    expect(named(h['V1']!, 'Strike', 'to_L')).toBe(reach);
    expect(classOf(h['V1']!)).toBe('Heavy');
    expect(timesOf(h['V1']!).recoveryS).toBe(take(h['V1']!, 'Recovery', '^NUM s\\.')[0]);
    expect(timesOf(h['V1']!).openS).toBeNull();
  });

  it('V2 Gate Thrust', () => {
    expect(timesOf(h['V2']!).tellS).toBe(take(h['V2']!, 'Tell', '^Charge lane, NUM s')[0]);
    const [strikeS, wide, long] = take(h['V2']!, 'Strike', '^NUM s, Hit\\. A NUM L wide, NUM L long lane');
    expect(named(h['V2']!, 'Strike', 'duration_s')).toBe(strikeS);
    expect(named(h['V2']!, 'Strike', 'wide_L')).toBe(wide);
    expect(named(h['V2']!, 'Strike', 'long_L')).toBe(long);
    expect(classOf(h['V2']!)).toBe('Hit');
    const [plain, open] = take(h['V2']!, 'Recovery', '^NUM s plain, NUM s open');
    expect(timesOf(h['V2']!).recoveryS).toBe(plain);
    expect(timesOf(h['V2']!).openS).toBe(open);
  });

  it('V3 Pike Wall', () => {
    expect(measure(h['V3']!, 'When', 'L', PLACE.FIRST)).toBe(take(h['V3']!, 'When', 'leaving a NUM L gap at the center')[0]);
    expect(measureCount(h['V3']!, 'When', 'L')).toBe(1);
    expect(timesOf(h['V3']!).tellS).toBe(take(h['V3']!, 'Tell', 'in two segments, NUM s')[0]);
    const [strikeS, stampS, wide] = take(h['V3']!, 'Strike', '^NUM s, Heavy once at NUM s when the pike tips breach inside the two NUM L wide segments');
    expect(named(h['V3']!, 'Strike', 'duration_s')).toBe(strikeS);
    expect(named(h['V3']!, 'Keys', 'time_s')).toBe(stampS);
    expect(named(h['V3']!, 'Keys', 'time_s')).toBe(take(h['V3']!, 'Keys', 'At NUM s: first pike tip')[0]);
    expect(named(h['V3']!, 'Strike', 'wide_L')).toBe(wide);
    expect(classOf(h['V3']!)).toBe('Heavy');
    expect(timesOf(h['V3']!).recoveryS).toBe(take(h['V3']!, 'Recovery', '^NUM s\\.')[0]);
    expect(timesOf(h['V3']!).openS).toBeNull();
  });

  it('V4 Last Gate', () => {
    expect(named(h['V4']!, 'When', 'to_L')).toBe(take(h['V4']!, 'When', 'Set endpoint to NUM L or the first rim stop')[0]);
    expect(timesOf(h['V4']!).tellS).toBe(take(h['V4']!, 'Tell', '^Charge lane, NUM s')[0]);
    const [most, wide, paceL, paceS] = take(h['V4']!, 'Strike', '^Up to NUM s, Crushing\\. He bursts down the NUM L wide lane at a fixed attack pace of NUM L per NUM s');
    expect(named(h['V4']!, 'Strike', 'wide_L')).toBe(wide);
    expect(measure(h['V4']!, 'Strike', 'L', PLACE.SECOND)).toBe(paceL);
    expect(measure(h['V4']!, 'Strike', 's', PLACE.SECOND)).toBe(paceS);
    // The longest strike is the card's reach at its pace.
    expect(named(h['V4']!, 'When', 'to_L') / (paceL! / paceS!)).toBeCloseTo(most!);
    expect(classOf(h['V4']!)).toBe('Crushing');
    const [plain, open] = take(h['V4']!, 'Recovery', '^NUM s plain, NUM s open');
    expect(timesOf(h['V4']!).recoveryS).toBe(plain);
    expect(timesOf(h['V4']!).openS).toBe(open);
  });

  it('V5 Banner Reversal', () => {
    expect(named(h['V5']!, 'When', 'within_L')).toBe(take(h['V5']!, 'When', '^Rider within NUM L')[0]);
    expect(timesOf(h['V5']!).tellS).toBe(take(h['V5']!, 'Tell', '^Cone, NUM s')[0]);
    const [strikeS, angle, reach] = take(h['V5']!, 'Strike', '^NUM s, Heavy\\. The hook sweeps back across a NUM-degree fan out to NUM L');
    expect(named(h['V5']!, 'Strike', 'duration_s')).toBe(strikeS);
    expect(named(h['V5']!, 'Strike', 'angle_deg')).toBe(angle);
    expect(named(h['V5']!, 'Strike', 'to_L')).toBe(reach);
    expect(classOf(h['V5']!)).toBe('Heavy');
    expect(timesOf(h['V5']!).recoveryS).toBe(take(h['V5']!, 'Recovery', '^NUM s\\.')[0]);
    expect(timesOf(h['V5']!).openS).toBeNull();
  });

  it('V6 To the Gate', () => {
    expect(measure(h['V6']!, 'When', 'L', PLACE.FIRST)).toBe(take(h['V6']!, 'When', 'the two arena points NUM L left and right')[0]);
    expect(measureCount(h['V6']!, 'When', 'L')).toBe(1);
    const [radius, tellS] = take(h['V6']!, 'Tell', '^Two neutral spawn marks of radius NUM L \\(.*\\), NUM s\\.');
    expect(named(h['V6']!, 'Tell', 'radius_L')).toBe(radius);
    expect(timesOf(h['V6']!).tellS).toBe(tellS);
    expect(named(h['V6']!, 'Strike', 'duration_s')).toBe(take(h['V6']!, 'Strike', '^NUM s\\. The rammers step out')[0]);
    expect(classOf(h['V6']!)).toBeNull();
    expect(timesOf(h['V6']!).recoveryS).toBe(take(h['V6']!, 'Recovery', '^NUM s\\.')[0]);
  });

  it("the loop of each phase adds up to the table's loop seconds, with the rider in range", () => {
    const lord = lordOf(f.ctx, 1);
    const printed = loopSeconds(1);
    section.order.forEach((slots, p) => {
      let sum = 0;
      slots.forEach((code, i) => {
        const card = lord.cards[code]!;
        const last = i === slots.length - 1;
        const open = card.openS !== null && (last || code === section.signature);
        const strikeS = code === 'V4' ? take(h['V4']!, 'Strike', '^Up to NUM s')[0]! : named(h[code]!, 'Strike', 'duration_s');
        const rest = card.call ? lord.helpers!.postCallRestS : kit.restS;
        sum += card.tellS + strikeS + (open ? card.openS! : card.recoveryS) + rest;
      });
      // The table prints hundredths of a second.
      expect(sum).toBeCloseTo(printed[p]!, 2);
    });
  });
});
