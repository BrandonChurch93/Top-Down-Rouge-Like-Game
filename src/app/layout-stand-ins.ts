// THE STAND-INS THE PAGE DRAWS FROM A CARRIED LAYOUT (row O3873 of work/OWED.md; the lead's ruling sa170 of
// Dec 14, 2026: "a stand-in the page DRAWS from a carried layout", every screen; "the list made from the layouts
// words as the page composes them, less those the page has a painting for"). A carried layout says of an
// element, in its `name` or its `note`, that it is a stand-in or a placeholder: the planning's own word for what
// is owed there. The page's list named none of them. Here each is a row while the page draws it and has no
// painting for it, and no longer:
//   WORDED   the element's name or note holds the whole word stand-in (stand-ins, standin) or placeholder;
//   DRAWN    the composer reached it and it, or a thing laid in it, laid an item: read from the composer's own
//            telling of a depth (src/ui/compose.ts `Depth`), on a copy of the file in which each worded element
//            carries a depth of this file's (a depth nobody waits for lays nothing and moves nothing:
//            tests/app/layout-stand-ins.test.ts holds that on the first file of every screen);
//   PAINTED  it names a part and the kit holds that part, or its picture stands in for a part the kit has cut
//            (src/ui/compose.ts `standInPart`), or its picture is one the site holds (src/ui/item-art.ts
//            `artLaid`). A part the register draws by code and a picture not judged are the kit's own and no
//            stand-in (src/app/screen-stand-ins.ts). Everything else of a box is a face, a plate or a word by code.
// PICK (no line of the plan names the form of these rows; the contract's `SceneStandIn` is kept as it is): one
// id for all of them, `LAYOUT_ROW`; a row's `what` is the element's own name as the file writes it, one row a
// name of a file; its `endsWhen` is the element's own note where it has one. To undo: this file, the fact
// `laid` of src/app/screen-stand-ins.ts and the lines of src/app/game.ts that read `laidRows`.
import type { SceneStandIn } from '../contracts/level-scene';
import { compose, standInPart } from '../ui/compose';
import type { ComposeOptions } from '../ui/compose';
import { artLaid } from '../ui/item-art';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import type { WindowLayout } from '../ui/window-rule';

/** The id of every row of this file. */
export const LAYOUT_ROW = 'ui.layout';
/** The word a carried layout says of what is owed, whole. */
const WORD = /\bstand-?ins?\b|placeholder/i;
/** What every depth this file gives begins with: no carried file and no binder names a depth so. */
const MARK = 'a stand-in of src/app/layout-stand-ins.ts ';
/** What ends a row whose element carries no note. */
const ENDS = 'The page holds a painting for what the layout names here.';

const noteOf = (el: LayoutElement): string => {
  const note = (el as { note?: unknown }).note;
  return typeof note === 'string' ? note : '';
};
const worded = (el: LayoutElement): boolean => WORD.test(el.name) || WORD.test(noteOf(el));
const anyWorded = (els: readonly LayoutElement[]): boolean => els.some((el) => worded(el) || anyWorded(el.children ?? []));

/** True where the page has a painting for the element: the kit's part, or a picture of the site. */
function painted(el: LayoutElement, screen: string, cut: (part: string) => boolean): boolean {
  const part = el.part ?? standInPart(el.picture, cut);
  if (part !== undefined) return cut(part);
  return el.picture !== undefined && artLaid(el, screen) !== null;
}

/**
 * The rows of a file as the page composes it (`lay`, `options`): each element the file words a stand-in or a
 * placeholder that is drawn with no painting, by its own name, in the file's order. The file given is not changed.
 */
export function layoutStandIns(file: LayoutFile, lay: WindowLayout, options: ComposeOptions): SceneStandIn[] {
  if (!anyWorded(file.elements)) return [];
  const copy: LayoutFile = { ...file, elements: structuredClone(file.elements) };
  const marked: { el: LayoutElement; depth: string }[] = [];
  const walk = (el: LayoutElement): void => {
    if (worded(el)) {
      el.depth ??= `${MARK}${marked.length}`;
      marked.push({ el, depth: el.depth });
    }
    for (const child of el.children ?? []) walk(child);
  };
  for (const el of copy.elements) walk(el);
  const drawn = new Set((compose(copy, lay, options).depths ?? []).filter((depth) => depth.to > depth.from).map((depth) => depth.name));
  const cut = options.cut ?? ((): boolean => false);
  const rows = new Map<string, SceneStandIn>();
  for (const { el, depth } of marked) {
    if (rows.has(el.name) || !drawn.has(depth) || painted(el, file.screen_id, cut)) continue;
    const note = noteOf(el);
    rows.set(el.name, { id: LAYOUT_ROW, what: el.name, endsWhen: note.length > 0 ? note : ENDS });
  }
  return [...rows.values()];
}

/** What the page keeps of the file it drew last, for its list: the rows are made when they are asked for, once a file. */
export interface LaidRows {
  /** The page drew this file, composed so. */
  drew(file: LayoutFile, lay: WindowLayout, options: ComposeOptions): void;
  /** The page draws no file. */
  none(): void;
  /** The rows of the file drawn last; none where no file is drawn. */
  rows(): readonly SceneStandIn[];
}

export function laidRows(): LaidRows {
  let last: { by: [LayoutFile, WindowLayout, ComposeOptions]; rows: SceneStandIn[] | null } | null = null;
  return {
    // The places of the lists are copied: the page moves them in the object it handed over.
    drew(file, lay, options) { last = { by: [file, lay, options.scroll === undefined ? options : { ...options, scroll: { ...options.scroll } }], rows: null }; },
    none() { last = null; },
    rows() {
      if (last === null) return [];
      last.rows ??= layoutStandIns(...last.by);
      return last.rows;
    },
  };
}
