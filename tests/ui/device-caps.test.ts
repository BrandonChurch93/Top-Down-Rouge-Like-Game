// THE CAPS OF A SCREEN FOLLOW THE DEVICE USED LAST: src/ui/device-caps.ts, clause by clause, on the carried files
// (floor reader 7's fault 47, row O3150; the lead's order sh3av of Dec 11, 2026, 10:27 AM MT). The failing tests
// of the fault are his (tests/app/hand-caps-follow-the-device.test.ts, tests/app/legend-caps-follow-the-device
// .test.ts, laid red in 0b598fd0c); this file holds the module's own clauses, on the files as they are carried
// and with no app: what the app says of the caps is made here from the files' own letters.
// No word of the game and no number of it is typed: the letters are read from the caps of the carried files, the
// moments from src/ui/flow.ts and src/ui/binders/settings.ts, the parts from src/ui/cap-lines.ts.
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import { SHAKE } from '../../src/ui/binders/settings';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { DEVICE_PARTS, bindDeviceCaps, capHolders, capsSaid, deviceCaps, deviceMoment } from '../../src/ui/device-caps';
import type { DeviceCaps } from '../../src/ui/device-caps';
import { HAND_STANDARD } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { carried } from './binders/g2-kit';

/** A test of this file reads the carried files of a screen: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const SETTINGS = 'settings';
/** The family of the window with no touch, and the Text size as laid (tests/ui/binders/g2-kit.ts `TEXT_SIZES`). */
const COMPUTER = 'computer', AS_LAID = '';
const TOOL = 'tool';
const REMAP = 'menu.remap.';
const BACK = 'menu.common.back';
const NONE = 0;
/** A word a binder writes on a button, for the clause that it stands. */
const MARK = 'marked';

const fileOf = (screen: string, moment: string): LayoutFile => {
  const found = carried(screen).find((of) => of.moment === moment && of.family === COMPUTER && of.size === AS_LAID);
  if (found === undefined) throw new Error(`${screen}: no carried file of ${moment} on the ${COMPUTER}`);
  return structuredClone(found.file);
};
const isCap = (el: LayoutElement): boolean => typeof el.text === 'string' && el.part !== undefined && KEY_CAPS.some((begin) => el.part!.startsWith(begin));
const capsOf = (elements: readonly LayoutElement[]): LayoutElement[] => [...each([...elements])].filter((el) => isCap(el) && el.hidden !== true);
const tools = (file: LayoutFile): LayoutElement[] => [...each(file.elements)].filter((el) => el.kind === TOOL);
const cards = (file: LayoutFile): LayoutElement[] => capHolders(file.elements).filter((el) => el.kind !== TOOL);
/** The row a tool plays, by its name in the file (`tool reroll`). */
const rowOf = (tool: LayoutElement): string => tool.name.slice(TOOL.length + 1);
/** What the app would say where each cap of the file bears its own letters: the rows of the tools and of a legend's lines, read from the file. */
function saidBy(by: DeviceCaps['by'], file: LayoutFile, back: string | null = null): DeviceCaps {
  const words: Record<string, string[]> = {};
  for (const tool of tools(file)) for (const cap of capsOf(tool.children ?? [])) words[rowOf(tool)] = [cap.text!];
  for (const holder of capHolders(file.elements)) (holder.children ?? []).forEach((kid, at, all) => { const line = all[at + 1]?.text_key; if (isCap(kid) && line?.startsWith(REMAP) === true) words[line.slice(REMAP.length)] = [kid.text!]; });
  return { by, words, back, confirm: null };
}
const legendOf = (file: LayoutFile): LayoutElement => {
  const found = capHolders(file.elements).find((el) => (el.children ?? []).some((kid) => kid.text_key === BACK));
  if (found === undefined) throw new Error('the file holds no legend with the line of Back');
  return found;
};
const PLAIN = SHAKE.plain, FOCUS = SHAKE.under[NONE];

describe('the files are read (the carried Settings and the hand of the computer)', () => {
  it('the plain list of the Settings holds a legend of the keys\' caps, the list under a controller one of the controller\'s; the hand holds tools with the keys\' caps', () => {
    // A GUARD (row O4205): the plain legend draws a cap. With none drawn the line below would ask every cap of none.
    expect(capsOf([legendOf(fileOf(SETTINGS, PLAIN))]).length, 'the caps drawn of the plain legend').toBeGreaterThan(NONE);
    expect(capsOf([legendOf(fileOf(SETTINGS, PLAIN))]).every((cap) => cap.part!.startsWith(DEVICE_PARTS.keys))).toBe(true);
    expect(capsOf([legendOf(fileOf(SETTINGS, FOCUS))]).every((cap) => cap.part!.startsWith(DEVICE_PARTS.pad))).toBe(true);
    const hand = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment);
    expect(tools(hand).length).toBeGreaterThan(NONE);
    for (const tool of tools(hand)) expect(capsOf(tool.children ?? []).map((cap) => cap.part!.startsWith(DEVICE_PARTS.keys)), tool.name).toEqual([true]);
  }, READS_FILES_MS);
});

describe('with no word of the app the file stands as laid', () => {
  it('a file bound with nothing said of the caps is the file', () => {
    const file = fileOf(SETTINGS, PLAIN), before = structuredClone(file.elements);
    expect(capsSaid({})).toBeNull();
    bindDeviceCaps(capHolders(file.elements), { ui: {} as never, sibling: () => fileOf(SETTINGS, FOCUS) }, { pad: FOCUS });
    expect(file.elements).toEqual(before);
  }, READS_FILES_MS);

  it('the device of the file\'s own caps, with the file\'s own letters, moves nothing and asks for no other moment', () => {
    const hand = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment), before = structuredClone(hand.elements);
    let asked = NONE;
    deviceCaps([...tools(hand), ...cards(hand)], saidBy('keys', hand), () => { asked += 1; return null; });
    expect(hand.elements).toEqual(before);
    expect(asked, 'the moments asked for').toBe(NONE);
  }, READS_FILES_MS);
});

describe('a legend of the other device is laid as the device\'s moment lays it', () => {
  it('the Settings\' legend under a controller is the legend of the moment the binder names for it', () => {
    const file = fileOf(SETTINGS, PLAIN), model = fileOf(SETTINGS, FOCUS);
    bindDeviceCaps(capHolders(file.elements), { ui: { deviceCaps: saidBy('pad', model) } as never, sibling: (moment) => (moment === FOCUS ? model : null) }, { keys: PLAIN, pad: FOCUS });
    expect(legendOf(file)).toEqual(legendOf(fileOf(SETTINGS, FOCUS)));
  }, READS_FILES_MS);

  it('and back: the controller\'s legend under the keys is the keys\'', () => {
    const file = fileOf(SETTINGS, FOCUS), model = fileOf(SETTINGS, PLAIN);
    bindDeviceCaps(capHolders(file.elements), { ui: { deviceCaps: saidBy('keys', model) } as never, sibling: (moment) => (moment === PLAIN ? model : null) }, { keys: PLAIN, pad: FOCUS });
    expect(legendOf(file)).toEqual(legendOf(fileOf(SETTINGS, PLAIN)));
  }, READS_FILES_MS);
});

describe('the letters are the app\'s', () => {
  it('a cap of a legend bears the letters of the row its line names, and Back\'s cap the letters said of Back', () => {
    const file = fileOf(SETTINGS, FOCUS);
    const legend = legendOf(file), kids = legend.children!;
    const [first, second] = kids.filter((kid) => kid.text_key?.startsWith(REMAP) === true).map((line) => line.text_key!.slice(REMAP.length));
    const said = saidBy('pad', file), [a, b] = [said.words[first!]![NONE]!, said.words[second!]![NONE]!];
    // A GUARD (row O4205): the letters of the two rows and of Back's cap, as carried, are borne once each. Alike, the trade below would say what stands already.
    expect([a, b, kids[kids.findIndex((kid) => kid.text_key === BACK) - 1]!.text].filter((borne, at, all) => all.indexOf(borne) !== at), 'the letters borne twice').toEqual([]);
    // The two rows trade their letters, and Back is said with the first row's.
    deviceCaps([legend], { ...said, words: { ...said.words, [first!]: [b], [second!]: [a] }, back: a });
    const letters = (key: string): string | undefined => kids[kids.findIndex((kid) => kid.text_key === key) - 1]!.text;
    expect([letters(`${REMAP}${first}`), letters(`${REMAP}${second}`), letters(BACK)]).toEqual([b, a, a]);
  }, READS_FILES_MS);

  it('a cap that takes the letters another cap of the legend bears takes that cap\'s part and width', () => {
    const file = fileOf(SETTINGS, FOCUS);
    const legend = legendOf(file), kids = legend.children!;
    const backCap = structuredClone(kids[kids.findIndex((kid) => kid.text_key === BACK) - 1]!);
    const row = kids.find((kid) => kid.text_key?.startsWith(REMAP) === true)!.text_key!;
    const cap = kids[kids.findIndex((kid) => kid.text_key === row) - 1]!;
    expect(cap.part, 'the two caps are of two parts').not.toBe(backCap.part);
    const said = saidBy('pad', file);
    deviceCaps([legend], { ...said, words: { ...said.words, [row.slice(REMAP.length)]: [backCap.text!] } });
    expect([cap.text, cap.part, cap.box![2]]).toEqual([backCap.text, backCap.part, backCap.box![2]]);
  }, READS_FILES_MS);

  it('a tool bears the letters of its row; a row that holds none draws no cap and gives up the cap\'s room', () => {
    const hand = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment);
    const [one, two] = tools(hand), said = saidBy('keys', hand);
    const padded = tools(hand).find((tool) => tool.pad !== undefined && tool !== one)!;
    // A GUARD (row O4205): the first two tools bear different letters as carried. Alike, the first would bear the second's before anything is said.
    expect(said.words[rowOf(one!)], 'what is said of the first tool against what is said of the second').not.toEqual(said.words[rowOf(two!)]);
    deviceCaps(tools(hand), { ...said, words: { ...said.words, [rowOf(one!)]: said.words[rowOf(two!)]!, [rowOf(padded)]: [] } });
    expect(capsOf(one!.children!).map((cap) => cap.text)).toEqual(said.words[rowOf(two!)]);
    expect(capsOf(padded.children!)).toEqual([]);
    expect(padded.pad, 'the room kept for a cap').toBeUndefined();
  }, READS_FILES_MS);
});

describe('a holder of the other device\'s caps, or of none, on a button', () => {
  it('with no moment of the device: the other device\'s caps are not drawn, on a tool and on a card, and a tool gives up their room', () => {
    const hand = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment);
    const before = capsOf(cards(hand)).length;
    expect(before, 'the caps of the cards as laid').toBeGreaterThan(NONE);
    bindDeviceCaps([...tools(hand), ...cards(hand)], { ui: { deviceCaps: { by: 'pad', words: {}, back: null, confirm: null } } as never, sibling: () => null }, HAND_STANDARD.moment);
    expect(capsOf(hand.elements)).toEqual([]);
    for (const tool of tools(hand)) expect(tool.pad, tool.name).toBeUndefined();
  }, READS_FILES_MS);

  it('the moment asked for is the data\'s moment of the device', () => {
    const hand = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment);
    const asked: string[] = [];
    bindDeviceCaps(tools(hand), { ui: { deviceCaps: { by: 'pad', words: {}, back: null, confirm: null } } as never, sibling: (moment) => { asked.push(moment); return null; } }, HAND_STANDARD.moment);
    expect(asked).toEqual([deviceMoment(HAND_STANDARD.moment, 'pad')]);
  }, READS_FILES_MS);

  it('a tool that bears no cap takes the caps of the device\'s moment, the room it keeps for them and the boxes of its worded children, and keeps its own words', () => {
    const model = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment), bare = fileOf(HAND_STANDARD.id, HAND_STANDARD.moment);
    // A hand as a touch shape carries it: no cap on a tool, no room kept, each worded child the button's whole width.
    for (const tool of tools(bare)) {
      tool.children = (tool.children ?? []).filter((kid) => !isCap(kid)).map((kid) => ({ ...kid, box: [kid.box![0]!, kid.box![1]!, tool.box![2]!, kid.box![3]!] }));
      delete tool.pad;
      tool.vars = { ...(tool.vars ?? {}), [MARK]: tool.name };
    }
    deviceCaps(tools(bare), saidBy('keys', model), () => model.elements);
    for (const [at, tool] of tools(bare).entries()) {
      // What the binder wrote on the button stands; all else of it is the device's.
      expect(tool, tool.name).toEqual({ ...tools(model)[at]!, vars: { ...(tools(model)[at]!.vars ?? {}), [MARK]: tool.name } });
    }
  }, READS_FILES_MS);
});
