/**
 * THE LAYOUT SCRIPT OF THE LEVEL UP HAND (kit/addenda/037-level-up-is-a-moment.md, the plan's point 6 and rules 4
 * and 8; kit/addenda/038-level-up-keeps-one-margin.md, the plan's point 3 and rules 3 and 4; the lead's sa145 of
 * Dec 12, 2026: "Your script lays the three layouts of the plans point 6 from its points, none by hand").
 *
 * What a hand SAYS is read from the carried moment (src/ui/layouts/level_up/<moment>_<window>.json: its cards,
 * their names, tags, pictures, pips and lines, its tools and their counts) and what stays of the HUD from the HUD's
 * own file (src/ui/layouts/hud/hud_wave_<window>.json). WHERE each piece stands is reckoned here from the plan's
 * figures, which are written once in lay-hand.inputs.json and typed nowhere else. No file is laid by hand:
 *
 *   node src/ui/lay-hand.mjs            writes src/ui/laid/level_up/
 *   node src/ui/lay-hand.mjs --check    exit 1 where a file there is not what this script lays
 *   node src/ui/lay-hand.mjs --fit      the measure of fit, one line a file
 *
 * STAND-INS, said in every file it lays (`proposals`): the four tools are the kit's small button at 48 by 48 pt and
 * its count badge, not the round tool of row O3525; the soft dark plate behind LEVEL UP and the shade behind the
 * hint are plain fills, not painted; a partner's small icon carries no mark EVO (the game has no such word).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (path) => JSON.parse(readFileSync(join(HERE, path), 'utf8'));

export const INPUTS = read('lay-hand.inputs.json');
const rules = read('../data/ui/rules.json');
const ink = read('face-ink.json');
const faceWidths = read('face-widths.json');
const strings = read('../data/text.json').strings;
const styles = read('../data/ui/styles.json');
const register = read('../../public/assets/ui/kit/register.json');

export const SCREEN = 'level_up';
export const HUD = ['hud', 'hud_wave'];
export const OUT = join(HERE, 'laid', SCREEN);
/** The windows this script lays today: those the inputs hold figures for. */
export const FAMILIES = Object.keys(INPUTS.families);
export const TEXT_SCALES = rules.text_scales;
/** A file's ending by its Text size, as the carried files are named. */
export const ending = (scale) => (scale === TEXT_SCALES[0] ? '' : `_t${Math.round(scale * 100)}`);
const r1 = (n) => Math.round(n * 10) / 10;
/** The grain of a laid box: a tenth of a point (`r1`). A thing that must not cross a line keeps one grain of it clear. */
const GRAIN = 1 / 10;
const box = (x, y, w, h) => [r1(x), r1(y), r1(w), r1(h)];

/** The moments of the hand: the carried files of the screen for the first window, at the first Text size. */
export function moments(family = FAMILIES[0]) {
  const tail = `_${family}.json`;
  return readdirSync(join(HERE, 'layouts', SCREEN)).filter((name) => name.endsWith(tail)).map((name) => name.slice(0, -tail.length)).sort();
}
/**
 * What a moment's hand says: its carried file at the first Text size, for every Text size. The carried files of
 * the larger sizes are another form (rows and an open pane, `card pane`), which addendum 037 rule 8 ends: "At
 * Text size 125% and 150% the letters grow and the cards keep their width".
 */
export const carried = (moment, family) => read(join('layouts', SCREEN, `${moment}_${family}.json`));
export const hudFile = (family, scale) => read(join('layouts', HUD[0], `${HUD[1]}_${family}${ending(scale)}.json`));

const WEIGHT = '700';
const CAPS = ink.weights[WEIGHT].caps;
/** The deepest tail of the face under its baseline, in em (face-ink.json `tails`). */
const TAIL = Math.max(...Object.values(ink.weights[WEIGHT].tails));
/** How far a frame's band reaches in from its outer edge at an element's corner (src/ui/kit-register.ts `frameIn`). */
function bandOf(el) {
  const row = register.parts[el.part];
  if (row === undefined || row.kind !== 'frame' || row.slice_pt === undefined) throw new Error(`lay-hand: "${el.name}" is drawn by "${el.part}", no frame of the kit's register`);
  const told = [row.band_pt].flat().filter((n) => typeof n === 'number');
  const own = told.length > 0 ? Math.max(...told) : row.floor_inset_pt;
  if (typeof own !== 'number') throw new Error(`lay-hand: the register tells no band of "${el.part}"`);
  return own * ((el.slice_pt ?? row.slice_pt) / row.slice_pt);
}
const ADV = faceWidths.faces.display[WEIGHT].plain;
/** The width of a line of words in the game's face, in points (src/ui/face-widths.json, widths in em). */
export function wide(text, size, trackingEm = 0) {
  let em = 0;
  for (let i = 0; i < text.length; i++) {
    em += ADV.adv[text[i]] ?? ADV.adv['0'];
    if (i > 0) em += ADV.pair[text[i - 1] + text[i]] ?? 0;
  }
  return (em + trackingEm * text.length) * size;
}
/** The words of a text key with its plain blanks filled (the page's own filler is src/ui/words.ts). */
export function said(el) {
  if (el.text !== undefined) return el.text;
  const text = strings[el.text_key];
  if (text === undefined) return el.name_id ?? '';
  return text.replace(/\{(\w+)\}/g, (whole, name) => (el.vars && name in el.vars ? String(el.vars[name]) : whole));
}

const kids = (el) => el.children ?? [];
const named = (els, name) => els.find((el) => el.name === name);
const copy = (el, keys) => Object.fromEntries(keys.filter((key) => el[key] !== undefined).map((key) => [key, el[key]]));
const WORDS = ['text_key', 'vars', 'text', 'name_id'];
const isRow = (el) => /^(weapon|relic) slot /.test(el.name);
const TAG_STYLE = 'badge_gold';

/** What a carried card says, by the names the planning's files give its pieces. */
function cardSays(card) {
  const own = card.name.slice('card '.length);
  const all = kids(card);
  const badges = all.filter((el) => el.name.startsWith('badge '));
  return {
    own,
    tags: badges.filter((el) => el.style === TAG_STYLE),
    kind: badges.find((el) => el.style !== TAG_STYLE),
    well: named(all, `${own} well`),
    art: named(all, `${own} art`),
    partners: all.filter((el) => / picture \d+$/.test(el.name) && el.picture !== undefined),
    name: named(all, `${own} name`),
    rank: named(all, `${own} rank`),
    line: named(all, `${own} description`) ?? named(all, `${own} stat 1`),
  };
}

// The two hand lessons travel separately or on one plate. Read both slots even
// when the second is empty. A misplaced or unmeasurable line is not a hint.
function handLessons(family, scale) {
  const groups = ['teach_first_hand', 'teach_second_hand'].map((moment) => {
    const file = read(join('layouts', 'teach_captions', nameOfFile(family, moment, scale)));
    const plates = file.elements.filter((el) => el.part === 'plate.lesson');
    if (file.screen_id !== 'teach_captions' || file.shape !== family || file.text_scale !== scale || plates.length > 1)
      throw new Error(`lay-hand: unexpected teaching slot ${moment} at ${family} ${scale}`);
    if (!plates.length) return [];
    const lines = kids(plates[0]).filter((el) => el.part !== 'plate.lesson.stud');
    if (!lines.length || plates[0].role !== 'read') throw new Error(`lay-hand: empty or unreadable ${moment}`);
    return lines.map((el) => {
      const text = strings[el.text_key];
      if (el.style !== 'small_bold' || !el.scales || el.text !== undefined || el.vars !== undefined ||
          !text || [...text].some((ch) => !Number.isFinite(ADV.adv[ch])))
        throw new Error(`lay-hand: cannot measure ${moment} line ${el.name}`);
      return el.text_key;
    });
  });
  const keys = groups.flat();
  if (!groups[0].length || keys.length !== 2 || keys[0] === keys[1])
    throw new Error(`lay-hand: incomplete hand teaching at ${family} ${scale}`);
  return groups.filter((group) => group.length);
}

/**
 * One hand laid: the file, and the measure of how it fits. `fits` is false where the cards cannot be as high as
 * what they say needs while the rule of 038 holds and the picture well stands at its least (THE WELL GIVES); the
 * file is laid all the same, the cards at their need, and the
 * figure says by how much (`short`), for the lead (sa145: "what does not fit comes to me as figures").
 */
export function layHand(family, moment, scale) {
  // PICK: the small measures no line of 037 or 038 gives for a window (the pads of a tag, of the pill, of the
  // plate and of the shade, the pips, a partner's small icon, the leading of a card's line, the two plain fills)
  // stand once in lay-hand.inputs.json under `picks`, each with what it was taken from. To undo one: its figure
  // there, and `node src/ui/lay-hand.mjs` lays every file anew.
  const f = INPUTS.families[family], p = INPUTS.picks, t = INPUTS.tools, rule = INPUTS.rule;
  const shape = rules.shapes[family];
  const [W, H] = f.window_pt;
  const hand = carried(moment, family);
  const hud = hudFile(family, scale);
  const hudEls = hud.elements.filter((el) => el.pin !== undefined || el.role !== undefined || el.style !== undefined);
  const rows = hudEls.filter(isRow);
  const rowsFoot = Math.max(...rows.map((el) => el.box[1] + el.box[3]));
  const xp = named(hudEls, 'experience bar');

  // THE ONE MARGIN (038, the plan's point 3 and its home bar line). PICK: never less than the window's own bottom
  // margin (rules.json design_box), so that no tool leaves the safe box of the window rule.
  const inset = rules.window_rule.reference_insets[family][1];
  const M = Math.max(f.margin_pt, inset + rule.inset_plus_pt, H - shape.design_box[3]);

  // THE HEADING: the letters' ink top at M; the pill as far under their foot as the plan lays it.
  const L = f.letters_pt, inkH = CAPS * L;
  const pillUnder = f.pill_pt[0] - (f.margin_pt + inkH);
  const pillH = (f.pill_pt[1] - f.pill_pt[0]) * scale;
  const pillTop = M + inkH + pillUnder, pillFoot = pillTop + pillH;

  // THE TOOLS: the circles' rim M over the bottom edge; the count plates' top over the circles' top.
  const toolsFoot = H - M, toolsTop = toolsFoot - f.tool_pt, countsTop = toolsTop - t.count_rise_pt;

  // THE CARDS between them: what a card says, top to bottom, and the height that needs.
  const cards = hand.elements.filter((el) => el.name.startsWith('card ')).map((el) => ({ el, says: cardSays(el) }));
  const rise = p.tag_rise_pt * scale;
  const kindH = p.kind_pt * scale, nameH = f.name_pt;
  // What a card says under its name: the letters' size and a line's height at this Text size. Its box is NEVER
  // LOWER THAN ITS LINES, laid up to the grain: the page sets a block of lines by its ink only where the box holds
  // them (src/ui/strip-words.ts `capsOnPlates`: a block higher than its box is left as laid), and at Text 150 two
  // lines of 22.425 pt in a box rounded to 44.8 pt were left so.
  const lineSize = f.line_pt * scale, linePitch = lineSize * p.line_height;
  const lineH = r1(f.line_lines * linePitch) < f.line_lines * linePitch ? r1(f.line_lines * linePitch) + GRAIN : r1(f.line_lines * linePitch);
  // The picture well of a card at its plan's side (`icon_pt`); see THE WELL GIVES below for where it stands smaller.
  let wellH = f.icon_pt;
  const stack = (says, side = wellH) => [kindH, side, nameH, ...(says.rank ? [p.pip_pt] : []), lineH];
  // THE FOOT OF A CARD (found on the first still, Dec 13, 2026: a statement of two lines ran under the frame's
  // foot): the frame's own band lies inside the card's box, so the last line's ink ends over it. The band as the
  // kit's register tells it at the card's corner (src/ui/kit-register.ts `frameIn`: the widest of the row's
  // `band_pt`, else the floor's inset, at the corner's scale).
  // THE INK AS THE PAGE SETS IT (found on the stills after the first cure, the lead's sa151 (3) of Dec 13, 2026,
  // 1:32 AM MT: "at Text 100 the tails of the lower line reach the inner dark line of the rim, no clear row
  // between"; the first cure reckoned the ink as a browser lays a line, the face in the middle of the line's
  // height, and MEASURED on the stills the last baseline stood 2 pt lower). The page's own sums, mirrored here as
  // `bandOf` mirrors `frameIn` (src/ui/strip-words.ts `capsOnPlates`, the lead's ruling (A) of Dec 7, 2026: "a
  // block of lines by the top of its first capitals and its last baseline"; src/ui/paint.ts `wordPlace`): the
  // middle of the block's ink, from the top of the first line's capitals (drawn on the rows of their height and
  // one more, in the window's own pixels) to the last baseline, stands on the middle of the box; the first
  // baseline is then put on a whole point, so it may stand half a point lower; the deepest tail of the face
  // (face-ink.json) hangs under the last baseline. `air` is what of the box is left under that tail: less than
  // nothing where the tail hangs out of the box.
  // PICK (sa151 (3) and the plan are silent on whether a card's foot follows its own letters): reckoned for a box
  // full of lines and the face's deepest tail, the lowest a saying can end, whatever a card says: a saying of
  // fewer lines or of no tail ends higher, every card of every hand has one foot and no card changes height with
  // its letters. Undo: reckon `air` from the saying's own lines and letters, a card at a time.
  // PICK (the lead's sa150 (1) says what a card says stays over the foot band and is silent on where the saying
  // ends; kit/addenda/038-level-up-keeps-one-margin.md l.63 measures the upper gap to the ink, not to the text's
  // box, and the foot is read the same): the foot is measured to the INK of the last line. Read by the deputy,
  // no line against (floor reader 5, Dec 13, 2026, 1:24 AM MT). Undo: take `- air` out of `footOf`, the foot
  // is then measured to the text's box; lay anew (node src/ui/lay-hand.mjs).
  const capRows = (Math.round(CAPS * lineSize * shape.px_per_pt) + 1) / shape.px_per_pt;
  const air = lineH / 2 - ((capRows + (f.line_lines - 1) * linePitch) / 2 + 1 / 2 + TAIL * lineSize);
  // PICK OF THE LEAD'S (sa151 (3): "my wish is that no tail touches that line at any Text size (one clear point,
  // or what your rule gives)"): `foot.clear_pt` of the inputs stands clear between the deepest tail and the band.
  // Undo: that one figure. PICK of mine with it (no file tells where the frame's inner dark line lies; MEASURED
  // on the stills it lies inside the band, 6.5 to 6.8 pt over the card's foot, the band 7.2 pt): the clear is
  // measured over the register's band, so the tail stands at least that far over the line. Undo: tell the line's
  // place in the kit's register and measure from it in `footOf`.
  // PICK (sa150 and the plan are silent on it): one grain more than the band and its clear, since the card's
  // height and the line's place are each laid to the grain and the ink may not cross. Read by the deputy, no
  // line against. Undo: take `+ GRAIN` out of `footOf` and lay anew (node src/ui/lay-hand.mjs).
  const footOf = (el) => Math.max(p.step_min_pt, bandOf(el) + INPUTS.foot.clear_pt - air + GRAIN);
  const foot = Math.max(...cards.map(({ el }) => footOf(el)));
  const needOf = () => Math.max(...cards.map(({ says }) => rise + stack(says).reduce((a, b) => a + b, 0) + stack(says).length * p.step_min_pt + foot));
  let need = needOf();
  // 038 rule 3 (b): the upper gap is measured to the INK of the hint's letters, not to the text's box: the hint is
  // one line set by its capitals in the middle of its box, so its ink begins `inkUnder` under the box's top.
  const hintH = (f.hint_pt[1] - f.hint_pt[0]) * scale, inkUnder = hintH * (1 - CAPS) / 2;
  const over = f.cards_top_pt - p.tag_rise_pt - f.hint_pt[1];
  // What the cards say with the well at its plan's side: said in the measure of fit beside what they are laid at.
  const full = need;
  let cardH = Math.max(f.card_pt[1], need);
  let gap = (countsTop - pillFoot + inkUnder - hintH - over - rise - cardH) / 2;
  let tagTop = pillFoot + gap - inkUnder + hintH + over;
  const guard = rowsFoot + rule.rows_clear_pt;
  if (tagTop < guard) {
    // 038: "Where that guard and the equal gaps disagree, the cards get shorter; they do not move off centre."
    tagTop = guard;
    gap = tagTop - over - hintH + inkUnder - pillFoot;
    cardH = countsTop - gap - (tagTop + rise);
  }
  // THE WELL GIVES, THE GAPS HOLD. PICK OF THE LEAD'S (sa150 (2) to (4) of Dec 13, 2026, 1:16 AM MT: "THE CARD
  // GETS SHORTER BY ITS PICTURE WELL ALONE ... The letters keep their Text size, no floor is touched, the icon is
  // drawn to the well, the partner icons keep their size"; 038 rule 3 (b), (c) and rule 5 with l.43: the equal
  // gaps and the rows' guard stand and the cards get shorter): where the cards cannot be as high as what they
  // say, the well stands smaller by what is short, never under `well.min_pt`. To undo: that one figure, at the
  // well's side of the plan (`icon_pt`). NOT FITTING is said only where the well at that figure is still short:
  // the file is laid all the same, the cards at their need, and `short` says by how much (sa145).
  const give = Math.min(Math.max(0, need - cardH), Math.max(0, f.icon_pt - INPUTS.well.min_pt));
  if (give > 0) { wellH = f.icon_pt - give; need = needOf(); }
  const short = Math.max(0, need - cardH, -gap);
  const fits = short === 0;
  if (cardH < need) cardH = need;
  const hintTop = tagTop - over - hintH, cardsTop = tagTop + rise;

  const out = [];
  const field = hand.elements.find((el) => el.name.startsWith('the field'));
  if (field) out.push(field);
  for (const el of hudEls) if (!isRow(el)) out.push(el);
  out.push(named(hand.elements, 'dim layer'));
  for (const el of rows) out.push(el);

  // LEVEL UP over its soft dark plate (a plain fill: STAND-IN), inside the room the HUD leaves it.
  const health = named(hudEls, 'health bar'), gold = named(hudEls, 'gold plate');
  const title = { text_key: 'run.card.title' };
  const room = Math.min(INPUTS.heading.plate_max_pt, (gold ? gold.box[0] : W) - (health ? health.box[0] + health.box[2] : 0) - 2 * INPUTS.heading.clear_pt);
  const plateW = Math.min(room, wide(said(title), L, (styles.styles ?? styles).title.tracking_em) + 2 * p.plate_pad_pt[0]);
  const plateTop = Math.max(M - p.plate_pad_pt[1], xp && inset > 0 ? xp.box[1] + xp.box[3] : 0);
  out.push({ name: 'head plate', box: box((W - plateW) / 2, plateTop, plateW, M + inkH + p.plate_pad_pt[1] - plateTop), fill: p.plate_fill, radius: p.plate_radius_pt, pin: 'top' });
  out.push({ name: 'head word', box: box((W - plateW) / 2, M - (L - inkH) / 2, plateW, L), style: 'title', size: L, scales: false, line_height: 1, ...title, pin: 'top' });

  // THE PILL: the new level, and "1 of 3" where the carried moment holds its counter.
  const level = named(hudEls, 'level');
  const counter = named(hand.elements, 'head counter');
  const pillWords = [level && { name: 'head level', ...copy(level, WORDS) }, counter && { name: 'head counter', ...copy(counter, WORDS) }].filter(Boolean);
  const letters = p.pill_letters_pt * scale, pad = p.pill_pad_pt * scale;
  const widths = pillWords.map((el) => wide(said(el), letters));
  const pillW = widths.reduce((a, b) => a + b, 0) + pad * (pillWords.length + 1);
  let x = pad;
  out.push({
    name: 'head pill', box: box((W - pillW) / 2, pillTop, pillW, pillH), role: 'read', part: 'pill.dark', pin: 'top',
    children: pillWords.map((el, i) => { const child = { ...el, box: box(x, 0, widths[i], pillH), style: 'number', size: p.pill_letters_pt, scales: true }; x += widths[i] + pad; return child; }),
  });

  // THE HINT over its shade (a plain fill: STAND-IN).
  // PICK: in a pick step of Hold or Banish the step's own words stand in the hint's place, the heading stays
  // LEVEL UP (037 and 038 draw the hand at rest alone and give the pick steps no line of their own). To undo:
  // `hint` is the hint's key in every moment.
  const step = named(hand.elements, 'head word');
  const prompt = step && step.text_key !== title.text_key;
  const hint = prompt ? copy(step, WORDS) : { text_key: 'run.card.hint_read_all' };
  const hintSize = (f.hint_pt[1] - f.hint_pt[0]);
  const hintW = wide(said(hint), hintSize * scale);
  const shade = [p.shade_pad_pt[0] * scale, p.shade_pad_pt[1] * scale];
  // PICK (no line of 037 or 038 says where the hint goes when its line is wider than the room beside the build's
  // rows; at Text 150 on the phone held on its side it is, by the figures of `fit` below): the line stands in the
  // middle of the window, and where it would lie on a row it starts the rule's clear to the right of the rows
  // instead. Nothing is set smaller. To undo: `hintX` is `mid` alone.
  const mid = (W - hintW) / 2 - shade[0];
  const beside = rows.filter((el) => el.box[1] < hintTop + hintH + shade[1] && hintTop - shade[1] < el.box[1] + el.box[3] && el.box[0] < W / 2);
  const rowsRight = beside.length === 0 ? -Infinity : Math.max(...beside.map((el) => el.box[0] + el.box[2]));
  const hintX = Math.max(mid, rowsRight + rule.rows_clear_pt);
  out.push({ name: 'hint shade', box: box(hintX, hintTop - shade[1], hintW + 2 * shade[0], hintH + 2 * shade[1]), fill: p.shade_fill, radius: r1(hintH / 2 + shade[1]), pin: 'centre' });
  out.push({ name: 'hint', box: box(hintX, hintTop, hintW + 2 * shade[0], hintH), style: 'small_bold', size: hintSize, scales: true, line_height: 1, ...hint, pin: 'centre' });

  // THE CARDS in one row, centred; two cards close the gap.
  const [cw] = f.card_pt;
  const rowW = cards.length * cw + (cards.length - 1) * f.card_gap_pt;
  function childrenOf(says, cardH, wellH) {
    const parts = stack(says, wellH);
    const stepH = (cardH - rise - parts.reduce((a, b) => a + b, 0) - foot) / parts.length;
    const inner = cw - 2 * p.card_pad_pt;
    const children = [];
    let y = rise + stepH;
    if (says.kind) children.push({ name: `${says.own} kind word`, box: box(p.card_pad_pt, y, inner, kindH), style: 'ink_tag', size: p.kind_pt, scales: true, line_height: 1, ...copy(says.kind, WORDS) });
    y += kindH + stepH;
    const ix = (cw - wellH) / 2;
    if (says.well) children.push({ ...copy(says.well, ['part']), name: says.well.name, box: box(ix, y, wellH, wellH) });
    if (says.art) {
      const rim = says.well ? says.art.box[0] - says.well.box[0] : 0;
      children.push({ ...copy(says.art, ['picture', 'fit']), name: says.art.name, box: box(ix + rim, y + rim, wellH - 2 * rim, wellH - 2 * rim) });
    }
    says.partners.forEach((partner, n) => children.push({ ...copy(partner, ['picture', 'fit']), name: `${says.own} evo ${n + 1}`, box: box(ix + wellH + p.partner_gap_pt, y + n * (p.partner_pt + p.partner_gap_pt), p.partner_pt, p.partner_pt) }));
    y += wellH + stepH;
    if (says.name) children.push({ name: says.name.name, box: box(p.card_pad_pt, y, inner, nameH), style: says.name.style, size: f.name_pt, scales: false, line_height: 1, ...copy(says.name, WORDS) });
    y += nameH + stepH;
    if (says.rank) {
      const pips = kids(says.rank), pipsW = pips.length * p.pip_pt + (pips.length - 1) * p.pip_gap_pt;
      children.push({ name: says.rank.name, box: box((cw - pipsW) / 2, y, pipsW, p.pip_pt), children: pips.map((pip, n) => ({ ...copy(pip, ['part', 'state']), name: pip.name, box: box(n * (p.pip_pt + p.pip_gap_pt), 0, p.pip_pt, p.pip_pt) })) });
      y += p.pip_pt + stepH;
    }
    if (says.line) children.push({ name: `${says.own} line`, box: box(p.card_pad_pt, y, inner, lineH), style: says.line.style, size: f.line_pt, scales: true, align: 'center', lines: f.line_lines, line_height: p.line_height, ...copy(says.line, WORDS) });
    // The tags on the top edge, in one row, centred on the card.
    const tagH = 2 * rise, tagPad = p.tag_pad_pt * scale, tagSize = INPUTS.floors.text_pt;
    const tagWs = says.tags.map((tag) => wide(said(tag), tagSize * scale) + 2 * tagPad + (tag.icon ? tagSize * scale + p.tag_gap_pt : 0));
    let tx = (cw - tagWs.reduce((a, b) => a + b, 0) - (tagWs.length - 1) * p.tag_gap_pt) / 2;
    says.tags.forEach((tag, n) => {
      children.push({ name: tag.name, box: box(tx, -rise, tagWs[n], tagH), part: tag.part, style: tag.style, size: tagSize, scales: true, ...(tag.icon ? { icon: tag.icon, icon_h: r1(tagSize * scale), gap: p.tag_gap_pt } : {}), ...copy(tag, WORDS) });
      tx += tagWs[n] + p.tag_gap_pt;
    });
    return children;
  }
  const ordinary = cards.map(({ says }) => childrenOf(says, cardH, wellH));
  cards.forEach(({ el }, i) => {
    out.push({ ...copy(el, ['role', 'part', 'slice_pt', 'state', 'picked']), name: el.name, box: box((W - rowW) / 2 + i * (cw + f.card_gap_pt), cardsTop, cw, cardH), pin: 'centre', children: ordinary[i] });
  });

  // G2 only (037 rule 15). One alternate stack, not another copy of the hand.
  // A consumer replaces the hint and its shade with the matching variant, keeps
  // their style and fill, sets each card's y and h, and replaces only the listed
  // child boxes by index. No lesson is painted or counted by the layout file.
  function lessonLane() {
    const q = INPUTS.lesson;
    const fail = (why) => { throw new Error(`lay-hand: ${moment} ${family} ${scale} lesson does not fit: ${why}`); };
    const up = (n) => Math.ceil(n / GRAIN) * GRAIN;
    const height = r1(hintH), pill = r1(pillTop) + r1(pillH);
    const extra = Math.max(0, inset + rule.inset_plus_pt + q.extra_inset_pt - M);
    const tight = scale === Math.max(...TEXT_SCALES);
    const [above, below] = tight ? q.tight_pad_pt : [r1(shade[1]), r1(shade[1])];
    const riseLaid = -r1(-rise); // The actual tag's negative offset rounds towards zero at a tie.
    let h = Math.max(f.card_pt[1], r1(up(full)));
    let y, line;
    if (!tight) {
      // At equality the two gaps consume the free height together. Leave a
      // grain for the independently rounded tag, text box and shade.
      y = r1(up((countsTop - h + pill - inkUnder + height + below + q.clear_pt + GRAIN + r1(rise)) / 2));
      line = r1(pill + countsTop - y - h - inkUnder);
    } else {
      // The pill sets the first safe line; the equal lower gap then sets the
      // cards' foot. A full well takes precedence over the reduced-well guard.
      line = r1(pill + extra + q.pill_clear_pt + above);
      const bottom = countsTop - (line + inkUnder - pill);
      y = r1(bottom - h);
      if (y - riseLaid < guard) {
        y = r1(guard + rule.within_pt - q.guard_reserve_grains * GRAIN + riseLaid);
        h = r1(bottom - y);
      }
    }
    const side = f.icon_pt - Math.max(0, full - h);
    const top = r1(line - above), end = r1(line + height + below), tag = r1(y - riseLaid);
    const mid = line + height / 2, lower = countsTop - y - h;
    const caps = (Math.round(CAPS * hintH * shape.px_per_pt) + 1) / shape.px_per_pt;
    if (!(side >= INPUTS.well.min_pt && tag >= guard && (side >= f.icon_pt || tag <= guard + rule.within_pt)))
      fail(`well ${side}, tag ${tag}, guard ${guard}`);
    if (!(r1(top - pill - extra) >= q.pill_clear_pt && r1(tag - end) >= (tight ? q.tight_clear_pt : q.clear_pt) &&
          mid - caps / 2 - 1 / 2 > top && mid + caps / 2 + 1 / 2 + TAIL * hintH < end))
      fail(`shade ${top} to ${end}, pill ${pill + extra}, tag ${tag}`);
    if (!(lower > extra && Math.abs(mid - CAPS * hintH / 2 - pill - lower) <= rule.within_pt &&
          Math.abs(mid - caps / 2 - pill - lower) + 1 / 2 <= rule.within_pt)) fail('unequal gaps');

    const children = cards.map(({ says }, i) => {
      const delta = {};
      childrenOf(says, h, side).forEach((child, j) => {
        const old = ordinary[i][j];
        if (child.name !== old.name) fail('changed card order');
        if (child.box.some((value, n) => value !== old.box[n])) delta[j] = child.box;
      });
      return delta;
    });
    const across = rows.filter(({ box: b }) => b[1] < end && b[1] + b[3] > top);
    const left = Math.max(shape.design_box[0], ...across.map(({ box: b }) => b[0] + b[2] + rule.rows_clear_pt));
    const variants = handLessons(family, scale).map((group) => {
      const widths = group.map((key) => r1(up(wide(strings[key], hintH) + 2 * shade[0])));
      const width = r1(widths.reduce((sum, n) => sum + n, 0));
      const start = Math.max(left, r1((W - width) / 2));
      if (start + width > shape.design_box[2]) fail(`right edge ${start + width}`);
      for (const el of hudEls) {
        const [x, y, w, h] = el.box;
        if (x < start + width && x + w > start && y < end && y + h > top) fail(el.name);
      }
      let pen = start;
      const lines = group.map((text_key, i) => {
        const rect = box(pen, line, widths[i], height);
        pen += widths[i];
        return { text_key, box: rect };
      });
      return { shade: box(start, top, width, end - top), lines };
    });
    return { y, h, children, variants };
  }

  // THE FOUR TOOLS: no caption (037 rule 5); a count plate on the rim, up and to the right; Skip's plate on the
  // plates' line. STAND-IN: the kit's small button and its count badge.
  const toolsW = t.order.length * f.tool_pt + (t.order.length - 1) * f.tool_gap_pt;
  const radius = f.tool_pt / 2, down = radius - (t.count_pt / 2 - t.count_rise_pt), across = Math.sqrt(radius * radius - down * down);
  t.order.forEach((id, i) => {
    const el = named(hand.elements, `tool ${id}`);
    if (!el) return;
    const tx = (W - toolsW) / 2 + i * (f.tool_pt + f.tool_gap_pt);
    const word = kids(el).find((kid) => kid.icon !== undefined);
    const number = kids(el).find((kid) => kid.vars !== undefined);
    const icon = el.icon ?? (word && word.icon);
    out.push({ ...copy(el, ['role', 'kind', 'part', 'state']), name: el.name, box: box(tx, toolsTop, f.tool_pt, f.tool_pt), ...(icon ? { icon, icon_h: r1(f.tool_pt * t.icon_share) } : {}), pin: 'bottom' });
    const iron = /iron|spent|disabled/.test(el.part ?? '');
    if (number) {
      const w = f.tool_pt + f.tool_gap_pt;
      out.push({ name: `${el.name} xp`, box: box(tx + radius - w / 2, countsTop, w, t.count_pt), part: 'pill.dark.plain', style: number.style, size: t.figure_pt, scales: false, ...copy(number, WORDS), pin: 'bottom' });
    } else if (el.vars && el.vars.charges !== undefined) {
      out.push({ name: `${el.name} count`, box: box(tx + radius + across - t.count_pt / 2, countsTop, t.count_pt, t.count_pt), part: iron ? 'badge.iron' : 'badge', style: 'number', size: t.figure_pt, scales: false, text: String(el.vars.charges), pin: 'bottom' });
    }
  });

  const file = {
    screen: hand.screen, screen_id: hand.screen_id, shape: family,
    proposals: [
      'LAID BY src/ui/lay-hand.mjs from the figures of src/ui/lay-hand.inputs.json; never edited by hand.',
      'STAND-INS: the four tools are the kit\'s small button at its true box with its count badge, not the round tool; the plate behind LEVEL UP and the shade behind the hint are plain fills; a partner\'s small icon carries no mark EVO.',
    ],
    text_scale: scale, elements: out,
    ...(!prompt && family === 'sideways_phone' ? { lessonLane: lessonLane() } : {}),
  };
  return { file, fit: { family, moment, scale, M: r1(M), gap: r1(gap), tagTop: r1(tagTop), guard: r1(guard), cardH: r1(cardH), need: r1(need), fits, short: r1(short), foot: r1(foot), full: r1(full), well: r1(wellH), wellPlan: f.icon_pt } };
}

export const nameOfFile = (family, moment, scale) => `${moment}_${family}${ending(scale)}.json`;
export const textOf = (file) => `${JSON.stringify(file, null, 1)}\n`;
/** Every file the script lays: [name, text, fit]. */
export function laid() {
  const all = [];
  for (const family of FAMILIES) for (const moment of moments(family)) for (const scale of TEXT_SCALES) {
    const { file, fit } = layHand(family, moment, scale);
    all.push([nameOfFile(family, moment, scale), textOf(file), fit]);
  }
  return all;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const mode = process.argv[2];
  const all = laid();
  if (mode === '--fit') {
    for (const [name, , fit] of all) console.log(`${name}: M ${fit.M}, gaps ${fit.gap}, tags' top ${fit.tagTop} (guard ${fit.guard}), cards ${fit.cardH} high (need ${fit.need}), foot ${fit.foot}, ${fit.well < fit.wellPlan ? `THE WELL STANDS SMALLER: ${fit.well} of ${fit.wellPlan} (the cards say ${fit.full} with it whole), ` : ''}${fit.fits ? 'fits' : `NOT FITTING: SHORT by ${fit.short} with the well at its least`}`);
  } else if (mode === '--check') {
    const off = all.filter(([name, text]) => !existsSync(join(OUT, name)) || readFileSync(join(OUT, name), 'utf8') !== text).map(([name]) => name);
    const more = existsSync(OUT) ? readdirSync(OUT).filter((name) => !all.some(([laidName]) => laidName === name)) : [];
    for (const name of off) console.error(`not as laid: ${name}`);
    for (const name of more) console.error(`laid by no script: ${name}`);
    console.log(`${all.length} files, ${off.length} not as laid, ${more.length} laid by no script`);
    process.exit(off.length + more.length > 0 ? 1 : 0);
  } else {
    mkdirSync(OUT, { recursive: true });
    let written = 0;
    for (const [name, text] of all) {
      const path = join(OUT, name);
      if (existsSync(path) && readFileSync(path, 'utf8') === text) continue;
      writeFileSync(path, text);
      written++;
    }
    console.log(`${written} files written to ${OUT}`);
  }
}
