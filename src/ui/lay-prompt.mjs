/**
 * Sideways Banish confirmation (037 rule 3; SCREENS-run 1031, 1038–1053).
 * No new measures. layouts/banish_confirm owns the warning, art, layer and
 * buttons. Identify its backing in layouts/level_up at that same text size,
 * then use lay-hand.mjs (including its own base-size card source, scaled HUD
 * and lay-hand.inputs.json). The laid pick on disk must agree byte for byte.
 * These are sample layouts: live selection and replacement belong to the binder.
 *
 *   node src/ui/lay-prompt.mjs          write changed laid/banish_confirm files
 *   node src/ui/lay-prompt.mjs --check  compare only, including missing/extras
 */
import {
  closeSync, constants, fstatSync, ftruncateSync, lstatSync, mkdirSync, openSync,
  readFileSync, readdirSync, realpathSync, writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual as same } from 'node:util';
import { FAMILIES, SCREEN as HAND, TEXT_SCALES, layHand, nameOfFile, textOf } from './lay-hand.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const SCREEN = 'banish_confirm';
export const PANEL = 'panel';
export const OUT = join(HERE, 'laid', SCREEN);
const FAMILY = 'sideways_phone';
const PICK = 'hand_pick_banish';
const forms = ['banish_carried', 'banish_carried_not_approved', 'banish_new', 'banish_new_not_approved'];
// The complete set of possible origins, not just the one we hope to find.
const hands = [
  'hand_fallback_only', 'hand_held_card', 'hand_pick_banish', 'hand_pick_hold', 'hand_short_one_item_heal_gold', 'hand_short_two_items_heal', 'hand_standard', 'hand_tools_used_up',
];
const carried = join(HERE, 'layouts', SCREEN);
const originals = join(HERE, 'layouts', HAND);
const generated = join(HERE, 'laid', HAND);
const filename = (moment, scale) => nameOfFile(FAMILY, moment, scale);

function requireThat(ok, reason) {
  if (!ok) throw new Error(`lay-prompt: ${reason}`);
}

function directory(path) {
  requireThat(lstatSync(path).isDirectory() && realpathSync(path) === path, `unsafe directory: ${path}`);
}

function regular(stat, path) {
  requireThat(stat.isFile() && stat.nlink === 1, `not a single regular file: ${path}`);
}

function bytes(dir, name) {
  const path = join(dir, name);
  regular(lstatSync(path), path);
  return readFileSync(path);
}

function axis(dir, list) {
  directory(dir);
  const actual = readdirSync(dir).filter((name) => name.includes(`_${FAMILY}`)).sort();
  const expected = list.flatMap((moment) => TEXT_SCALES.map((s) => filename(moment, s))).sort();
  requireThat(same(actual, expected), `missing or unknown sideways layout in ${dir}`);
}

export function moments(family = FAMILY) {
  requireThat(family === FAMILY && FAMILIES.includes(family) && HAND === 'level_up', 'unsupported hand family');
  requireThat(same(TEXT_SCALES, [1, 1.25, 1.5]), 'unexpected text sizes or order');
  axis(carried, forms);
  axis(originals, hands);
  axis(generated, hands);
  return [...forms];
}

function source(dir, moment, scale) {
  const name = filename(moment, scale);
  const doc = JSON.parse(bytes(dir, name).toString('utf8'));
  const prompt = dir === carried;
  const kind = moment.replace(/_not_approved$/, '');
  const screen = prompt ? `Banish confirm, ${kind}` : `Level-up cards, ${moment}`;
  requireThat(doc.screen === screen && doc.screen_id === (prompt ? SCREEN : HAND) &&
    doc.shape === FAMILY && doc.text_scale === scale && Array.isArray(doc.elements) && doc.elements.length,
  `wrong layout header or missing elements: ${name}`);
  if (prompt) {
    const keys = ['screen', 'screen_id', 'shape'];
    if (kind === 'banish_carried') {
      keys.push('ref');
      requireThat(typeof doc.ref === 'string' && doc.ref.length, `missing reference: ${name}`);
    }
    requireThat(same(Object.keys(doc), [...keys, 'proposals', 'text_scale', 'elements']) &&
      Array.isArray(doc.proposals) && doc.proposals.length && doc.proposals.every((s) => typeof s === 'string' && s),
    `unexpected prompt header: ${name}`);
  }
  return doc;
}

const flatten = (els) => els.flatMap((el) => [el, ...flatten(el.children ?? [])]);

function layer(suffix, kind, pick) {
  const [shade, frame, art, line, cancel, confirm] = suffix;
  const base = kind.replace('_', ' ');
  const parts = flatten(suffix);
  // Check the tree, not just a search for a pair of button labels anywhere.
  const tree = (els) => els.map(({ name, children }) => children ? [name, tree(children)] : name);
  const crest = `${base} head crest`;
  const rule = `${base} head rule`;
  requireThat(same(tree(suffix), [
    'dim layer', [base, [
      [crest, [`${crest} sprig left`, `${crest} sprig right`, [`${crest} seal`, [`${crest} seal star`]]]],
      `${base} head word`, [rule, [`${rule} left`, `${rule} right`, `${rule} diamond`]],
    ]],
    [`${base} art`, [`${base} art art`]], `${base} line 1`, 'CANCEL', 'BANISH',
  ]), `changed confirmation parts or order: ${kind}`);
  requireThat(shade.dim === PANEL && shade.bleed === true && same(shade.box, pick.elements[0].box) &&
    frame.part === 'panel.frame' && art.part === 'slot' && same(parts.filter((e) => e.dim).map((e) => e.dim), [PANEL]),
  `invalid modal boundary: ${kind}`);
  requireThat(same(parts.filter((e) => e.text_key).map((e) => e.text_key), [
    'run.card.banish_title', `run.card.${kind}`, 'run.card.cancel', 'run.card.banish_confirm',
  ]) && frame.children[1].text_key === 'run.card.banish_title' && line.text_key === `run.card.${kind}` &&
    cancel.text_key === 'run.card.cancel' && confirm.text_key === 'run.card.banish_confirm',
  `changed warning or button text: ${kind}`);
  requireThat(same(parts.filter((e) => e.role !== undefined), [cancel, confirm]) &&
    cancel.role === 'secondary' && cancel.part === 'button.iron' &&
    confirm.role === 'primary' && confirm.part === 'button.gold' &&
    cancel.box[0] + cancel.box[2] <= confirm.box[0] && cancel.box[1] === confirm.box[1],
  `invalid Cancel/Banish controls: ${kind}`);

  // The warning's example must be a real card in this sample, with that art
  // and ownership. It is NOT how we choose the hand or a player's card.
  const item = line.vars?.item;
  const matches = pick.elements.filter((e) => e.role === 'row' && e.name === `card ${item}`);
  requireThat(typeof item === 'string' && item && matches.length === 1, `unknown sample card: ${kind}`);
  const face = matches[0].children;
  const picture = art.children[0].picture;
  requireThat(typeof picture === 'string' && picture && parts.filter((e) => e.picture !== undefined).length === 1 &&
    face.some((e) => e.name === `${item} art` && e.picture === picture) &&
    face.some((e) => e.name === 'badge New') === (kind === 'banish_new'), `wrong sample: ${kind}`);
}

/** Compose a fresh layout, without modifying a source or writing a file. */
export function layPrompt(family, moment, scale) {
  requireThat(moments(family).includes(moment) && family === FAMILY && TEXT_SCALES.includes(scale), 'unknown prompt');
  const prompt = source(carried, moment, scale);
  const cuts = prompt.elements.flatMap((e, i) => e.dim === PANEL ? [i] : []);
  requireThat(cuts.length === 1 && cuts[0] > 0, `expected one panel above a hand: ${moment}`);
  const prefix = prompt.elements.slice(0, cuts[0]);
  const suffix = prompt.elements.slice(cuts[0]);
  const origins = hands.filter((m) => same(source(originals, m, scale).elements, prefix));
  requireThat(same(origins, [PICK]), `not a unique Banish pick under ${moment} at ${scale}`);

  const { file: pick } = layHand(family, PICK, scale);
  const name = filename(PICK, scale);
  requireThat(bytes(generated, name).equals(Buffer.from(textOf(pick))), `stale backing: ${name}`);
  requireThat(pick.screen_id === HAND && pick.shape === family && pick.text_scale === scale &&
    !('lessonLane' in pick) && same(flatten(pick.elements).filter((e) => e.dim).map((e) => e.dim), ['play']) &&
    pick.elements.some((e) => e.name === 'hint' && e.text_key === 'run.card.pick_banish') &&
    pick.elements.some((e) => e.name === 'tool banish' && e.state === 'armed'), `wrong backing: ${name}`);
  layer(suffix, moment.replace(/_not_approved$/, ''), pick);
  const file = {
    ...prompt,
    proposals: [
      ...prompt.proposals,
      'LAID BY src/ui/lay-prompt.mjs: confirmation from src/ui/layouts/banish_confirm above the following hand.',
      ...pick.proposals,
    ],
    elements: [...pick.elements, ...suffix],
  };
  return { file, hand: PICK };
}

export function laid() {
  return moments().flatMap((moment) => TEXT_SCALES.map((scale) => {
    const { file, hand } = layPrompt(FAMILY, moment, scale);
    return [filename(moment, scale), textOf(file), hand];
  }));
}

// No recursive mkdir, no temporary neighbours, no truncation before checking
// the open descriptor. Refuse links, aliases and unexpected directory entries.
function write(name, text, prior) {
  directory(OUT);
  const path = join(OUT, name);
  const { O_WRONLY, O_CREAT, O_EXCL, O_NOFOLLOW, O_NONBLOCK } = constants;
  requireThat(O_NOFOLLOW !== undefined, 'cannot guard output links on this platform');
  const fd = openSync(path, O_WRONLY | O_NOFOLLOW | O_NONBLOCK | (prior ? 0 : O_CREAT | O_EXCL));
  try {
    const current = fstatSync(fd);
    regular(current, path);
    if (prior) {
      requireThat(current.dev === prior.dev && current.ino === prior.ino && current.ctimeMs === prior.ctimeMs,
        `changed output: ${name}`);
      ftruncateSync(fd, 0);
    }
    writeFileSync(fd, text);
  } finally {
    closeSync(fd);
  }
}

function main(args) {
  const check = args.length === 1 && args[0] === '--check';
  requireThat(!args.length || check, 'usage: node src/ui/lay-prompt.mjs [--check]');
  const all = laid();
  directory(dirname(OUT));
  const exists = lstatSync(OUT, { throwIfNoEntry: false });
  if (exists) directory(OUT);
  const names = new Set(all.map(([name]) => name));
  requireThat(names.size === forms.length * TEXT_SCALES.length, 'duplicate output name');
  const more = exists ? readdirSync(OUT).filter((name) => !names.has(name)).sort() : [];
  const off = [];
  for (const [name, text] of all) {
    const prior = exists && lstatSync(join(OUT, name), { throwIfNoEntry: false });
    if (!prior || !bytes(OUT, name).equals(Buffer.from(text))) off.push([name, text, prior]);
  }
  if (check) {
    for (const [name] of off) console.error(`not as laid: ${name}`);
    for (const name of more) console.error(`laid by no script: ${name}`);
    console.log(`${all.length} files, ${off.length} not as laid, ${more.length} laid by no script`);
    if (off.length || more.length) process.exitCode = 1;
    return;
  }
  requireThat(!more.length, 'unexpected files in output directory');
  if (!exists) mkdirSync(OUT);
  for (const entry of off) write(...entry);
  console.log(`${off.length} files written to ${OUT}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
