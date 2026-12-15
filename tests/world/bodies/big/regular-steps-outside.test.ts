// A step shown frozen outside the play is listed by its record, in every kept record (the giants painter; find D81f).
// tests/world/bodies/big/regular-steps.test.ts holds a frozen cell of a row outside the play to the record's list of
// such steps (`frozenOutsidePlay`) only where the record already lists one. This file asks it of EVERY kept record: a
// record that lists none is read as one that lists an empty list. The record's name pattern, the list of the kept and
// the three states of the play are made as that file makes them, so both read the same records. It reads files of the
// tree's own; it opens no picture and types no number of the game.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const RECORD = /^regular-steps-sheet(-[a-z0-9-]+)?\.json$/;
const PLAY = ['tell', 'strike', 'recover'];
interface Rec { frozenOutsidePlay?: number[]; rows: { state: string; cells: { step: number; shown?: string[] }[] }[] }
const kept = readdirSync('assets-src').filter((p) => existsSync(`assets-src/${p}/proof`)).flatMap((p) => readdirSync(`assets-src/${p}/proof`).filter((f) => RECORD.test(f)).map((f) => ({ name: `${p}/proof/${f}`, rec: JSON.parse(readFileSync(`assets-src/${p}/proof/${f}`, 'utf8')) as Rec })));
// THE ONE LEAVE, ROW O4050: this record and its sheet were laid before the sheet tool wrote the list, and their pack is gone.
const LEAVE = { name: 'body-la1-siege-breaker-ogre/proof/regular-steps-sheet-iced-tell-wide.json', steps: [43718, 43720] };

describe('a step shown frozen outside the play is listed by its record, in every kept record', () => {
  it('no kept record shows a cell of a row outside the play as frozen at a step its frozenOutsidePlay does not hold, but the one left by name, at exactly its named steps', () => {
    expect(kept.length).toBeGreaterThan(0);
    const unlisted = kept.map(({ name, rec }) => {
      const listed = new Set(rec.frozenOutsidePlay ?? []);
      return { name, steps: rec.rows.filter((r) => !PLAY.includes(r.state)).flatMap((r) => r.cells).filter((c) => (c.shown ?? []).includes('frozen') && !listed.has(c.step)).map((c) => c.step) };
    });
    expect(unlisted.filter((u) => u.name !== LEAVE.name).flatMap((u) => u.steps.map((s) => `${u.name}: ${s}`))).toEqual([]);
    const left = kept.filter((k) => k.name === LEAVE.name);
    expect(left.map((k) => k.name)).toEqual([LEAVE.name]);
    // The left record lists none itself: on the day it is laid again by the tool this falls red, and the leave is taken out.
    expect(left.filter((k) => k.rec.frozenOutsidePlay !== undefined).map((k) => k.name)).toEqual([]);
    expect(new Set(unlisted.filter((u) => u.name === LEAVE.name).flatMap((u) => u.steps))).toEqual(new Set(LEAVE.steps));
  });
});
