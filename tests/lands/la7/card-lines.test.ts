// The figures the land's card writes with a unit in its lines outside the tables, against their owners
// (game-plan/boss-cards/LA7-gloaming-glade.md l.13: "The role kits in `game-plan/ENEMIES-bosses.md` section 2
// own every number: tell seconds, sizes in L, damage class, setting names. A card restates a number only in
// the Overrides column, with the setting and the new value, or in its signature, which names its own
// settings.").
//
// WHY THIS FILE: the card writes figures with a unit in the lines of its head and of its bodies ("0.586 s in
// land 7", "the tell less 0.3 s at 4.0 L/s", "1.5 L across", "inside 2.5 L", "the 1.2 L line", "3.0 L behind
// the horse at Run (3.2 L/s)"), and ./card-said-again.test.ts reads the tables and the giants' lines of
// attacks, ./card-names.test.ts the pairs "`name` = value". MEASURED on a copy of the tree, before this file
// stood: the 69 such figures of the lines outside those all raised by one at once, and the 54 test files run
// that open a boss card or hold this card's lines (named in the record, work/reports/land-7.md): six failed
// by a test, on the five lines of the head named in ELSEWHERE below and on "at 15 s" of the Horse-Thief's
// helpers (./card-counts.test.ts); nothing fell on l.29, on l.30 or on any other figure of a body's lines.
// With this file, each change alone: 46 of the 69 fail here, the 23 others are the nine of the five lines of
// the head, "at 15 s", and the 13 named under NOT HELD.
//
// WHAT IS HELD:
//   (A) EVERY FIGURE SAID IS ITS OWNER'S (37 sayings, 46 figures and the land's number): the head's rest of
//       the land and its reach (the frame's kit: the margin, the knight's riding speed); the Boggart's stone,
//       lee strip, clear floor, extra open time and least distance (the data's `boggart.*`, the frame's way
//       out); the Courtier's Fall Back (the kit's within and leap), her arch's exit, mouth, pass, grace and
//       wilt (the data's `courtier.arch_*`); the Herald's recovery after the call (the kit's) and the gap of
//       its stilts; the Horse-Thief's shadow, its head and its time (the data's `horsethief.shadow_*`), Run
//       and the knight's speed (the kits'); the Glamour's appear and step in the Hounds' and the giant's
//       lines (glamourMeasures); a body's "about ... L across" (twice the hurt radius of its role's kit).
//       What the card works out is worked out here from the owners and typed nowhere: "wider than the stone
//       on each side" is half of the strip less the stone; "closes on it at" is the knight's speed less Run;
//       "within ... L of the head" is that gain over the shadow's time.
//   (B) NONE GOES UNREAD: every figure with a unit (L, L/s, s, degrees, times) in a line of the head or of a
//       body that is no row of a table, no giant's line of attacks and no value of a pair stands in a saying
//       of (A), in a line another file of the land holds (ELSEWHERE), in a "- Look:" line, or in a saying of
//       LISTED, met as often as said. A figure the card says anew fails here until it is held or listed.
//
// PICKS of this file, each the reading easiest to undo (one getter):
//   PICK 1 (card l.43, l.99, l.127, l.183 "fade(s) over 1.0 s"; l.19 "Deaths follow ... section 1 of the
//       bosses file"; game-plan/ENEMIES-bosses.md l.223 "then the body falls and fades in 1.0 s"): the fade
//       of a death's fourth key is read as the bosses file's fall and fade, `boss_death_fall_s`. The plan
//       names no other time of a death's fade.
//   PICK 2 (card l.35, l.63, l.91, l.119, l.147, l.175 "boss size, about 1.6 L across"; l.18): a body's
//       breadth is twice the hurt radius of its role's kit, the reading ./boss-size.test.ts takes of l.18.
//
// NOT HELD, each said in LISTED or skipped by name: the heights and the Moth's wingspan of the "- Picture:"
// lines (seven figures) and the six of the Boggart's "- Look:" (the stone as a box): sizes of the painting,
// no setting names them, and no painted look of this land is judged before the look sample is approved;
// "against the mounted knight's 1 L" of l.18 (the unit itself, game-plan/SPINE.md l.120; MEASURED live in the
// five files of ELSEWHERE too); that the rules ride by these figures (the signatures' own files); the
// figures of the pictures' table and of the decision records; the other lands' cards.
//
// No number of the game is typed: every figure is read off the card's words and held to a kit or a name.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { SettingName } from '../../../src/data/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { runnerKit } from '../../../src/sim/boss/runner';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { glamourMeasures } from '../../../src/sim/enemies/glamour';
import { data } from '../../sim/integration/bed';
import { LA7_READ_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_READ_MS, hookTimeout: LA7_READ_MS });

const root = join(__dirname, '..', '..', '..');
const CARD = readFileSync(join(root, 'game-plan', 'boss-cards', 'LA7-gloaming-glade.md'), 'utf8').split('\n');

const FRAME = kitOf(data, land.number);
const MARKS = marksmanKit(data, land.number);
const BOMB = bombardierKit(data, land.number);
const SKY = skylordKit(data, land.number);
const WAR = warlordKit(data, land.number);
const RUN = runnerKit(data, land.number);

/** The digits a figure is held to: a difference and a product of the kits' numbers are floats. */
const CLOSE = 9;
/** The two sides of a strip and the two radii of a breadth: the language's, no number of the game. */
const SIDES = ['one side', 'the other'];
const half = (x: number): number => x / SIDES.length;
/** PICK 2 of the head: a body's breadth is twice its hurt radius. */
const across = (radius: number): number => radius * SIDES.length;

const named = (name: SettingName) => (): number => data.number(name);
const STONE = named('boggart.stone_across_L');
const LEE = named('boggart.lee_width_L');
const EXIT = named('courtier.arch_exit_behind_L');
const SHADOW_L = named('horsethief.shadow_length_L');
const SHADOW_S = named('horsethief.shadow_s');
/** PICK 1 of the head: the fade of a death is the bosses file's fall and fade. */
const FALL = named('boss_death_fall_s');
const within = (): number => MARKS.fallback.withinL;
const margin = (): number => FRAME.reachMarginS;
const gain = (): number => FRAME.rideLs - RUN.runLs;

/** A line of the card outside its tables: its number, the body it stands under ('' for the head) and its words. */
interface Line {
  line: number;
  body: string;
  text: string;
}

/** The body of the card's head, before the first body's heading. */
const HEAD = '';
/** The heading the bodies end at. */
const PICTURES = '## Pictures this land still needs';

/** Every line of the head and of the bodies that is no row of a table. */
const LINES: Line[] = (() => {
  const out: Line[] = [];
  let body = HEAD;
  const end = CARD.indexOf(PICTURES);
  CARD.slice(0, end).forEach((text, i) => {
    if (text.startsWith('## ')) body = text.slice('## '.length).replace(/ \(.*$/, '');
    if (!text.startsWith('|')) out.push({ line: i + 1, body, text });
  });
  return out;
})();

/** One saying of the card: the body, the words its line begins with, its words with a group a figure, and the owners. */
interface Said {
  body: string;
  begins: string;
  words: RegExp;
  is: readonly (() => number)[];
}

const say = (body: string, begins: string, words: RegExp, ...is: (() => number)[]): Said => ({ body, begins, words, is });

const BOGGART = 'Briar Boggart';
const COURTIER = 'Lantern Courtier';
const DUCHESS = 'Spore Duchess';
const MOTH = 'Death\'s-Head Moth';
const HERALD = 'Hollow Herald';
const THIEF = 'Hob Horse-Thief';
const HOUND = 'Giant Gloam Hound';

const SAID: Said[] = [
  say(HEAD, '- Less rest:', /\(lead ruling LR64\): ([\d.]+) s in land (\d+) \(LR81\)/, () => FRAME.restS, () => land.number),
  say(HEAD, '- Never unfair:', /a safe place reachable in the tell less ([\d.]+) s at ([\d.]+) L\/s, by a clear path/, margin, () => FRAME.rideLs),

  say(BOGGART, '- Picture:', /Size: boss size, about ([\d.]+) L across the shoulders/, () => across(FRAME.breaker.hurtR)),
  say(BOGGART, '- Death:', /drifting spores that fade over ([\d.]+) s,/, FALL),
  say(BOGGART, '- Sees:', /stands upright in the moss, solid, ([\d.]+) L across, with its double spiral glinting/, STONE),
  say(BOGGART, '- Sees:', /\(never narrower than `boss_safe_gap_L`\), ([\d.]+) L wider than the stone on each side/, () => half(LEE() - STONE())),
  say(BOGGART, '- Sees:', /so the clear floor the player sees, ([\d.]+) L, lies inside the stone's own outline/, () => FRAME.wayOutClearL),
  say(BOGGART, '- Sees:', /shown only when the stone stands where the full ([\d.]+) L width is clear to the ring wall/, LEE),
  say(BOGGART, '- Sees:', /the knight can reach it by a clear path in the tell less ([\d.]+) s\.$/, margin),
  say(BOGGART, '- Can do:', /Riding the strip earns ([\d.]+) s of extra open time before the normal opening/, named('boggart.tantrum_open_s')),
  say(BOGGART, '- Never:', /If the stone stands within ([\d.]+) L of the Boggart when the Quake starts, or the strip would be narrower than ([\d.]+) L or cut by the ring wall/, named('boggart.stone_min_from_L'), LEE),

  say(COURTIER, '- Picture:', /Size: boss size, about ([\d.]+) L across with the gown spread/, () => across(MARKS.hurtR)),
  say(COURTIER, '- Sees:', /when the rider closes inside ([\d.]+) L, she Falls Back/, within),
  say(COURTIER, '- Sees:', /a thin neutral silver outline of a standing arch ([\d.]+) L away/, () => MARKS.fallback.leapL),
  say(COURTIER, '- Happens:', /his exit point, ([\d.]+) L behind her, is drawn as a small silver hoof-mark/, EXIT),
  say(COURTIER, '- Happens:', /rides into the near arch's mouth \(within ([\d.]+) L of its centre\) while it stands/, named('courtier.arch_mouth_L')),
  say(COURTIER, '- Happens:', /he comes out of the far arch ([\d.]+) s later, ([\d.]+) L behind her\. She is caught/, named('courtier.arch_pass_s'), EXIT),
  say(COURTIER, '- Can do:', /chase her into the inside of ([\d.]+) L, and when she slips away/, within),
  say(COURTIER, '- Never:', /on his exact exit point ([\d.]+) L behind her and the whole footprint he arrives in/, EXIT),
  say(COURTIER, '- Never:', /or would go live inside his ([\d.]+) s grace/, named('courtier.arch_arrival_grace_s')),
  say(COURTIER, '- Never:', /the near arch wilts shut in front of him \(([\d.]+) s, with `vine_arch_wilt`\)/, named('courtier.arch_wilt_s')),

  say(DUCHESS, '- Picture:', /Size: boss size, about ([\d.]+) L across the skirts/, () => across(BOMB.hurtR)),
  say(DUCHESS, '- Death:', /a short ochre spore cloud that fades over ([\d.]+) s,/, FALL),

  say(MOTH, '- Picture:', /Size: boss size; the body is about ([\d.]+) L long/, () => across(SKY.hurtR)),
  say(MOTH, '- Death:', /a short cloud of grey and cream scales that fades over ([\d.]+) s\./, FALL),

  say(HERALD, '- Picture:', /Size: boss size across \(about ([\d.]+) L\), but stilt-tall/, () => across(WAR.hurtR)),
  say(HERALD, '- Sees:', /and the ([\d.]+) s recovery after the call, the Herald stands with its stilts planted wide/, () => WAR.call.recoveryS),
  say(HERALD, '- Happens:', /when his ground pivot passes over the ([\d.]+) L line between the feet/, named('herald.stilt_gap_L')),

  say(THIEF, '- Picture:', /Size: boss size, about ([\d.]+) L long for the horse/, () => across(RUN.hurtR)),
  say(THIEF, '- Painted apart:', /its own layer on the moss, so it can stretch to ([\d.]+) L and snap back/, SHADOW_L),
  say(THIEF, '- Death:', /a short splash of dark water and weed that fades over ([\d.]+) s,/, FALL),
  say(THIEF, '- Sees:', /its head, the last ([\d.]+) L, is the shadow of the Hob's own head and ears/, named('horsethief.shadow_head_L')),
  say(THIEF, '- Happens:', /the shadow shrinks back at the end of the ([\d.]+) s and nothing else happens/, SHADOW_S),
  say(
    THIEF, '- Can do:',
    /The head of the shadow runs ([\d.]+) L behind the horse at Run \(([\d.]+) L\/s\), so a knight at full speed \(([\d.]+) L\/s\) closes on it at ([\d.]+) L\/s\. A knight within ([\d.]+) L of the head when it stretches reaches it inside the ([\d.]+) s\./,
    SHADOW_L, () => RUN.runLs, () => FRAME.rideLs, gain, () => gain() * SHADOW_S(), SHADOW_S,
  ),
  say(THIEF, '- Helpers and the land rule:', /a shadowless teal-white copy threads in over ([\d.]+) s beside it\. When the hound's authored attack comes due while the copy stands, the hound takes a ([\d.]+) s step to the copy's place/, () => glamourMeasures().appear, () => glamourMeasures().step),

  say(HOUND, '- Land rule', /a shadowless teal-white copy threads in over ([\d.]+) s beside it, at the card's offset for its body size/, () => glamourMeasures().appear),
  say(HOUND, '- Land rule', /the giant takes a ([\d.]+) s step to the copy's place/, () => glamourMeasures().step),
];

/**
 * The lines another file of the land holds, by the words each begins with, in the head: their figures are
 * read there and not here.
 */
const ELSEWHERE: { begins: string; by: string }[] = [
  { begins: '- Key poses follow LR39:', by: './key-poses.test.ts' },
  { begins: '- The first loop of a boss\'s first fight in a run', by: './first-fight.test.ts' },
  { begins: '- Size: every boss and giant is boss size', by: './boss-size.test.ts' },
  { begins: '- Deaths follow the house rule:', by: './death-chest.test.ts' },
  { begins: '- The shared attack rules', by: './shared-rules.test.ts' },
];

/**
 * The sayings that hold a figure with a unit and are not held here: the words as the card writes them, the
 * body, how often they stand in its lines, and why (NOT HELD by anything but the last, which its own file holds).
 */
const LISTED: { body: string; words: RegExp; times: number; why: string }[] = [
  { body: BOGGART, words: /and [\d.]+ L tall when it straightens, hunched to [\d.]+ L most of the time/, times: 1, why: 'a height: the painting\'s, no setting names it' },
  { body: COURTIER, words: /gown spread, [\d.]+ L tall, slender/, times: 1, why: 'a height: the painting\'s' },
  { body: DUCHESS, words: /and [\d.]+ L tall with her cap/, times: 1, why: 'a height: the painting\'s' },
  { body: MOTH, words: /and the wingspan about [\d.]+ L, wider than a cart/, times: 1, why: 'a span of wings: the painting\'s' },
  { body: HERALD, words: /about [\d.]+ L to the top of the head and [\d.]+ L to the top of the standard/, times: 1, why: 'two heights: the painting\'s' },
  { body: THIEF, words: /at ([\d.]+) s it lets loose \d+ Gloam Hounds/, times: 1, why: 'held by ./card-counts.test.ts with its count' },
];
/** The lines of a body's look: the painting's own sizes (the Boggart's stone as a box), held to nothing. */
const LOOK = '- Look:';

/** The one line of the card a saying stands in. */
function lineOf(s: { body: string; begins: string }): Line {
  const found = LINES.filter((l) => l.body === s.body && l.text.startsWith(s.begins));
  expect(found.length, `the lines of the card under "${s.body}" that begin "${s.begins}"`).toBe(1);
  return found[0]!;
}

/** The one match of a saying's words in its line. */
function matchOf(s: Said): { place: Line; hit: RegExpExecArray } {
  const place = lineOf(s);
  const hits = [...place.text.matchAll(new RegExp(s.words.source, 'g'))];
  expect(hits.length, `l.${place.line} (${s.body}, ${s.begins}) says ${s.words.source}`).toBe(1);
  return { place, hit: hits[0]! as RegExpExecArray };
}

/** A figure with a unit: a length, a time, a pace, an angle, a ratio. */
const FIGURE = /(?<![\w.])\d+(?:\.\d+)?\s?(?:L\/s|L|s|degrees?|times)(?![A-Za-z])/g;
/** The value of a pair "`name` = value" (./card-names.test.ts holds those). */
const PAIR = /`[A-Za-z0-9_.]+` = $/;
/** The giants' two lines of attacks (./card-said-again.test.ts holds those). */
const GIANT_LINES = ['- Attacks inherited:', '- Giant-only move:'];

describe('the land\'s card: the figures its lines write with a unit outside the tables (card l.13)', () => {
  it('the lines are read: the head and nine bodies, and every kit of the land is made', () => {
    const bodies = new Set(LINES.map((l) => l.body));
    for (const s of SAID) expect(bodies.has(s.body), s.body).toBe(true);
    expect(bodies.has(HEAD)).toBe(true);
    expect(CARD.indexOf(PICTURES), 'the heading the bodies end at').toBeGreaterThan(0);
    for (const kit of [MARKS, BOMB, SKY, WAR, RUN]) expect(kit.hurtR, 'a kit of the land is made').toBeGreaterThan(0);
  });

  describe('(A) every figure said is its owner\'s', () => {
    for (const s of SAID) {
      it(`${s.body === HEAD ? 'the head' : s.body}, ${s.begins.replace(/^- |:$/g, '')}: ${s.words.source}`, () => {
        const { place, hit } = matchOf(s);
        const said = hit.slice(1).map(Number);
        expect(said.length, `figures of l.${place.line}`).toBe(s.is.length);
        said.forEach((figure, at) => {
          expect(Number.isFinite(figure), `l.${place.line} figure ${at + 1}`).toBe(true);
          expect(figure, `l.${place.line} "${hit[0]}", figure ${at + 1}, against its owner`).toBeCloseTo(s.is[at]!(), CLOSE);
        });
      });
    }
  });

  it('(B) no figure with a unit stands in a line outside the tables that is not held here, held by its own file, or listed', () => {
    const held = new Map<Line, [number, number][]>();
    const take = (place: Line, from: number, to: number): void => { held.set(place, [...(held.get(place) ?? []), [from, to]]); };
    for (const s of SAID) {
      const { place, hit } = matchOf(s);
      take(place, hit.index, hit.index + hit[0].length);
    }
    for (const n of LISTED) {
      let met = 0;
      for (const place of LINES.filter((l) => l.body === n.body)) {
        for (const m of place.text.matchAll(new RegExp(n.words.source, 'g'))) {
          met++;
          take(place, m.index, m.index + m[0].length);
        }
      }
      expect(met, `${n.body}: ${n.words.source} (${n.why})`).toBe(n.times);
    }
    const whole = new Set<Line>(ELSEWHERE.map((e) => lineOf({ body: HEAD, begins: e.begins })));
    const unread: string[] = [];
    let figures = 0;
    for (const place of LINES) {
      if (whole.has(place) || place.text.startsWith(LOOK) || GIANT_LINES.some((g) => place.text.startsWith(g))) continue;
      for (const m of place.text.matchAll(FIGURE)) {
        if (PAIR.test(place.text.slice(0, m.index))) continue;
        figures++;
        const inside = (held.get(place) ?? []).some(([from, to]) => m.index >= from && m.index + m[0].length <= to);
        if (!inside) unread.push(`l.${place.line} ${place.body}: "${m[0]}" in "${place.text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 20)}"`);
      }
    }
    expect(figures, 'figures with a unit found').toBeGreaterThanOrEqual(SAID.length);
    expect(unread).toEqual([]);
  });
});
