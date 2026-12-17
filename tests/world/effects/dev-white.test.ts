// THE WHITE OF A HIT FOE AT A SHARE OF ITSELF, A WORD OF THE STILLS TOOL FOR A MEASURE ALONE (src/world/effects/dev/white.ts; dev.ts,
// calmKinds, the how `white@<share>`; still.mjs, `--calm enemy:white@<share>`). WHY: row O2983 (b), the lead's fx187 of Dec 13, 2026,
// 11:03 AM MT, (4)(a): "The search from the top down by your tool word, on the same 180 steps: the highest share at which the second reads
// under 0.8 with the three sweeps out. The tool word turns no look, a failing test first"; (4)(c): "the whole shape of a regular and of an
// elite in the colour of kit text 047, its length and its count under on as they are; ONLY its strength under on moves. The softer pulse
// of a boss, a lord and a giant, reduced and off are not turned and not made worse". The tool had no such word (dev.ts, CALM_HOWS:
// reduced, off, mute, noflash), so the search could not be run.
//
// WHAT THIS FILE PROVES AND WHAT NOT: on a sink of this file's own that writes down every call, that the game's own painter of EVERY body
// of the register (the bodies builder's and the giants painter's lines, read and not edited), handed the word's sink, makes the calls it
// makes without it, one for one and in their order, and that the only calls that differ are the body's shape in the pulse's colour
// (the setting HitFlash_rgb), not added, at the share of the strength it had; that a capped form (asked of the bodies' plan at the call,
// by the form that draws now, as its painter asks it) and every body under reduced and off make the very calls they make without the word; and, by THE TOOL'S OWN TEXT (the page stands in a browser and no test of the quick
// list may start one), that the page's calmKinds takes the how. It does NOT prove a drawn still nor a measure: those are runs of the
// tool, said in the record of the row. It holds no number of the game: the shares below are this file's own.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { FLAG } from '../../../src/world/index';
import { bodyLines } from '../../../src/world/bodies/index';
import type { BodyLine } from '../../../src/world/bodies/index';
import { FLASH } from '../../../src/world/bodies/flash';
import { FLASHING_OFF, FLASHING_REDUCED, hitCapped, hitPulseRgb } from '../../../src/world/bodies/plan';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { WHITE_HOW, isHitWhite, whiteAt, whiteCall, whiteShareOf, whiteSink } from '../../../src/world/effects/dev/white';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

/** This file's own shares, none of the game's: one to try the rule at, and a second to tell a share read from a share typed. */
const SHARE = 0.5, OTHER_SHARE = 0.25;
const PULSE = hitPulseRgb();
/** A colour that is not the pulse's: the plain white a body's own frame is laid in. */
const PLAIN = 0xffffff;
const ON = settingWord('flashing');
/** The places of a call's words this file reads (src/contracts/world.ts, WorldSink.picture and shapeOf): the colour, the strength, added. */
const TINT_AT = 6, ALPHA_AT = 7, ADD_AT = 10;
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 1 });

type Call = { via: string; call: unknown[] };
/** A sink that writes every call down, with the word `shapeOf` or without it. */
function writing(flashing: string, withShape = true): { sink: WorldSink; calls: Call[] } {
  const calls: Call[] = [];
  const note = (via: string) => (...call: unknown[]): void => { calls.push({ via, call }); };
  // the words a body's painter asks of a sink without asking whether they are there (tests/world/bodies/hit-colour.test.ts hands the same): add and picture
  const sink = { now: 0, flashing, add: note('add'), picture: note('picture'), ...(withShape ? { shapeOf: note('shapeOf') } : {}) };
  return { sink: sink as unknown as WorldSink, calls };
}
const hitItem = (line: BodyLine, flags: number): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look: line.look, form: line.form, t: 0, value: 1, flags } as WorldItem);
/** The calls a painter makes of a body under a word of flashing. */
function callsOf(paint: WorldPainter, line: BodyLine, flashing: string, flags: number = FLAG.flash, withShape = true): Call[] {
  const { sink, calls } = writing(flashing, withShape);
  paint(hitItem(line, flags), sink);
  return calls;
}
const name = (line: BodyLine): string => `${line.look} as ${line.form}`;
/** The calls that differ between two lists of one length, as pairs. */
const differing = (a: Call[], b: Call[]): [Call, Call][] => a.map((c, i): [Call, Call] => [c, b[i]!]).filter(([x, y]) => JSON.stringify(x) !== JSON.stringify(y));

describe('the how white@<share>: the share it asks', () => {
  it('reads the share after the mark, and answers null to a how that is not this one', () => {
    expect(whiteShareOf(`${WHITE_HOW}${SHARE}`)).toBe(SHARE);
    expect(whiteShareOf(`${WHITE_HOW}${OTHER_SHARE}`)).toBe(OTHER_SHARE);
    expect(whiteShareOf(`${WHITE_HOW}1`)).toBe(1);
    for (const how of ['reduced', 'off', 'mute', 'noflash', '']) expect(whiteShareOf(how), how).toBeNull();
  });

  it('a how of this kind with no share over 0 and up to 1 is a fault of the asker, said', () => {
    for (const bad of ['', '0', '-0.5', '1.5', 'half', 'NaN']) expect(() => whiteShareOf(`${WHITE_HOW}${bad}`), bad).toThrow(/wants a share over 0 and up to 1/);
  });
});

describe('the rule on one call', () => {
  const shape = (colour: number, add?: boolean): unknown[] => ['part/key', 3, 4, 1, 2, 0, colour, 1, 0.5, 1, ...(add === undefined ? [] : [add])];
  const stored = (frame: string, colour: number, add?: boolean): unknown[] => [frame, 3, 4, 1, 2, 0, colour, 1, 0.5, 1, ...(add === undefined ? [] : [add])];

  it('a shape made at the draw in the pulse\'s colour, not added, is the white of a hit: laid at the share, every other word as handed', () => {
    const call = shape(PULSE);
    expect(isHitWhite('shapeOf', call, PULSE)).toBe(true);
    const out = whiteCall('shapeOf', call, SHARE, PULSE);
    expect(out).not.toBe(call);
    expect(out).toEqual(call.map((v, i) => (i === ALPHA_AT ? SHARE : v)));
    expect(whiteCall('shapeOf', call, OTHER_SHARE, PULSE)[ALPHA_AT]).toBe(OTHER_SHARE);
    expect(call[ALPHA_AT], 'the call handed is not written to').toBe(1);
  });

  it('a stored flash frame in the pulse\'s colour, not added, is the white of a hit too (the layers of a head that travels)', () => {
    for (const layer of FLASH.stored) {
      const call = stored(`part/${FLASH.prefix}${layer}key`, PULSE);
      expect(isHitWhite('picture', call, PULSE), layer).toBe(true);
      expect(whiteCall('picture', call, SHARE, PULSE)[ALPHA_AT], layer).toBe(SHARE);
    }
  });

  it('every other call is the very call handed: another colour, an added one, a plain frame, a frame named with no part', () => {
    const others: [via: 'picture' | 'shapeOf', call: unknown[]][] = [
      ['shapeOf', shape(PLAIN)],
      ['shapeOf', shape(PULSE, true)],
      ['picture', stored('part/key', PULSE)],
      ['picture', stored(`part/edge-${FLASH.prefix}key`, PULSE)],
      ['picture', stored(`part/${FLASH.prefix}key`, PLAIN)],
      ['picture', stored(`part/${FLASH.prefix}key`, PULSE, true)],
      ['picture', stored(`${FLASH.prefix}key`, PULSE)],
    ];
    for (const [via, call] of others) {
      expect(isHitWhite(via, call, PULSE), `${via} ${String(call[0])} ${String(call[TINT_AT])} ${String(call[ADD_AT])}`).toBe(false);
      expect(whiteCall(via, call, SHARE, PULSE)).toBe(call);
    }
  });
});

describe('the word\'s sink', () => {
  it('hands every call on in its order, the white at its share with Flashing on and as it is under reduced and off; a word that is no picture is the sink\'s own; no shapeOf where the sink has none', () => {
    const { sink, calls } = writing(ON);
    const out = whiteSink(sink, SHARE);
    out.picture('part/key', 3, 4, 1, 2, 0, PLAIN, 1, 0.5, 1);
    out.shapeOf!('part/key', 3, 4, 1, 2, 0, PULSE, 1, 0.5, 1);
    out.add('disc', 1, 2, 3, 3, 0, PULSE, 1);
    expect(calls.map((c) => c.via)).toEqual(['picture', 'shapeOf', 'add']);
    expect(calls[0]!.call).toEqual(['part/key', 3, 4, 1, 2, 0, PLAIN, 1, 0.5, 1]);
    expect(calls[1]!.call).toEqual(['part/key', 3, 4, 1, 2, 0, PULSE, SHARE, 0.5, 1]);
    expect(calls[2]!.call).toEqual(['disc', 1, 2, 3, 3, 0, PULSE, 1]);
    expect(out.flashing).toBe(ON);
    expect(out.now).toBe(0);
    expect(whiteSink(writing(ON, false).sink, SHARE).shapeOf).toBeUndefined();
    for (const flashing of [FLASHING_REDUCED, FLASHING_OFF]) {
      const other = writing(flashing);
      whiteSink(other.sink, SHARE).shapeOf!('part/key', 3, 4, 1, 2, 0, PULSE, 1, 0.5, 1);
      expect(other.calls[0]!.call, flashing).toEqual(['part/key', 3, 4, 1, 2, 0, PULSE, 1, 0.5, 1]);
    }
  });

  // THE KEEPER'S ROW O4474 (Dec 17, 2026). The case above asks the word's sink of a sink at a lone share, and no body of the register
  // lays an added call in the pulse's colour: so the cases stay green where `whiteSink` hands on the sink it made for another share,
  // and where the rule on a call takes an added call for the white of a hit as it goes through the sink. The cases below ask each.
  it('a sink asked again at another share lays the white at the share asked last', () => {
    const { sink, calls } = writing(ON);
    whiteSink(sink, SHARE);
    whiteSink(sink, OTHER_SHARE).shapeOf!('part/key', 3, 4, 1, 2, 0, PULSE, 1, 0.5, 1);
    expect(calls[0]!.call).toEqual(['part/key', 3, 4, 1, 2, 0, PULSE, OTHER_SHARE, 0.5, 1]);
  });

  it('an added call in the pulse\'s colour goes through the word\'s sink as it is handed', () => {
    const { sink, calls } = writing(ON);
    whiteSink(sink, SHARE).shapeOf!('part/key', 3, 4, 1, 2, 0, PULSE, 1, 0.5, 1, true);
    expect(calls[0]!.call).toEqual(['part/key', 3, 4, 1, 2, 0, PULSE, 1, 0.5, 1, true]);
  });
});

describe('the game\'s own painters under the word (every line of the register, read and not edited)', () => {
  const lines = bodyLines();

  it('the register holds bodies that lay the whole white and bodies of a capped form', () => {
    expect(lines.some((l) => hitCapped(l.form))).toBe(true);
    expect(lines.some((l) => !hitCapped(l.form))).toBe(true);
  });

  it('with Flashing on a hit body that lays the whole white makes the calls it makes without the word, one for one; only its shape in the pulse\'s colour differs, by the share', () => {
    for (const withShape of [true, false]) {
      for (const line of lines.filter((l) => !hitCapped(l.form))) {
        const game = line.painter(every), said = `${name(line)}, shapeOf ${withShape}`;
        const plain = callsOf(game, line, ON, FLAG.flash, withShape);
        for (const share of [SHARE, OTHER_SHARE]) {
          const under = callsOf(whiteAt(game, share), line, ON, FLAG.flash, withShape);
          expect(under.map((c) => c.via), said).toEqual(plain.map((c) => c.via));
          const moved = differing(plain, under);
          // a sink without the word lays no made flash (regular.ts at `one`): there the body lays no white and nothing differs
          const whites = plain.filter((c) => (c.via === 'picture' || c.via === 'shapeOf') && isHitWhite(c.via, c.call, PULSE));
          expect(moved.length, said).toBe(whites.length);
          if (withShape) expect(moved.length, said).toBeGreaterThan(0);
          for (const [was, is] of moved) {
            expect(was.call[TINT_AT], said).toBe(PULSE);
            expect(was.call[ADD_AT], said).not.toBe(true);
            expect(is.call, said).toEqual(was.call.map((v, i) => (i === ALPHA_AT ? Number(v) * share : v)));
          }
        }
        // at the whole share the word lays the white as the game does: a control
        expect(callsOf(whiteAt(game, 1), line, ON, FLAG.flash, withShape), said).toEqual(plain);
      }
    }
  });

  it('a body of a capped form (the softer pulse of a boss, a lord and a giant) makes the very calls it makes without the word', () => {
    for (const line of lines.filter((l) => hitCapped(l.form))) {
      const game = line.painter(every);
      const plain = callsOf(game, line, ON);
      expect(plain.some((c) => c.call[TINT_AT] === PULSE), `${name(line)}: its softer pulse is laid`).toBe(true);
      expect(callsOf(whiteAt(game, SHARE), line, ON), name(line)).toEqual(plain);
    }
  });

  it('under reduced and under off every body makes the very calls it makes without the word, and so does a body not hit', () => {
    for (const line of lines) {
      const game = line.painter(every), under = whiteAt(game, SHARE);
      for (const flashing of [FLASHING_REDUCED, FLASHING_OFF]) expect(callsOf(under, line, flashing), `${name(line)}, ${flashing}`).toEqual(callsOf(game, line, flashing));
      expect(callsOf(under, line, ON, 0), `${name(line)}, not hit`).toEqual(callsOf(game, line, ON, 0));
    }
  });
});

describe('the dev page and the stills tool: the how white@<share>', () => {
  const page = readFileSync('src/world/effects/dev/dev.ts', 'utf8');
  const tool = readFileSync('src/world/effects/dev/still.mjs', 'utf8');
  /** A landmark stands once in a text, or the clause fails. */
  function once(text: string, mark: string): number {
    const at = text.indexOf(mark);
    expect(at, `the text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
    expect(text.indexOf(mark, at + 1), `the text holds "${mark}" more than once`).toBe(-1);
    return at;
  }

  it('the page takes the how in calmKinds and wraps the game\'s own painter by the helper', () => {
    once(page, "from './white';");
    const says = once(page, '  calmKinds(list: string[]): string[] {');
    expect(page.slice(says, page.indexOf('\n  },', says))).toContain('whiteShareOf(how) === null');
    const wraps = once(page, 'function calmListed(): number {');
    expect(page.slice(wraps, page.indexOf('\n}\n', wraps))).toContain('sayingAs(game, whiteAt(game, white))');
  });

  it('the tool hands the words of --calm to the page as they are typed, and says the how in its own words', () => {
    once(tool, "const calm = typeof a.calm === 'string' ? a.calm.split(',').filter(Boolean) : [];");
    once(tool, 'window.effectsDev.calmKinds(l), [calm]');
    once(tool, 'enemy:white@<share>');
  });
});
