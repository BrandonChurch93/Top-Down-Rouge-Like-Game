// DO THE OTHER PAINTERS OF A BODY LAY PICTURES AT NO OPACITY FOR A BODY PAST THE END OF ITS DEATH? A MEASURE, NO CURE
// (the lead's order of Dec 7, 2026, 10:36 PM MT: "do battlement.ts, lord.ts, the giants painters and the knights
// painter lay pictures at no opacity for a body past the end of its death clip; a test in your own folder that reads
// what they lay ... nothing outside your folder touched").
// The regular painter did (dead-spent.test.ts: mended in regular.ts). This file asks the same of every OTHER line the
// game installs (src/world/bodies/index.ts, bodyLines): the lords' (lord.ts), the boss that flies (battlement.ts) and
// the big bodies' (src/world/bodies/big/, the giants' painter's). It reads no painter's clip: it hands each painter a
// dead body as the scene lists one (src/scenes/level/model.ts, layDead) on EVERY tick the scene lists it
// (src/scenes/level/bodies.ts, deadBodyListedTicks) and writes down what is laid. Two things are counted:
//   AT NO OPACITY   a picture, a made shape or a stand-in shape laid at an opacity of 0 or less, on any listed tick;
//   AFTER THE END   anything laid on a tick after the last tick on which the painter laid something that shows.
// THE KNIGHT'S PAINTER'S BODIES of the enemy (the Crossbowman, the Herald, their tougher parts) are lines of PAINTED:
// regular.ts draws them and dead-spent.test.ts holds them. His lord is drawn by lord.ts, here. The knight himself (the
// rider and the mount) is no item with `deadAt`: nothing of him is asked here.
// THE FRAMES: every key the folders of assets-src/ name in their part.json, as `<part>/<name>` (what a pack would
// hold); a frame no folder names answers null, as a pack that does not hold it would.
// A size, a tick and an id of the test's own; no number of the game.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { PAINTED, bodyLines } from '../../../src/world/bodies/index';
import { BATTLEMENT } from '../../../src/world/bodies/battlement';
import { LORDS } from '../../../src/world/bodies/lord';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import type { FrameBook, FrameFacts } from '../../../src/world/bodies/regular';
import { DEAD_ALOFT, deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The tick a body of the test died on, and the tick its stand began: the test's own. */
const DIED = 1000, STOOD = 0;
/** The test's own frame facts (a picture's size and anchor, none of the game's). */
const FACTS: FrameFacts = { wL: 1, hL: 2, ax: 0.5, ay: 0.9 };
const SRC = 'assets-src';
/** Every key a folder of assets-src/ names, as the packs name a frame. */
const HELD: ReadonlySet<string> = ((): Set<string> => {
  const held = new Set<string>([SHADOW_FRAME]);
  for (const dir of readdirSync(SRC)) {
    const file = `${SRC}/${dir}/part.json`;
    if (!existsSync(file)) continue;
    const part = JSON.parse(readFileSync(file, 'utf8')) as { part?: string; frames?: { name: string }[] };
    for (const f of part.frames ?? []) held.add(`${part.part ?? dir}/${f.name}`);
  }
  return held;
})();
const BOOK: FrameBook = (name) => (HELD.has(name) ? FACTS : null);

/** What a dead body may carry (layDead): a hit's flag, the ice's flag; that it died aloft; the tick of the blow; how a part stood. */
const FLAGS: readonly number[] = [0, FLAG.flash, FLAG.stunned, FLAG.flash | FLAG.stunned];
const STATES: readonly (string | undefined)[] = [undefined, DEAD_ALOFT];
const HITS: readonly (number | undefined)[] = [undefined, DIED];
const STANDS: readonly WorldItem['stand'][] = [undefined, { how: 'planted', since: STOOD }, { how: 'held', since: STOOD }, { how: 'lie', since: STOOD }];
/** The form of a boss's part: the one form whose dead item says a stand (src/contracts/world.ts, WorldItem.stand). */
const PART_FORM = 'part';

type Count = { cases: number; ticks: number; laid: number; shown: number; atNoOpacity: number; afterTheEnd: number; neverShown: string[]; named: string[] };
const fresh = (): Count => ({ cases: 0, ticks: 0, laid: 0, shown: 0, atNoOpacity: 0, afterTheEnd: 0, neverShown: [], named: [] });
/** How many faults a count names by their words: the test's own. */
const NAMED = 6;

/** One dead body under one painter, on every tick of `listed`: added to `into`. */
function measure(name: string, paint: WorldPainter, item: WorldItem, listed: number, into: Count): void {
  const per: { laid: number; shown: number }[] = [];
  for (let t = 0; t < listed; t++) {
    let laid = 0, shown = 0;
    const note = (frame: string, alpha: number): void => {
      laid++;
      if (alpha > 0) shown++;
      else { into.atNoOpacity++; if (into.named.length < NAMED) into.named.push(`${name}, ${t} ticks dead of ${listed} listed: ${frame} at ${alpha}`); }
    };
    const sink = withWord({ now: DIED + t, add: (shape, _x, _y, _sx, _sy, _rot, _colour, alpha) => { note(`shape ${String(shape)}`, alpha); }, picture: (frame, _x, _y, _sx, _sy, _rot, _tint, alpha) => { note(frame, alpha ?? 1); } } as WorldSink);
    paint(item, sink);
    per.push({ laid, shown });
  }
  let last = -1;
  per.forEach((p, t) => { if (p.shown > 0) last = t; });
  into.cases++;
  into.ticks += per.length;
  for (const [t, p] of per.entries()) {
    into.laid += p.laid;
    into.shown += p.shown;
    if (t > last && p.laid > 0) { into.afterTheEnd += p.laid; if (into.named.length < NAMED) into.named.push(`${name}: ${p.laid} laid ${t} ticks dead, after the last tick it showed (${last})`); }
  }
  if (last < 0) into.neverShown.push(name);
}

const dead = (look: string, form: string, over: Partial<WorldItem>): WorldItem => ({ kind: 'enemy', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: 1, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, speed: 0, deadAt: DIED, ...over } as WorldItem);

/** The file a line's painter is made in, by the registers of that file. */
const OWNERS = ['lord.ts', 'battlement.ts', 'big/'] as const;
type Owner = (typeof OWNERS)[number];
const ownerOf = (look: string): Owner => (LORDS.some((l) => l.id === look) ? 'lord.ts' : look === BATTLEMENT.id ? 'battlement.ts' : 'big/');
/** Every line the game installs that regular.ts does not draw. */
const OTHERS = bodyLines().filter((line) => !PAINTED.some((p) => p.id === line.look && p.forms.includes(line.form)));

/** The count of one file's lines, every case of every line. */
function countOf(owner: Owner): Count & { lines: number } {
  const into = fresh();
  const lines = OTHERS.filter((l) => ownerOf(l.look) === owner);
  for (const line of lines) {
    const paint = line.painter(BOOK), listed = deadBodyListedTicks(line.form as Parameters<typeof deadBodyListedTicks>[0]);
    for (const flags of FLAGS) for (const state of STATES) for (const hitAt of HITS) for (const stand of line.form === PART_FORM ? STANDS : [undefined]) {
      const over: Partial<WorldItem> = { flags, ...(state === undefined ? {} : { state }), ...(hitAt === undefined ? {} : { hitAt }), ...(stand === undefined ? {} : { stand }) };
      measure(`${line.look} as ${line.form}, flags ${flags}${state === undefined ? '' : `, ${state}`}${hitAt === undefined ? '' : ', hit on the tick it died'}${stand === undefined ? '' : `, ${stand.how}`}`, paint, dead(line.look, line.form, over), listed, into);
    }
  }
  return { ...into, lines: lines.length };
}

describe('THE OTHER PAINTERS OF A BODY AND A SPENT DEATH: a measure (lord.ts, battlement.ts, src/world/bodies/big/)', () => {
  it('THE MEASURE CAN FALL: a painter of the test\'s own that lays its key at no opacity once its death is spent is counted, both ways', () => {
    const ENDS = 3, LISTED = 5;
    const made: WorldPainter = (item, sink) => { sink.picture('made/death-1', item.x, item.y, 1, 1, 0, 0, (sink.now ?? 0) - (item.deadAt ?? 0) < ENDS ? 1 : 0); };
    const into = fresh();
    measure('the made body', made, dead('made', 'regular', {}), LISTED, into);
    expect({ ticks: into.ticks, laid: into.laid, shown: into.shown, atNoOpacity: into.atNoOpacity, afterTheEnd: into.afterTheEnd }).toEqual({ ticks: LISTED, laid: LISTED, shown: ENDS, atNoOpacity: LISTED - ENDS, afterTheEnd: LISTED - ENDS });
    // and one that returns at its end is counted clean
    const clean: WorldPainter = (item, sink) => { if ((sink.now ?? 0) - (item.deadAt ?? 0) < ENDS) sink.picture('made/death-1', item.x, item.y, 1, 1, 0, 0, 1); };
    const none = fresh();
    measure('the clean body', clean, dead('made', 'regular', {}), LISTED, none);
    expect({ laid: none.laid, atNoOpacity: none.atNoOpacity, afterTheEnd: none.afterTheEnd, neverShown: none.neverShown }).toEqual({ laid: ENDS, atNoOpacity: 0, afterTheEnd: 0, neverShown: [] });
  });

  it('every line the game installs is drawn by regular.ts (dead-spent.test.ts) or is asked here, and each of the three files has a line', () => {
    expect(OTHERS.length).toBeGreaterThan(0);
    for (const owner of OWNERS) expect(OTHERS.filter((l) => ownerOf(l.look) === owner).length, owner).toBeGreaterThan(0);
    // the frames are real: the folders name keys, and a name no folder holds answers null (a painter that counts its keys by asking ends)
    expect(HELD.size).toBeGreaterThan(1);
    expect(BOOK('no-part/no-key-1')).toBeNull();
  });

  it.each(OWNERS)('%s: a dead body shows on the tick it died, and on no tick the scene lists it is anything laid at no opacity or after the last tick it showed', (owner) => {
    const c = countOf(owner);
    expect(c.lines, 'lines').toBeGreaterThan(0);
    expect(c.shown, 'pictures that show').toBeGreaterThan(0);
    expect(c.neverShown.slice(0, NAMED), 'bodies that never showed: not measured').toEqual([]);
    // THE MEASURE: the counts with the first faults by their words
    expect({ atNoOpacity: c.atNoOpacity, afterTheEnd: c.afterTheEnd, named: c.named }).toEqual({ atNoOpacity: 0, afterTheEnd: 0, named: [] });
    console.log(`dead-spent-others: ${owner}: ${c.lines} lines, ${c.cases} cases, ${c.ticks} ticks asked, ${c.laid} laid, ${c.shown} that show, ${c.atNoOpacity} at no opacity, ${c.afterTheEnd} after the end`);
  });
});
