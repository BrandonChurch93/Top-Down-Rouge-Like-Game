// A REGULAR'S CARD AT PLAY, STEP BY STEP: THE SHEET KEPT BESIDE THE BODY (src/world/bodies/big/dev/regular-steps.mjs
// makes the pictures on the dev page, dev/regular-steps-sheet.py lays the sheet and its record
// `proof/regular-steps-sheet.json`). The lead's guard of Dec 10, 2026: "no look that moves is listed on stills alone;
// a short film or a step by step sheet of the games own motion goes with the head." What is held of every such
// record under assets-src/: the sheet it names stands beside it with the record's bytes and sha256, under the size a
// mail carries; it says it is not the build; its ride was played again equal and the line that makes the pictures
// again names the tool, the ride, the play and the window; the play holds a tell, a strike and a recovery of the
// rules, one after another without a gap; and every row's cells are steps of that row's state, in order, a cell
// every so many. A play in which the rules show the body held in ice (Enemy.shown, `frozen`; the tool's
// `shownFrozen`) says so cell by cell, and the regular Battering Rammer has such a sheet (the row left open on
// Dec 11: "a frozen Rammer's look"). No picture is opened and no number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The file that names the most bytes a picture of a mail holds: the proof sheets' shared tool, which stops at it
 * (`LIMIT`, the lead's rule as that file names it).
 */
const LIMIT_FILE = 'assets-src/body-common/sheet.py';
/**
 * The most bytes a picture of a mail holds (the lead's rule of the hand-in: each attached picture under it): READ BY
 * ITS NAME out of LIMIT_FILE and typed nowhere here (the keeper's row O3692, Dec 13, 2026: until then this file typed
 * the figure by hand, and a limit moved there would have left this one holding the old). THE LINE IS READ WHOLE: the
 * name, one whole number as Python writes one (underscores between its digits), and after it nothing or a `#` note.
 * A tool that names no such limit, or writes it as a sum, gives no number here, and the clause of the limit says so
 * before it looks at a record. NOT HELD HERE: that dev/regular-steps-sheet.py, which lays these sheets, stops at the
 * same limit; it types its own.
 */
const MOST = Number(/^LIMIT = (\d[\d_]*)[ \t]*(?:#.*)?$/m.exec(readFileSync(LIMIT_FILE, 'utf8'))?.[1]?.replace(/_/g, ''));
/** A record's name: `regular-steps-sheet.json`, or a further sheet's `regular-steps-sheet-<a word>.json` (the sheet's `name=`). */
const RECORD = /^regular-steps-sheet(-[a-z0-9-]+)?\.json$/;
interface Row { state: string; steps: number; every: number; cells: { step: number; sha256: string; shown?: string[] }[] }
interface Play { lastLivingStep?: number }
interface Rec {
  sheet: string; bytes: number; sha256: string; notTheBuild: boolean; again: string; look: string;
  replay: { file: string; sha256: string; steps: number; playedAgainEqual: boolean };
  window: { name: string; width: number; height: number };
  play: { nth: number; of: number; enemy: number; form: string; tougher: boolean; card: string; spans: string; shownFrozen?: number[] } & Play;
  rows: Row[];
  /** What the strike of the card is and who lays the ice, where the sheet's line gave them (`strikeis=`, `heldby=`). */
  strikeIs?: string; heldBy?: string;
  /** Every so many steps of the ride the run took a picture, where that is more than one (the run's `--every`); the state shown again large and a cell every so many steps. */
  pictureEvery?: number; close?: [string, number] | null;
  /** The pictured steps at which the rules show the body frozen OUTSIDE the play (its walk in or out), where there are any (a sheet of Dec 11, 2026 or later); the steps of `close=frozen`. */
  frozenOutsidePlay?: number[]; closeSteps?: number[];
  /** A BODY FELLED IN THE PLAY (a run with `--after`): the first and the last pictured step after its last living step, and what the rules showed of it at that last living step. */
  goneSteps?: [number, number]; felledShown?: string[];
}
const kept = readdirSync('assets-src').filter((p) => existsSync(`assets-src/${p}/proof`)).flatMap((p) => readdirSync(`assets-src/${p}/proof`).filter((f) => RECORD.test(f)).map((f) => ({ part: p, rec: JSON.parse(readFileSync(`assets-src/${p}/proof/${f}`, 'utf8')) as Rec })));
/** The play's spans as the tool says them: `tell 1 to 5 (5), strike 6 to 9 (4), recover 10 to 12 (3)`. */
const spansOf = (words: string): { state: string; from: number; to: number; n: number }[] =>
  [...words.matchAll(/(tell|strike|recover) (\d+) to (\d+) \((\d+)\)/g)].map((m) => ({ state: m[1]!, from: Number(m[2]), to: Number(m[3]), n: Number(m[4]) }));

/**
 * The states a kept play holds, in order. A WHOLE play: its tell, its strike and its recovery. A play CUT SHORT: the
 * body is felled in its strike, before any recovery; the tool then says `recover none`, and since it follows a
 * living body no picture of a living state stands after the strike's last step (FOUND Dec 11, 2026: a Rammer frozen
 * in the middle of his run and felled while held); a run that goes on after the fall shows it in a row of its own.
 */
const WHOLE = ['tell', 'strike', 'recover'];
const cutShort = (rec: Rec): boolean => /\brecover none\b/.test(rec.play.spans);
/**
 * A card of the rules may hold NO STRIKE: its tell runs straight into its recovery (FOUND Dec 11, 2026: a card of the
 * Skull-Banner Warchief; the tool says `strike none` and a recovery after it). Such a play holds its tell and its recovery.
 */
const noStrike = (rec: Rec): boolean => /\bstrike none\b/.test(rec.play.spans) && !cutShort(rec);
/**
 * A PLAY MAY BE CUT SHORT IN ITS TELL: the body is felled before any strike; the tool then says `strike none, recover
 * none`, and the play holds its tell alone (FOUND Dec 11, 2026: the Houndmaster felled 28 steps into his Kennel Call on
 * the stored ride of the fifth level).
 */
const cutInTell = (rec: Rec): boolean => cutShort(rec) && /\bstrike none\b/.test(rec.play.spans);
const statesOf = (rec: Rec): string[] => (cutInTell(rec) ? WHOLE.slice(0, 1) : cutShort(rec) ? WHOLE.slice(0, 2) : noStrike(rec) ? [WHOLE[0]!, WHOLE[2]!] : WHOLE);

describe('A REGULAR\'S CARD AT PLAY, STEP BY STEP: THE SHEETS KEPT BESIDE THE BODIES', () => {
  it('the regular Battering Rammer has one, and no two records name one sheet', () => {
    expect(kept.map((k) => k.part)).toContain('body-la1-battering-rammer');
    expect(new Set(kept.map((k) => `${k.part}/${k.rec.sheet}`)).size).toBe(kept.length);
  });

  it('each record names a sheet that stands beside it with its bytes and its sha256, and says it is not the build', () => {
    for (const { part, rec } of kept) {
      const file = `assets-src/${part}/proof/${rec.sheet}`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBe(rec.bytes);
      expect(createHash('sha256').update(readFileSync(file)).digest('hex'), file).toBe(rec.sha256);
      expect(rec.sheet.startsWith('Dusk Knight - Work In Progress - '), file).toBe(true);
      expect(rec.sheet.includes('NOT THE BUILD'), file).toBe(true);
      expect(rec.notTheBuild, file).toBe(true);
    }
  });

  // A CLAUSE OF ITS OWN, of the records alone: it opens no picture, so it is measured on a tree that lays the records
  // and not their sheets too (the clause above holds each record's bytes to its sheet's).
  it('no record says more bytes than a mail carries: the limit the proof sheets\' tool names, read there by its name', () => {
    expect(Number.isInteger(MOST) && MOST > 0, `${LIMIT_FILE} names its LIMIT as one whole number on a line of its own: read ${MOST}`).toBe(true);
    expect(kept.filter((k) => !(k.rec.bytes <= MOST)).map((k) => `${k.part}/${k.rec.sheet}: ${k.rec.bytes} bytes`)).toEqual([]);
  });

  it('the sheet\'s name says whose the ride is: a ride under replays/ is `a stored ride`, any other `an own ride`, and both stand among the kept', () => {
    for (const { part, rec } of kept) {
      const stored = rec.replay.file.startsWith('replays/');
      expect(rec.sheet.includes(' on a stored ride, '), `${part}: ${rec.sheet}`).toBe(stored);
      expect(rec.sheet.includes(' on an own ride, '), `${part}: ${rec.sheet}`).toBe(!stored);
      if (!stored) expect(rec.replay.file.startsWith('out/'), part).toBe(true);
    }
    expect(kept.some((k) => k.rec.replay.file.startsWith('replays/'))).toBe(true);
    expect(kept.some((k) => !k.rec.replay.file.startsWith('replays/'))).toBe(true);
  });

  it('its ride was played again equal, and the line that makes the pictures again names the tool, the ride, the look, the play and the window', () => {
    const windows = (JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
    for (const { part, rec } of kept) {
      expect(rec.replay.playedAgainEqual, part).toBe(true);
      expect(windows[rec.window.name], part).toMatchObject({ width: rec.window.width, height: rec.window.height });
      for (const word of ['node src/world/bodies/big/dev/regular-steps.mjs ', `--replay ${rec.replay.file} `, `--window ${rec.window.name} `, `--look ${rec.look} `, `--nth ${rec.play.nth} `]) expect(rec.again, part).toContain(word);
      expect(existsSync('src/world/bodies/big/dev/regular-steps.mjs')).toBe(true);
      expect(rec.play.nth, part).toBeLessThan(rec.play.of);
      // whether the body came in its tougher form is said, yes or no: the sheet shows which look the game gave it
      expect(typeof rec.play.tougher, part).toBe('boolean');
    }
  });

  it('the play holds a tell, a strike and a recovery of the rules, one after another without a gap, inside the ride; a play cut short in its strike says `recover none`', () => {
    for (const { part, rec } of kept) {
      const spans = spansOf(rec.play.spans);
      expect(spans.map((s) => s.state), part).toEqual(statesOf(rec));
      for (const [i, s] of spans.entries()) {
        expect(s.to - s.from + 1, `${part} ${s.state}`).toBe(s.n);
        if (i > 0) expect(s.from, `${part} ${s.state}`).toBe(spans[i - 1]!.to + 1);
      }
      expect(spans[spans.length - 1]!.to, part).toBeLessThanOrEqual(rec.replay.steps);
    }
  });

  it('every row of a state shows steps of that state alone, in order, a cell every so many from its first, and no picture twice', () => {
    for (const { part, rec } of kept) {
      const spans = spansOf(rec.play.spans);
      const seen = new Set<string>();
      for (const row of rec.rows) {
        const span = spans.find((s) => s.state === row.state);
        expect(row.cells.length, `${part} ${row.state}`).toBe(Math.ceil(row.steps / row.every));
        for (const [i, c] of row.cells.entries()) {
          if (i > 0) expect(c.step - row.cells[i - 1]!.step, `${part} ${row.state}`).toBe(row.every);
          // after the last living step a picture MAY come twice: a still screen of the game's over the window, or the bare ground
          if (row.state !== 'gone') expect(seen.has(c.sha256), `${part} ${row.state} ${c.step}`).toBe(false);
          seen.add(c.sha256);
        }
        if (!span) continue;
        expect(row.steps, `${part} ${row.state}`).toBe(span.n);
        expect(row.cells[0]!.step, `${part} ${row.state}`).toBe(span.from);
        expect(row.cells[row.cells.length - 1]!.step, `${part} ${row.state}`).toBeLessThanOrEqual(span.to);
      }
      expect(rec.rows.map((r) => r.state).filter((s) => WHOLE.includes(s)), part).toEqual(statesOf(rec));
    }
  });

  it('a play cut short shows no living step after its strike, and the Rammer keeps a whole play beside it; a play cut short in its tell shows no living step after its tell, and the steps after it are the fall alone', () => {
    // cut short in the strike: the strike's last step is the body's last living step; the last row of a living state is
    // the strike, and after it stands the row of the fall (`gone`), every step of it after that step, or nothing
    // (FOUND Dec 12, 2026: the Fox Plunder-Rider felled in the first step of a strike on the upright phone's stored
    // ride, kept with his fall after it, proof/regular-steps-sheet-fox-fall-phone.json of the Giant Boar Raider's
    // folder; this clause was written when no kept play cut short in its strike showed a fall, and stood RED on it)
    for (const { part, rec } of kept.filter((k) => cutShort(k.rec) && !cutInTell(k.rec))) {
      const last = spansOf(rec.play.spans).find((s) => s.state === 'strike')!.to;
      const living = rec.rows.filter((r) => r.state !== 'gone');
      for (const row of living) for (const c of row.cells) expect(c.step, `${part} ${row.state}`).toBeLessThanOrEqual(last);
      expect(living[living.length - 1]!.state, part).toBe('strike');
      for (const row of rec.rows.filter((r) => r.state === 'gone')) for (const c of row.cells) expect(c.step, `${part} ${row.state}`).toBeGreaterThan(last);
      if (rec.goneSteps !== undefined) expect(rec.play.lastLivingStep, part).toBe(last);
      else expect(rec.rows[rec.rows.length - 1]!.state, part).toBe('strike');
    }
    // both are kept: a play cut short in its strike with no fall after it, and one with its fall
    expect(kept.some((k) => cutShort(k.rec) && !cutInTell(k.rec) && k.rec.goneSteps === undefined)).toBe(true);
    expect(kept.some((k) => cutShort(k.rec) && !cutInTell(k.rec) && k.rec.goneSteps !== undefined)).toBe(true);
    // cut short in the tell: the tell's last step is the body's last living step; no row of a strike or a recovery; the
    // last row of a living state is the tell, and after it stands the row of the fall (`gone`) or nothing
    for (const { part, rec } of kept.filter((k) => cutInTell(k.rec))) {
      const last = spansOf(rec.play.spans).find((s) => s.state === 'tell')!.to;
      expect(rec.rows.some((r) => r.state === 'strike' || r.state === 'recover'), part).toBe(false);
      const living = rec.rows.filter((r) => r.state !== 'gone');
      for (const row of living) for (const c of row.cells) expect(c.step, `${part} ${row.state}`).toBeLessThanOrEqual(last);
      expect(living[living.length - 1]!.state, part).toBe('tell');
      if (rec.goneSteps !== undefined) expect(rec.play.lastLivingStep, part).toBe(last);
    }
    expect(kept.filter((k) => k.part === 'body-la1-battering-rammer' && !cutShort(k.rec)).length).toBeGreaterThan(0);
    expect(kept.filter((k) => cutShort(k.rec)).map((k) => k.part)).toContain('body-la1-battering-rammer');
  });

  it('a play the rules show frozen says so cell by cell: the steps are one run inside the play, a cell of such a step says `frozen` and no other cell of the card does, and the Rammer has such a sheet', () => {
    const iced = kept.filter((k) => (k.rec.play.shownFrozen ?? []).length > 0);
    expect(iced.map((k) => k.part)).toContain('body-la1-battering-rammer');
    for (const { part, rec } of kept) {
      const steps = rec.play.shownFrozen ?? [], spans = spansOf(rec.play.spans);
      for (const [i, s] of steps.entries()) if (i > 0) expect(s - steps[i - 1]!, `${part} ${s}`).toBe(1);
      if (steps.length > 0) {
        expect(steps[0]!, part).toBeGreaterThanOrEqual(spans[0]!.from);
        expect(steps[steps.length - 1]!, part).toBeLessThanOrEqual(spans[spans.length - 1]!.to);
      }
      const held = new Set(steps);
      const cells = rec.rows.filter((r) => ['tell', 'strike', 'recover'].includes(r.state)).flatMap((r) => r.cells);
      for (const c of cells) expect(`${part} ${c.step} ${(c.shown ?? []).includes('frozen')}`).toBe(`${part} ${c.step} ${held.has(c.step)}`);
      if (steps.length > 0) expect(cells.filter((c) => held.has(c.step)).length, part).toBeGreaterThan(1);
    }
  });

  // FOUND Dec 11, 2026 on the first trial of the Captain's sheet: a named elite plays card on card, so the pictures
  // after his recovery hold the tell of his NEXT play, and a row made of every step of a state held six steps too many.
  // Dec 11, 2026: the first sheet of a run that took a picture every SECOND step (the Warchief shown in ice while his
  // Roar runs on) would have said `27 steps` of a tell of 54: the tool counted pictures. Its counts are steps of the ride.
  it('a run that took a picture every so many steps says so, and its rows still count steps of the ride: the record holds `pictureEvery`, the run\'s own --every, and every row\'s `every` is a multiple of it', () => {
    const sparse = kept.filter((k) => k.rec.pictureEvery !== undefined);
    expect(sparse.map((k) => k.part)).toContain('body-la1-skull-banner-warchief');
    for (const { part, rec } of kept) {
      const took = Number(/ --every (\d+) /.exec(rec.again)?.[1]);
      expect(took, part).toBeGreaterThanOrEqual(1);
      expect(rec.pictureEvery ?? 1, part).toBe(took);
      for (const row of rec.rows) expect(row.every % took, `${part} ${row.state}`).toBe(0);
      if (rec.close) expect(rec.close[1] % took, part).toBe(0);
    }
  });

  it('a body frozen in its walk says so too: the steps lie outside the play, each is a pictured cell that says `frozen`, who lays the ice is said, and `close=frozen` shows every one of them between a picture before and a picture after; a giant of another land has such a sheet', () => {
    const walked = kept.filter((k) => (k.rec.frozenOutsidePlay ?? []).length > 0);
    expect(walked.map((k) => k.part)).toContain('body-la4-giant-sand-skitterer');
    for (const { part, rec } of walked) {
      const out = rec.frozenOutsidePlay!, spans = spansOf(rec.play.spans), from = spans[0]!.from, to = spans[spans.length - 1]!.to;
      expect((rec.heldBy ?? '').length, part).toBeGreaterThan(0);
      for (let i = 0; i < out.length; i++) {
        expect(out[i]! < from || out[i]! > to, `${part} ${out[i]}`).toBe(true);
        if (i > 0) expect(out[i]! - out[i - 1]!, `${part} ${out[i]}`).toBe(rec.pictureEvery ?? 1);
      }
      // every cell of a row outside the play that says `frozen` is one of them, and at least one is laid
      const said = rec.rows.filter((r) => !WHOLE.includes(r.state)).flatMap((r) => r.cells).filter((c) => (c.shown ?? []).includes('frozen')).map((c) => c.step);
      expect(said.length, part).toBeGreaterThan(0);
      for (const step of said) expect(out, `${part} ${step}`).toContain(step);
      if (rec.close?.[0] !== 'frozen') continue;
      const steps = rec.closeSteps!, iced = new Set([...out, ...(rec.play.shownFrozen ?? [])]);
      expect(iced.has(steps[0]!), `${part} the picture before`).toBe(false);
      expect(iced.has(steps[steps.length - 1]!), `${part} the picture after`).toBe(false);
      for (const step of steps.slice(1, -1)) expect(iced.has(step), `${part} ${step}`).toBe(true);
      if (rec.close[1] === (rec.pictureEvery ?? 1)) for (const step of out) expect(steps, `${part} ${step}`).toContain(step);
    }
    expect(walked.some((k) => k.rec.close?.[0] === 'frozen')).toBe(true);
  });

  it('a body felled in the play says so: the steps after its last living step are a row of their own (`gone`) that begins at the very next pictured step and stays inside the ride, no row of a living state reaches past that step, and where the rules showed it frozen at its last living step `close=frozen` shows that step and steps of the fall after it; a big body felled while frozen has such a sheet', () => {
    const felled = kept.filter((k) => k.rec.goneSteps !== undefined);
    for (const { part, rec } of felled) {
      const lastLiving = rec.play.lastLivingStep!;
      expect(rec.again, part).toMatch(/ --after \d+ /);
      const gone = rec.rows.filter((r) => r.state === 'gone');
      expect(gone.length, part).toBe(1);
      expect(rec.rows[rec.rows.length - 1]!.state, part).toBe('gone');
      // the very next PICTURED step: a run that took a picture every third step shows the third step after it first
      expect(gone[0]!.cells[0]!.step, part).toBe(lastLiving + (rec.pictureEvery ?? 1));
      expect(rec.goneSteps![0], part).toBe(lastLiving + (rec.pictureEvery ?? 1));
      expect(rec.goneSteps![1], part).toBeLessThanOrEqual(rec.replay.steps);
      for (const c of gone[0]!.cells) { expect(c.step, part).toBeGreaterThan(lastLiving); expect(c.step, part).toBeLessThanOrEqual(rec.goneSteps![1]); expect(c.shown, part).toBeUndefined(); }
      for (const row of rec.rows.filter((r) => r.state !== 'gone')) for (const c of row.cells) expect(c.step, `${part} ${row.state}`).toBeLessThanOrEqual(lastLiving);
      // the play's last state of the rules ends at or before the last living step (a body felled in its play, or in its walk after it)
      const spans = spansOf(rec.play.spans);
      expect(spans[spans.length - 1]!.to, part).toBeLessThanOrEqual(lastLiving);
      if (rec.felledShown!.includes('frozen')) {
        expect(rec.play.shownFrozen, part).toContain(lastLiving);
        expect(rec.close?.[0], part).toBe('frozen');
        expect(rec.closeSteps, part).toContain(lastLiving);
        expect(rec.closeSteps!.filter((s) => s > lastLiving).length, part).toBeGreaterThan(1);
      }
    }
    // the fall shown again large (`close=gone`) shows steps after the last living one alone, in order (from the very
    // next, or from a later one the line names: a fall whose first steps the game's own screen covers)
    for (const { part, rec } of felled.filter((k) => k.rec.close?.[0] === 'gone')) {
      const steps = rec.closeSteps!;
      expect(steps[0], part).toBeGreaterThan(rec.play.lastLivingStep!);
      expect(steps.length, part).toBeGreaterThan(1);
      for (const [i, s] of steps.entries()) { if (i > 0) expect(s - steps[i - 1]!, part).toBe(rec.close![1]); expect(s, part).toBeLessThanOrEqual(rec.goneSteps![1]); }
    }
    // one kept sheet shows a fall large (a giant of the first land, felled in its walk after its last play)
    expect(felled.some((k) => k.rec.close?.[0] === 'gone')).toBe(true);
    // and of the first land a giant, the named elite and the boss each keep their plain fall shown large (gp185: no look that moves stands on stills alone)
    expect([...new Set(felled.filter((k) => k.rec.close?.[0] === 'gone' && k.part.startsWith('body-la1-')).map((k) => k.rec.play.form))].sort()).toEqual(['boss', 'giant', 'namedElite']);
    // every other record names no step after the play as `gone`
    for (const { part, rec } of kept.filter((k) => k.rec.goneSteps === undefined)) expect(rec.rows.some((r) => r.state === 'gone'), part).toBe(false);
    expect(felled.filter((k) => k.rec.felledShown!.includes('frozen')).map((k) => k.part)).toContain('body-la1-skull-banner-warchief');
  });

  it('a named elite has such sheets too: the record says what the strike of his card is (where the card has one) and who lays his ice, and the rows before and after the play hold no step of it', () => {
    const elites = kept.filter((k) => k.rec.play.form !== 'regular');
    expect(elites.map((k) => k.part)).toContain('body-la1-ironclad-captain');
    for (const { part, rec } of elites) {
      // a card with no strike has no strike to say (noStrike, above): its sheet lays no row of one
      if (!noStrike(rec)) expect((rec.strikeIs ?? '').length, part).toBeGreaterThan(0);
      else expect(rec.rows.some((r) => r.state === 'strike'), part).toBe(false);
      if ((rec.play.shownFrozen ?? []).length > 0) expect((rec.heldBy ?? '').length, part).toBeGreaterThan(0);
      const spans = spansOf(rec.play.spans), from = spans[0]!.from, to = spans[spans.length - 1]!.to;
      for (const row of rec.rows.filter((r) => !WHOLE.includes(r.state))) {
        for (const c of row.cells) expect(c.step < from || c.step > to, `${part} ${row.state} ${c.step}`).toBe(true);
      }
    }
  });
});
