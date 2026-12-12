// THE BANNER OF THE SAVE LAID ON A FILE THAT HOLDS NONE (src/ui/save-banner.ts; game-plan/SCREENS-menus.md l.511,
// rule BN; game-plan/LEAD-RULINGS.md l.447 and l.488, LR365). Every carried file of every screen, in the four
// families at the three Text sizes, under each of the two banners: one clause, one test. What a file says of a
// screen as its binder leaves it is asked of the page in tests/app/banner-laid.test.ts.
// No number of the game is typed here.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BANNERS } from '../../src/ui/binders/g2/trouble';
import { screens as PAUSE_SCREENS } from '../../src/ui/binders/pause';
import { screens as RESULT_SCREENS } from '../../src/ui/binders/results';
import { takesPress } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { BANNER_PART, bannerForm, bannerIn, HEADER_PART, ownMoment, standBanner } from '../../src/ui/save-banner';
import type { Stood } from '../../src/ui/save-banner';
import { FAMILIES, textScales } from '../../src/ui/window-rule';

type Box = [number, number, number, number];
const ROOT = new URL('../../src/ui/layouts/', import.meta.url);
const read = (path: string): LayoutFile => JSON.parse(readFileSync(new URL(path, ROOT), 'utf8')) as LayoutFile;
/** The tail of a file's name at a Text size, as the carried files are named (src/ui/layouts.ts `layoutPath`). */
const PCT = 100; // per cent: a unit
const tailOf = (scale: number): string => (scale === textScales()[0] ? '' : `_t${scale * PCT}`);

interface Case { at: string; screen: string; trouble: (typeof BANNERS)[number]; file: LayoutFile; form: LayoutFile; stood: Stood }
/** Every carried file of a screen under each banner, with the form of its own family and Text size. */
const CASES: Case[] = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((dir) => readdirSync(new URL(`${dir.name}/`, ROOT)).flatMap((name) => {
  const file = read(`${dir.name}/${name}`);
  const family = FAMILIES.find((f) => f === file.shape);
  if (family === undefined) return [];
  const tail = tailOf(file.text_scale);
  return BANNERS.map((trouble) => {
    const from = bannerForm(trouble)!;
    const form = read(`${from.id}/${from.moment}_${family}${tail}.json`);
    return { at: `${dir.name}/${name} under ${trouble}`, screen: dir.name, trouble, file, form, stood: standBanner(file, trouble, form) };
  });
}));
const of = (how: Stood['how']): Case[] => CASES.filter((c) => c.stood.how === how);

const box = (el: LayoutElement): Box => el.box as Box;
const foot = (b: Box): number => b[1] + b[3];
const meets = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < foot(b) && foot(a) > b[1];
/** Every piece with its box in the file's own units: a child's box is told from its parent's corner. */
function pieces(list: readonly LayoutElement[], x = 0, y = 0): { el: LayoutElement; box: Box }[] {
  return list.flatMap((el) => {
    if (el.box === undefined) return [];
    const b = box(el);
    const at: Box = [x + b[0], y + b[1], b[2], b[3]];
    return [{ el, box: at }, ...pieces(el.children ?? [], at[0], at[1])];
  });
}
const isDim = (el: LayoutElement): boolean => el.dim !== undefined && el.dim !== false;
/** The banner as a case laid it: the last piece. */
const laidBanner = (c: Case): LayoutElement => c.stood.file.elements[c.stood.file.elements.length - 1]!;
/** The banner of the case's form, and the step a view moves down under it. */
const formOf = (c: Case) => { const held = bannerIn(c.form)!; return { banner: held.banner, gap: held.gap, step: box(held.banner)[3] + held.gap }; };
/** The view's own pieces before and after, pair by pair (the banner is the one piece more). */
const pairs = (c: Case): { was: LayoutElement; now: LayoutElement }[] => c.file.elements.map((was, i) => ({ was, now: c.stood.file.elements[i]! }));
/** How far a piece moved down and how much shorter it is. */
const change = (p: { was: LayoutElement; now: LayoutElement }): { down: number; shorter: number } => (p.was.box === undefined ? { down: 0, shorter: 0 } : { down: box(p.now)[1] - box(p.was)[1], shorter: box(p.was)[3] - box(p.now)[3] });

describe('the banner of the save laid on every carried file (rule BN)', () => {
  it('reads every carried file of the four families at the three Text sizes, and each of the four ways is met', () => {
    expect(new Set(CASES.map((c) => c.file.shape))).toEqual(new Set(FAMILIES));
    expect(new Set(CASES.map((c) => c.file.text_scale))).toEqual(new Set(textScales()));
    for (const how of ['own', 'under', 'over', 'none'] as const) expect(of(how).length, how).toBeGreaterThan(0);
  });

  it('the form of each banner holds the part with its words and its offers, and a gap under it', () => {
    const bare = CASES.filter((c) => { const held = bannerIn(c.form); return held === null || !(held.gap > 0) || (held.banner.children ?? []).length === 0; });
    expect(bare.map((c) => c.at)).toEqual([]);
  });

  it('never changes the file it is given', () => {
    const changed: string[] = [];
    for (const c of CASES) {
      const before = JSON.stringify(c.file);
      standBanner(c.file, c.trouble, c.form);
      if (JSON.stringify(c.file) !== before) changed.push(c.at);
    }
    expect(changed).toEqual([]);
  });

  it('a file that holds the banner already is answered as it is', () => {
    const holding = CASES.filter((c) => c.file.elements.some((el) => el.part === BANNER_PART));
    expect(holding.length).toBeGreaterThan(0);
    expect(holding.filter((c) => c.stood.how !== 'own' || c.stood.file !== c.file).map((c) => c.at)).toEqual([]);
    expect(of('own').filter((c) => !holding.includes(c)).map((c) => c.at)).toEqual([]);
  });

  it('where it is not laid the file is answered as it is, with the reason', () => {
    expect(of('none').filter((c) => c.stood.file !== c.file || c.stood.how !== 'none' || c.stood.why.length === 0).map((c) => c.at)).toEqual([]);
  });

  it('a screen the notices compose under its banner themselves is left to its binder: answered as it is wherever its file holds none', () => {
    const theirs = CASES.filter((c) => ownMoment(c.file, c.trouble) !== null);
    expect(theirs.length).toBeGreaterThan(0);
    // The moment they name is a carried file of the notices in the screen's own family and Text size.
    const from = bannerForm(theirs[0]!.trouble)!;
    expect(theirs.filter((c) => { try { read(`${from.id}/${ownMoment(c.file, c.trouble)}_${c.file.shape}${tailOf(c.file.text_scale)}.json`); return false; } catch { return true; } }).map((c) => c.at)).toEqual([]);
    expect(theirs.filter((c) => c.stood.how !== 'own' && (c.stood.how !== 'none' || c.stood.file !== c.file)).map((c) => c.at)).toEqual([]);
    expect([...of('under'), ...of('over')].filter((c) => theirs.includes(c)).map((c) => c.at)).toEqual([]);
  });

  it('laid, it is the one piece more and the last: the form\'s own banner with all it holds, as wide and as high as composed', () => {
    const wrong = [...of('under'), ...of('over')].filter((c) => {
      const [form, laid] = [formOf(c).banner, laidBanner(c)];
      const [fx, , fw, fh] = box(form);
      const [lx, , lw, lh] = box(laid);
      return c.stood.file.elements.length !== c.file.elements.length + 1 || laid.part !== BANNER_PART || JSON.stringify(laid.children) !== JSON.stringify(form.children) || lx !== fx || lw !== fw || lh !== fh;
    });
    expect(wrong.map((c) => c.at)).toEqual([]);
  });
});

describe('over a prompt (LR365: "at the top of the design box, outside the prompt, in the place it holds on every screen")', () => {
  it('a file with a dim layer is a prompt, and no other file is laid so', () => {
    expect(of('over').filter((c) => !c.file.elements.some(isDim)).map((c) => c.at)).toEqual([]);
    expect(of('under').filter((c) => c.file.elements.some(isDim)).map((c) => c.at)).toEqual([]);
  });

  it('the prompt is not moved: every piece of it is the piece it was', () => {
    expect(of('over').filter((c) => pairs(c).some((p) => p.was !== p.now)).map((c) => c.at)).toEqual([]);
  });

  it('the banner lies in its form\'s own place', () => {
    expect(of('over').filter((c) => JSON.stringify(box(laidBanner(c))) !== JSON.stringify(box(formOf(c).banner))).map((c) => c.at)).toEqual([]);
  });

  it('it lies on no control of the prompt, and a prompt it would lie on a control of is left as it was', () => {
    const onControl = (c: Case): boolean => pieces(c.file.elements.slice(c.file.elements.map(isDim).lastIndexOf(true) + 1)).some((p) => takesPress(p.el) && meets(p.box, box(formOf(c).banner)));
    expect(of('over').filter(onControl).map((c) => c.at)).toEqual([]);
    const prompts = CASES.filter((c) => c.file.elements.some(isDim) && c.stood.how !== 'own' && ownMoment(c.file, c.trouble) === null);
    expect(prompts.filter((c) => onControl(c) !== (c.stood.how === 'none')).map((c) => c.at)).toEqual([]);
  });

  it('it stands on the Pause, on each of its prompts and on Victory in the four families at the three Text sizes', () => {
    const victory = RESULT_SCREENS.filter((id) => CASES.some((c) => c.screen === id && c.file.elements.some(isDim)));
    expect(victory.length).toBeGreaterThan(0);
    const owed = CASES.filter((c) => [...PAUSE_SCREENS, ...victory].includes(c.screen as never));
    expect(new Set(owed.map((c) => `${c.file.shape} ${c.file.text_scale}`)).size).toBe(FAMILIES.length * textScales().length);
    // 'own': the screen's own file is composed with the banner in it and the room it takes (the roomed moments
    // of src/ui/binders/g2/banner-room.ts, row O3019; the scaffold builder's yes of Dec 11, 2026, 7:41 AM MT), so
    // the banner stands there too. 'none' and 'under' stay red here.
    expect(owed.filter((c) => c.stood.how !== 'over' && c.stood.how !== 'own').map((c) => c.at)).toEqual([]);
  });
});

describe('under the header bar of a view (BN: "directly under the header bar where the view has one ... What is under it moves down by its height and a scrolling frame gives the room; a fixed dock does not move")', () => {
  /** The line of a view: what begins at or under it is under the banner. */
  const lineOf = (c: Case): number => { const header = c.file.elements.find((el) => el.part === HEADER_PART && el.box !== undefined); return header === undefined ? box(formOf(c).banner)[1] : foot(box(header)); };
  const underIt = (c: Case) => pairs(c).filter((p) => p.was.box !== undefined && box(p.was)[1] >= lineOf(c));
  const lists = (c: Case) => underIt(c).filter((p) => p.was.clip === 'y');
  const dockFrom = (c: Case): number => Math.max(...lists(c).map((p) => foot(box(p.was))));

  it('some view with a header bar and some view with none is laid so', () => {
    expect(of('under').some((c) => c.file.elements.some((el) => el.part === HEADER_PART))).toBe(true);
  });

  it('the banner begins the form\'s gap under the header bar, and in its form\'s own place where the view has no bar', () => {
    const wrong = of('under').filter((c) => {
      const header = c.file.elements.find((el) => el.part === HEADER_PART && el.box !== undefined);
      const { banner, gap } = formOf(c);
      return box(laidBanner(c))[1] !== (header === undefined ? box(banner)[1] : foot(box(header)) + gap);
    });
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('nothing that begins over the line moves, and every piece keeps its place from side to side and its width', () => {
    const wrong = of('under').filter((c) => pairs(c).some((p) => p.was.box !== undefined && ((box(p.was)[1] < lineOf(c) && p.was !== p.now) || box(p.was)[0] !== box(p.now)[0] || box(p.was)[2] !== box(p.now)[2])));
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('a fixed dock does not move: no piece that begins at or under the foot of the lowest list', () => {
    const wrong = of('under').filter((c) => underIt(c).some((p) => box(p.was)[1] >= dockFrom(c) && p.was !== p.now));
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('what is under it and over the dock moves down by the banner\'s height and the gap, each piece as high as it was but a list and the frame that holds one whole', () => {
    const wrong = of('under').filter((c) => underIt(c).filter((p) => box(p.was)[1] < dockFrom(c)).some((p) => {
      const { down, shorter } = change(p);
      const gives = p.was.clip === 'y' || lists(c).some((l) => box(p.was)[0] <= box(l.was)[0] && box(p.was)[1] <= box(l.was)[1] && box(p.was)[0] + box(p.was)[2] >= box(l.was)[0] + box(l.was)[2] && foot(box(p.was)) >= foot(box(l.was)));
      return down !== formOf(c).step || shorter !== (gives ? formOf(c).step : 0);
    }));
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('a scrolling frame gives the room: every list under it is shorter by the step, and keeps the height of its tallest row', () => {
    const wrong = of('under').filter((c) => lists(c).length === 0 || lists(c).some((p) => change(p).shorter !== formOf(c).step || box(p.now)[3] < Math.max(0, ...(p.was.children ?? []).flatMap((kid) => (kid.box === undefined ? [] : [box(kid)[3]])))));
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('a frame that gives the room keeps every piece laid in it inside it', () => {
    const wrong = of('under').filter((c) => pairs(c).some((p) => p.now.clip !== 'y' && change(p).shorter > 0 && (p.now.children ?? []).some((kid) => kid.box !== undefined && foot(box(kid)) > box(p.now)[3])));
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('the view ends where it ended: nothing that moved ends lower than the lowest piece over the dock ended before', () => {
    const wrong = of('under').filter((c) => {
      const over = underIt(c).filter((p) => box(p.was)[1] < dockFrom(c));
      const lowest = Math.max(...over.map((p) => foot(box(p.was))));
      return over.some((p) => foot(box(p.now)) > lowest);
    });
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('no two pieces meet that did not meet before', () => {
    const wrong = of('under').filter((c) => { const all = pairs(c).filter((p) => p.was.box !== undefined); return all.some((p, i) => all.slice(0, i).some((q) => !meets(box(p.was), box(q.was)) && meets(box(p.now), box(q.now)))); });
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('the banner lies on no piece of the view but its grounds: on no control, no word and no plate', () => {
    const wrong = of('under').filter((c) => pieces(c.stood.file.elements.slice(0, -1).filter((el) => el.bleed !== true)).some((p) => meets(p.box, box(laidBanner(c)))));
    expect(wrong.map((c) => c.at)).toEqual([]);
  });

  it('a view that cannot give the room so is left as it was and says which piece of it refuses, or that no list stands under the line', () => {
    const views = of('none').filter((c) => !c.file.elements.some(isDim) && ownMoment(c.file, c.trouble) === null);
    expect(views.length).toBeGreaterThan(0);
    const noList = views.filter((c) => lists(c).length === 0);
    expect(noList.length).toBeGreaterThan(0);
    expect(noList.filter((c) => c.stood.how === 'none' && !c.stood.why.includes('no list')).map((c) => c.at)).toEqual([]);
    const named = (c: Case): boolean => c.stood.how === 'none' && pieces(c.file.elements).some((p) => c.stood.how === 'none' && c.stood.why.includes(`"${p.el.name}"`));
    expect(views.filter((c) => lists(c).length > 0 && !named(c)).map((c) => c.at)).toEqual([]);
  });
});
