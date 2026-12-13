// PAUSE SAYS WHY WHEN THE GAME PAUSED ITSELF (the lead's row of Dec 6, 2026, 7:54 AM MT: "THE PAUSE SCREEN SAYS
// WHY when the game paused itself: one line under the head PAUSED, shown only when the pause was laid by the
// game and not by the player ... Red first: a test that the line is absent on a player's pause and present on
// the game's"). The words are the text table's `run.pause.stalled` (the data builder's key). The cause is the
// app's fact `selfPause` on the run's own words (the apps builder's, src/ui/run-moments.ts on his branch:
// "non-null only while a Pause stands that a frame over the plan's stall laid in a running field; null or
// absent for the player's press"). No word and no number of the game is typed here.
//
//   1. ABSENT on a player's pause: no element says the key, in every carried file of Pause and of its prompts,
//      with the fact absent and with it null; and the file is bound as it was before the line was known.
//   2. PRESENT on the game's: one drawn element says the key, in every such file.
//   3. IT STANDS CLEAR, on the files of Pause: inside the panel, below the panel's top edge, its words whole in
//      its box at the file's Text size, and over no other thing drawn: not the head's parts, not a plate, a tab,
//      the list or a button. No button moves for it and nothing that was drawn is lost.
import '../fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { bind, screens } from '../../../src/ui/binders/pause';
import { each, named } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineCount, widths } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { words } from '../../../src/ui/words';
import { makeCore } from '../../app/helpers';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

const KEY = 'run.pause.stalled';
const PAUSE = screens[0];
const PANEL = 'Pause panel';
const LABEL = 'run.pause.stat_time';
/** The Pause's head word, by its key. */
const HEAD = 'run.pause.title';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const NEAR = 0.01; // a layout unit's rounding, not a number of the game
const ANY = [KEY].length; // any number: the binder reads that the fact is there, not what it holds

function paused() {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  return core;
}
type Ui = BindContext['ui'];
const game = (ui: Ui): Ui => ({ ...ui, selfPause: { seconds: ANY, tick: ANY } }) as Ui;
const none = (ui: Ui): Ui => ({ ...ui, selfPause: null }) as Ui;

function bound(screen: string, of: Carried, state: BindContext['state'], ui: Ui): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  bind(elements, { screen, state: structuredClone(state), ui, file: of.file });
  return elements;
}
interface Placed { el: LayoutElement; box: [number, number, number, number]; top: LayoutElement }
/** Every element with its box in the file's own units (a child's box is told from its parent's corner). */
function placed(elements: LayoutElement[]): Placed[] {
  const out: Placed[] = [];
  const walk = (list: LayoutElement[], dx: number, dy: number, top: LayoutElement | null): void => {
    for (const el of list) {
      if (el.box === undefined) continue;
      const box: Placed['box'] = [el.box[X]! + dx, el.box[Y]! + dy, el.box[W]!, el.box[H]!];
      out.push({ el, box, top: top ?? el });
      if (el.children) walk(el.children, box[X], box[Y], top ?? el);
    }
  };
  walk(elements, 0, 0, null);
  return out;
}
const laps = (a: Placed['box'], b: Placed['box']): boolean => a[X] < b[X] + b[W] - NEAR && b[X] < a[X] + a[W] - NEAR && a[Y] < b[Y] + b[H] - NEAR && b[Y] < a[Y] + a[H] - NEAR;
const holds = (a: Placed['box'], b: Placed['box']): boolean => a[X] <= b[X] + NEAR && a[Y] <= b[Y] + NEAR && a[X] + a[W] >= b[X] + b[W] - NEAR && a[Y] + a[H] >= b[Y] + b[H] - NEAR;
const says = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.text_key === KEY);
/** The file holds the Pause's head word, drawn. */
const headed = (of: Carried): boolean => [...each(of.file.elements)].some((el) => el.text_key === HEAD && el.hidden !== true);
const at = (of: Carried): string => `${of.moment} ${of.family}${of.size || ' at Text 100'}`;

describe('PAUSE SAYS WHY when the game paused itself', () => {
  const core = paused();
  const state = core.state()!;
  const ui = core.ui();
  const files = screens.flatMap((screen) => carried(screen).map((of) => ({ screen, of })));
  // The table of the faces' widths, by which the binder and this test count the lines.
  beforeAll(async () => { await widths(); }, G2_READS_FILES_MS);

  it('ABSENT on a player\'s pause: no element says the key, with the fact absent and with it null', () => {
    expect(files.length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const { screen, of } of files) {
      const plain = bound(screen, of, state, ui);
      if (says(plain).length > 0) faults.push(`${screen} ${at(of)}: said on a player's pause`);
      if (says(of.file.elements).length > 0) faults.push(`${screen} ${at(of)}: the file itself says it`);
      expect(bound(screen, of, state, none(ui)), `${screen} ${at(of)}: the fact null`).toEqual(plain);
    }
    console.log(`pause says why: ${files.length} files of ${screens.length} screens; said on a player's pause in ${faults.length}`);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('PRESENT on the game\'s: one drawn element says the key, in every file of Pause and of its prompts that holds the Pause\'s head; where a prompt leaves that head out whole, the line that stands by it is left out with it, and the Pause itself never does', () => {
    const faults: string[] = [];
    const bare: string[] = [];
    for (const { screen, of } of files) {
      const lines = says(bound(screen, of, state, game(ui))).filter((el) => el.hidden !== true);
      // A prompt whose seal the Pause's head has no room over is composed with that head left out whole
      // (pipeline/compose/moments/leave_prompt.py, the build's own, not approved; row O2659): the line stands
      // by the head, so it is left out with it. PICK (rule 24 (1)): the player has read it on the Pause before
      // the prompt opened, and it stands again when the prompt closes.
      if (!headed(of)) { bare.push(`${screen} ${at(of)}`); if (screen === PAUSE) faults.push(`${screen} ${at(of)}: the Pause itself holds no head`); }
      if (lines.length !== (headed(of) ? [KEY] : []).length) faults.push(`${screen} ${at(of)}: ${lines.length} elements say it`);
    }
    expect(bare.length, 'the files that hold no head are the fewer').toBeLessThan(files.length - bare.length);
    console.log(`pause says why: said on the game's pause in ${files.length - bare.length - faults.length} of ${files.length} files; left out with the head in ${bare.length} (${bare.join('; ')})`);
    expect(faults, `${faults.length} of ${files.length}:\n${faults.slice(0, 8).join('\n')}`).toEqual([]);
  }, G2_READS_FILES_MS);

  it('IT STANDS CLEAR: inside the panel, its words whole in its box, over nothing else that is drawn; no button moves and nothing drawn is lost', () => {
    const faults: string[] = [];
    const table: string[] = [];
    for (const of of carried(PAUSE)) {
      const file: LayoutFile = of.file;
      const plain = bound(PAUSE, of, state, ui);
      const elements = bound(PAUSE, of, state, game(ui));
      const all = placed(elements);
      const line = all.find((p) => p.el.text_key === KEY && p.el.hidden !== true);
      if (line === undefined) { faults.push(`${at(of)}: no line`); continue; }
      const panel = all.find((p) => p.el.name === PANEL);
      if (panel === undefined) { faults.push(`${at(of)}: no panel`); continue; }
      if (!holds(panel.box, line.box)) faults.push(`${at(of)}: the line ${JSON.stringify(line.box)} leaves the panel ${JSON.stringify(panel.box)}`);
      // Its words whole: as many lines as the room makes of them, each as high as the file's small label stands.
      const label = [...each(file.elements)].find((el) => el.text_key === LABEL);
      const takes = lineCount(words(KEY), line.el.style, sizeAt(line.el, file), line.box[W]);
      if (takes === null || label?.box === undefined) faults.push(`${at(of)}: the line's words are not measured (style ${line.el.style})`);
      else if (takes * label.box[H]! > line.box[H] + NEAR) faults.push(`${at(of)}: ${takes} lines of ${label.box[H]} in a box ${line.box[H]} high`);
      else if (line.el.lines !== undefined && takes > line.el.lines) faults.push(`${at(of)}: ${takes} lines where the element allows ${line.el.lines}`);
      // Over nothing else that is drawn: every drawn thing that meets it holds it whole (the field, the dim, the panel) or is its own.
      const hidden = new Set([...each(elements)].filter((el) => el.hidden === true).flatMap((el) => [...each([el])]));
      // (What is drawn before the panel lies under it: the field and its dim.)
      const front = elements.slice(elements.indexOf(panel.el));
      for (const other of all) {
        if (other.el === line.el || hidden.has(other.el) || other.top.pin !== undefined || !front.includes(other.top)) continue;
        if (laps(other.box, line.box) && !holds(other.box, line.box)) faults.push(`${at(of)}: the line ${JSON.stringify(line.box)} lies over ${other.el.name} ${JSON.stringify(other.box)}`);
      }
      // No button moves; nothing that was drawn is lost.
      const was = placed(plain);
      for (const p of was) {
        if (p.el.role !== 'primary' && p.el.role !== 'secondary' && p.el.role !== 'tab') continue;
        const now = all.find((q) => q.el.name === p.el.name && q.top.name === p.top.name);
        if (now === undefined || now.el.hidden === true && p.el.hidden !== true) faults.push(`${at(of)}: ${p.el.name} is lost`);
        else if (p.el.role !== 'tab' && now.box.some((n, i) => Math.abs(n - p.box[i]!) > NEAR)) faults.push(`${at(of)}: ${p.el.name} moved from ${JSON.stringify(p.box)} to ${JSON.stringify(now.box)}`);
      }
      const lost = [...each(plain)].filter((el) => el.hidden !== true).map((el) => el.name).filter((name) => named(elements, name) === null || named(elements, name)!.hidden === true);
      if (lost.length > 0) faults.push(`${at(of)}: lost ${lost.slice(0, 3).join(', ')}`);
      const moved = was.filter((p) => p.top === p.el && all.some((q) => q.el.name === p.el.name && q.top === q.el && q.box.some((n, i) => Math.abs(n - p.box[i]!) > NEAR))).map((p) => p.el.name);
      table.push(`${at(of)}: ${JSON.stringify(line.box)}, ${takes} line(s)${moved.length > 0 ? `; moved or resized: ${moved.join(', ')}` : ''}`);
    }
    console.log(`pause says why: where the line stands\n  ${table.join('\n  ')}`);
    expect(faults, `${faults.length}:\n${faults.slice(0, 10).join('\n')}`).toEqual([]);
  }, G2_READS_FILES_MS);
});
