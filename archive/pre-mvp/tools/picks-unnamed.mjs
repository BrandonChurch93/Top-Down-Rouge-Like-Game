// node tools/picks-unnamed.mjs: the picks whose own words name no source, by owner (the lead's order of
// Dec 6, 2026, 1:03 AM MT, (4): "a list by owner, as a file of its own ... A row is file, line, the pick's
// words, and what your pattern looked for and missed. Mark the ones ... named by another line nearby").
//   node tools/picks-unnamed.mjs           prints the counts by owner; writes nothing
//   node tools/picks-unnamed.mjs --write   writes tools/PICKS-UNNAMED.md as well
//   any other argument                     exits 2 and writes nothing
// The picks are the ones `npm run picks` gathers (tools/picks.mjs, `gather`): this tool reads no comment
// by a rule of its own. A row stands in the list when the words of the pick name none of four things: a
// file, a line, a numbered place, a mail or ruling that can be found. It is a ROUGH reader, by patterns:
// it reads words, not meaning, and a row is a place to look, never a fault by itself. It writes no date:
// the same tree gives the same file.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gather } from './picks.mjs';

// ---------------------------------------------------------------------------------------------
// Pure parts (tests/tools/picks-unnamed.test.ts).

/**
 * The four things looked for in a pick's words, in the order they are said. Each is a pattern of letters:
 * - file: a file by its name (`BALANCE.md`, `items.json`, `core.ts`) or a path under a folder of the repo;
 * - line: `l.45`, `ll.45`, `line 45`, `lines 45`;
 * - place: a numbered place of a text (rule 3, section 4, row 2, a card, a ruling, an addendum with its
 *   number), a lettered number (M6, E2, R89, LR430, G2) but for a level's (LA1), or a named rev or order
 *   with its number (BUILD-55, CONTRACT 3C, ADDENDUM 035);
 * - word: a mail, ruling, order, ask or pick with whose it is (the lead's, the manager's, a builder's), the
 *   word "ruled", or one of those words beside a date or an hour. A date alone is none (a test says when it
 *   measured).
 */
export const LOOKED_FOR = [
  { kind: 'file', what: 'a file', re: /[\w.\-/]*\w\.(?:md|json|tsv|csv|txt|ya?ml|png|py|ts|mjs|js|html|css|sha256)\b|\b(?:game-plan|kit|references|research|prompts|config|work|src|tests|tools|bots|pipeline|public|assets-src|replays|judged|parts)\/[\w.\-/]+/ },
  { kind: 'line', what: 'a line', re: /\bl{1,2}\.\s?\d+|\blines? \d+/ },
  { kind: 'place', what: 'a numbered place', re: /\b(?:[Rr]ule|[Ss]ection|[Ss]tep|[Ii]tem|[Rr]ow|[Pp]art|[Pp]oint|[Mm]easure|[Ll]esson|[Rr]uling|[Qq]uestion|[Aa]nswer|[Aa]ddendum|[Dd]ecision|[Cc]ard)s? [A-Z]{0,2}\d+\w*|§\s?\d+|\b(?!LA\d)[A-Z]{1,2}\d{1,3}[a-z]?\b|\b(?!PICKS?\b)[A-Z]{3,}[- ]\d+[A-Z]?\b/ },
  { kind: 'word', what: 'a mail or ruling', re: /\b(?:lead|manager|Brandon|Partner|Planner|builder|painter|mapper|helper|agent [A-Z])(?:'s|s')?,? (?:own )?(?:mails?|rulings?|rules?|orders?|picks?|words?|task|asks?|answers?|yes|reading|report)\b|\bruled\b/ },
];
const DATE = /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{1,2}\b|\b\d{1,2}:\d{2} (?:AM|PM)\b/;
const DATED = /\b(?:mails?|mailed|rulings?|orders?|asks?|answers?|picks?|yes|sheets?)\b/;

const OWN_NUMBER = /^(PICKS?)\s+([A-Z]?\d+[a-z]?)\b((?:(?:,| and) [A-Z]?\d+[a-z]?\b)*)/;

/** The number a pick gives itself ("PICK 3", "PICK K11", "PICKS 2 and 3"): its own name, no place of a text. Null where it has none. */
export function ownNumberOf(words) {
  const m = OWN_NUMBER.exec(String(words ?? ''));
  return m ? m[2] : null;
}

function withoutOwnNumber(words) {
  return words.replace(OWN_NUMBER, '$1');
}

/**
 * What some words name of the four things looked for: the kind and the letters that were taken for it.
 * @param {string} words @returns {{ kind: string, hit: string }[]}
 */
export function sourcesOf(words) {
  const w = withoutOwnNumber(String(words ?? ''));
  const out = [];
  for (const { kind, re } of LOOKED_FOR) {
    const m = re.exec(w);
    if (m) { out.push({ kind, hit: m[0] }); continue; }
    if (kind !== 'word') continue;
    const d = DATE.exec(w);
    const n = DATED.exec(w);
    if (d && n) out.push({ kind, hit: `${n[0]}, ${d[0]}` });
  }
  return out;
}

/**
 * What the words of a pick say in the place of a source, each kind once, in this order:
 * - back: they point at words above ("the same line", "as above");
 * - silent: they say a text gives nothing ("no line of the plan", "names no", "does not say");
 * - the: they name a text by "the" and not which or where ("the card", "the contract", "the ruling");
 * - number: the pick bears a number of its own ("PICK 3"), by which another line of its file may tell it whole.
 * @param {string} words @returns {{ kind: 'back' | 'silent' | 'the' | 'number', hit: string }[]}
 */
export function pointersOf(words) {
  const w = String(words ?? '');
  const kinds = [
    ['back', /\bthe same (?:\w+ ){0,2}?(?:lines?|sentences?|rows?|rules?|rulings?|mails?|cards?|sections?|orders?|tables?|words?|files?|place|addendum|asks?|list)\b|\bas above\b|\bas before\b|\babove\b/],
    ['silent', /\bno (?:line|file|row|rule|card|part|word|place|text)\b(?: of the \w+)?|\b(?:names?|gives?|says?|holds?|has|have|times|numbers?|asks?|carries|knows?) (?:no|not)\b|\b(?:does|do) not (?:say|name|give)\b/],
    ['the', /\bthe (?:(?:plan|kit|contract|data|lead|manager|card|rule|order|frame|scene|seam)'s )?(?:cards?|contract|rulings?|orders?|mails?|asks?|rows?|rules?|words?|tables?|sample|key|gate|seam|data|model|kit|plan)(?:'s|s')?\b/],
  ];
  const out = [];
  for (const [kind, re] of kinds) { const m = re.exec(w); if (m) out.push({ kind, hit: m[0] }); }
  const own = OWN_NUMBER.exec(w);
  if (own) out.push({ kind: 'number', hit: own[0] });
  return out;
}

/** The words of a line that is nothing but comment; null for any other line. */
function pureComment(line) {
  const m = /^\s*(?:\/\/+|\/\*+|\*(?!\/))\s?(.*)$/.exec(line);
  return m ? m[1] : null;
}

/** The comment a line holds, alone or after its code; null where it holds none. */
function anyComment(line) {
  const pure = pureComment(line);
  if (pure !== null) return pure;
  const a = line.search(/(?<![:"'`])\/\/\s/);
  return a < 0 ? null : line.slice(a + 2);
}

/** How many lines above a pick a comment is read for a source when the pick's own comment names none. */
export const NEAR_LINES = 12;

/** A file of the plan, the kit or the record, by its folder or its ending; any other file named is one of code. */
const TEXT_FILE = /^(?:game-plan|kit|references|research|prompts|config|work|parts)\/|\.(?:md|json|tsv|csv|txt|ya?ml|sha256)$/;

/**
 * True where the sources hold more than files of code. A file or folder of code named beside a pick tells
 * where the like is done, seldom what the pick rests on.
 */
function beyondCode(sources) {
  return sources.some((s) => s.kind !== 'file' || TEXT_FILE.test(s.hit));
}

/** The letters taken for sources, as words: `game-plan/BALANCE.md, l.45`. */
function hitsOf(sources) {
  return sources.map((s) => s.hit).join(', ');
}

/**
 * A source named beside a pick whose own words name none, the nearest first:
 * - comment: in the words before the mark on its line, or on a line above it in the same comment;
 * - near: in a comment within NEAR_LINES lines above (code may stand between);
 * - number: in another pick of the file that bears the same number of its own;
 * - far: in the nearest comment above, however far: looked for only where the words point back;
 * - head: in the comment at the file's head, a file by name: looked for only where the words name a text
 *   by "the" ("the card"), since nearly every file's head names some file.
 * It is `named` where its own comment names a source above it (the build's habit: the comment cites the line,
 * then the pick follows), where the words point back and a comment near above names one, and where the pick
 * of the same number names one; else `maybe`: the source found may be another pick's. A file or folder
 * of code alone (`charger.ts`, `src/world/`) is never more than `maybe`.
 * @param {string[]} lines the file's lines @param {number} line the pick's line, from 1
 * @param {{ kind: string }[]} pointers of `pointersOf`
 * @param {{ line: number, words: string }[]} [picks] every pick of the file
 * @returns {{ strength: 'named' | 'maybe', where: 'comment' | 'near' | 'number' | 'far' | 'head', line: number, hit: string } | null}
 */
export function nearOf(lines, line, pointers, picks = []) {
  const i = line - 1;
  const back = pointers.some((p) => p.kind === 'back');
  const the = pointers.some((p) => p.kind === 'the');
  const strengthOf = (s, ok) => (ok && beyondCode(s) ? 'named' : 'maybe');
  const mark = /(^|[^A-Za-z_])PICK[Ss]?(?![A-Za-z_])/.exec(lines[i] ?? '');
  const before = mark ? anyComment(lines[i].slice(0, mark.index + mark[1].length)) : null;
  if (before !== null) { const s = sourcesOf(before); if (s.length) return { strength: strengthOf(s, true), where: 'comment', line, hit: hitsOf(s) }; }
  let j = i - 1;
  for (; j >= 0; j -= 1) {
    const c = pureComment(lines[j]);
    if (c === null) break;
    const s = sourcesOf(c);
    if (s.length) return { strength: strengthOf(s, true), where: 'comment', line: j + 1, hit: hitsOf(s) };
  }
  for (; j >= 0 && j >= i - NEAR_LINES; j -= 1) {
    const c = anyComment(lines[j]);
    if (c === null) continue;
    const s = sourcesOf(c);
    if (s.length) return { strength: strengthOf(s, back), where: 'near', line: j + 1, hit: hitsOf(s) };
  }
  const own = pointers.find((p) => p.kind === 'number');
  if (own) {
    const n = ownNumberOf(own.hit);
    for (const p of picks) {
      if (p.line === line || ownNumberOf(p.words) !== n) continue;
      const s = sourcesOf(p.words);
      if (s.length) return { strength: strengthOf(s, true), where: 'number', line: p.line, hit: hitsOf(s) };
    }
  }
  if (back) {
    for (; j >= 0; j -= 1) {
      const c = anyComment(lines[j]);
      if (c === null) continue;
      const s = sourcesOf(c);
      if (s.length) return { strength: 'maybe', where: 'far', line: j + 1, hit: hitsOf(s) };
    }
  }
  if (!the) return null;
  let k = 0;
  while (k < lines.length && (lines[k].trim() === '' || lines[k].startsWith('#!'))) k += 1;
  for (; k < lines.length && k < i; k += 1) {
    const c = pureComment(lines[k]);
    if (c === null) { if (/^\s*\*\/\s*$/.test(lines[k])) continue; break; }
    const s = sourcesOf(c).filter((x) => x.kind === 'file');
    if (s.length) return { strength: 'maybe', where: 'head', line: k + 1, hit: hitsOf(s) };
  }
  return null;
}

/**
 * Whose a file is, by its folder: the first row that fits.
 * PICK (kit/PROGRESS.md, Running agents, and work/PHASE-2-MAP.md 3.1 give an agent its folders and no file
 * of the repo says whose each file is; the tests' folders are named for no one but the riders'): a test is
 * its module's owner's, by the same folder under tests/; a file of tools/ is its builder's only where the
 * row of Running agents names it; a file no row fits is said as such, with its folder, and given to no one.
 * To undo: a row here.
 */
export const OWNERS = [
  [/^bots\/|^tests\/bots\//, 'riders_builder (H)'],
  [/^pipeline\/art\/ui_kit/, 'kit_builder (Q8)'],
  [/^pipeline\/art\//, 'sheets_builder (Q1)'],
  [/^pipeline\/parts|^tests\/tools\/parts/, 'phase1_mapper (R1)'],
  [/^pipeline\/|^tests\/data\//, 'pipeline_builder (DATA)'],
  [/^src\/app\/save\//, 'scaffold_builder (V1)'],
  [/^src\/app\/doorways\/|^src\/packs\/|^tests\/(?:doorways|packs)\//, 'sandbox_prober (K1)'],
  [/^src\/(?:app|ui)\/|^tests\/(?:app|ui)\//, 'screens_app_builder (G)'],
  [/^src\/capture\/|^tests\/capture\/|^tools\/(?:replay|determinism|playproof)\.mjs$|^tools\/lib\/replay-run\.mjs$/, 'capture_replay_builder (I)'],
  [/^src\/sim\/contract\/|^tests\/sim\/(?:contract|integration)\//, 'contract_builder (A)'],
  [/^src\/core\/math|^tests\/core\/|^tools\/mathcheck\.mjs$|^src\/sound\/|^tests\/sound\//, 'core_math_builder (core, S1)'],
  [/^src\/scenes\/|^tests\/scenes\//, 'scene_builder (F)'],
  [/^(?:src|tests)\/sim\/boss\/lords\//, 'lords_builder (L1, L2)'],
  [/^(?:src|tests)\/sim\/boss\/(?:skylord|warlord|runner)/, 'boss_roles_builder (J2)'],
  [/^(?:src|tests)\/sim\/boss\//, 'boss_builder (J)'],
  [/^(?:src|tests)\/sim\/(?:cards|chests)\//, 'cards_chests_builder (E)'],
  [/^(?:src|tests)\/sim\/enemies\/elites\//, 'elites_builder (D2)'],
  [/^(?:src|tests)\/sim\/(?:enemies|director)\//, 'enemies_builder (D)'],
  [/^(?:src|tests)\/sim\/(?:rider|field)\//, 'rider_field_builder (B)'],
  [/^(?:src|tests)\/sim\/weapons\//, 'weapons_builder (C)'],
  [/^(?:src|tests)\/world\/sheets\//, 'sheets_builder (Q1)'],
  [/^(?:src|tests)\/world\/floors\//, 'floors_builder (Q2)'],
  [/^(?:src|tests)\/world\/bodies\/big\//, 'giants_painter (Q3B)'],
  [/^(?:src|tests)\/world\/bodies\//, 'bodies_builder (Q3)'],
  [/^(?:src|tests)\/world\/rider\//, 'knight_painter (Q4)'],
  [/^(?:src|tests)\/world\/marks\//, 'marks_painter (Q6)'],
  [/^(?:src|tests)\/world\/effects\//, 'effects_painter (Q7)'],
  [/^(?:src|tests)\/world\/kit\//, 'kit_builder (Q8)'],
  [/^tools\/(?:gate|gate-record|picks|picks-unnamed|marks|status|status-lib|status-pictures|keep|review|review-lib|hostcheck|build)\.mjs$|^tools\/lib\/(?:gate2|gate-record|git-hold)\.mjs$|^tests\/tools\//, 'tools_builder (T1)'],
];

/** The words for a file no row of OWNERS fits: its first two folders, and no agent. */
export function noOwner(path) {
  const p = path.split('/');
  return `no owner read: ${p.length > 2 ? p.slice(0, 2).join('/') : p[0]}/`;
}

/** @param {string} path a path from the repo's root, with forward slashes */
export function ownerOf(path) {
  for (const [re, owner] of OWNERS) if (re.test(path)) return owner;
  return noOwner(path);
}

/**
 * The rows of the list from every file's text and picks.
 * @param {{ path: string, text: string, picks: { line: number, words: string }[] }[]} files
 * @returns {{ picks: number, files: number, rows: { owner: string, path: string, line: number, words: string, says: { kind: string, hit: string }[], near: ReturnType<typeof nearOf> }[] }}
 */
export function unnamedOf(files) {
  const rows = [];
  let picks = 0;
  let withPicks = 0;
  for (const f of files) {
    if (f.picks.length === 0) continue;
    withPicks += 1;
    picks += f.picks.length;
    const lines = f.text.split('\n');
    for (const p of f.picks) {
      if (sourcesOf(p.words).length) continue;
      const says = pointersOf(p.words);
      rows.push({ owner: ownerOf(f.path), path: f.path, line: p.line, words: p.words, says, near: nearOf(lines, p.line, says, f.picks) });
    }
  }
  // By owner; an owner's rows with nothing near first, then the maybes, then the ones named above; then by place.
  const rank = (r) => (!r.near ? 0 : r.near.strength === 'maybe' ? 1 : 2);
  rows.sort((a, b) => (a.owner < b.owner ? -1 : a.owner > b.owner ? 1 : rank(a) - rank(b) || (a.path < b.path ? -1 : a.path > b.path ? 1 : a.line - b.line)));
  return { picks, files: withPicks, rows };
}

/** The counts of some rows: all, named above, maybe named beside, with nothing near. */
function countOf(rows) {
  const named = rows.filter((r) => r.near?.strength === 'named').length;
  const maybe = rows.filter((r) => r.near?.strength === 'maybe').length;
  return { all: rows.length, named, maybe, bare: rows.length - named - maybe };
}

/** The counts by owner, in the owners' order of letters. @returns {{ owner: string, all: number, named: number, maybe: number, bare: number }[]} */
export function byOwner(rows) {
  const owners = new Map();
  for (const r of rows) { if (!owners.has(r.owner)) owners.set(r.owner, []); owners.get(r.owner).push(r); }
  return [...owners.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([owner, list]) => ({ owner, ...countOf(list) }));
}

const SAYS = { back: 'points back', silent: 'says a text is silent', the: 'names a text by "the"', number: 'bears its own number' };
const WHERE = { comment: 'the same comment', near: 'a comment near above', number: 'the pick of the same number', far: 'the nearest comment above that names any', head: 'the file\'s head' };

/** What a row's second line says: what was seen in the place of a source, and what stands beside. */
function sawWords(r) {
  const says = r.says.length ? r.says.map((s) => `${SAYS[s.kind]} ("${s.hit}")`).join('; ') : 'nothing in the place of a source';
  const near = !r.near ? 'NOTHING NEAR' : `${r.near.strength === 'named' ? 'NAMED ABOVE' : 'MAYBE NAMED'}: ${WHERE[r.near.where]}, l.${r.near.line}, names ${r.near.hit}`;
  return `missed: ${LOOKED_FOR.map((k) => k.what).join(', ')}. The words: ${says}. ${near}`;
}

export const LIST_FILE = 'tools/PICKS-UNNAMED.md';

/**
 * The list's text.
 * @param {ReturnType<typeof unnamedOf>} found
 */
export function renderList(found) {
  const total = countOf(found.rows);
  const out = [];
  out.push('# The picks whose words name no source');
  out.push('');
  out.push(
    `Made by \`node tools/picks-unnamed.mjs --write\` from the picks \`npm run picks\` gathers: ${found.picks} picks in ${found.files} files on the tree it was made on. ` +
      'A ROUGH list, by patterns of letters: a row is a place to look, never a fault by itself. Do not edit it by hand: mend the comment and run the command.',
  );
  out.push('');
  out.push(
    'A pick stands here when its own words name NONE of four things: a file (by a name with its ending, or a path under a folder of the repo); a line (`l.45`, `line 45`); ' +
      'a numbered place (rule 3, section 4, row 2, a card or ruling with its number, a lettered number such as M6, R89 or LR430, a named rev or order such as BUILD-55 or CONTRACT 3C); ' +
      'a mail, ruling, order, ask or pick with whose it is or with its date. A pick that names any one of the four is not here, whatever else it lacks.',
  );
  out.push('');
  out.push(
    'Each row is the file, the line and the pick\'s words as `npm run picks` writes them; under it, what was missed, what the words say in the place of a source, and one of three marks. An owner\'s rows stand with NOTHING NEAR first, then MAYBE NAMED, then NAMED ABOVE. ' +
      'NAMED ABOVE: the pick\'s own comment names a source above it (the build\'s habit: the comment cites the line, then the pick follows), or the words point back ("the same line") and a comment near above names one, or the pick of the same number names one: most likely a false row. ' +
      `MAYBE NAMED: a comment within ${NEAR_LINES} lines above names a source, or the same comment names a file or folder of code alone, or (where the words point back) the nearest comment above that names any, or (where the words say "the card", "the contract" and the like) the file's head names a file; it may be this pick's or another's: read before a builder is sent. ` +
      'NOTHING NEAR: no source was found beside it.',
  );
  out.push('');
  out.push(`${total.all} picks of ${found.picks} name no source: ${total.named} NAMED ABOVE, ${total.maybe} MAYBE NAMED, ${total.bare} NOTHING NEAR.`);
  out.push('');
  out.push('| Owner (by folder) | rows | NAMED ABOVE | MAYBE NAMED | NOTHING NEAR |');
  out.push('| --- | ---: | ---: | ---: | ---: |');
  const owners = byOwner(found.rows);
  for (const o of owners) out.push(`| ${o.owner} | ${o.all} | ${o.named} | ${o.maybe} | ${o.bare} |`);
  out.push('');
  out.push('The owner is read from the file\'s folder (kit/PROGRESS.md, Running agents; work/PHASE-2-MAP.md 3.1): a test is its module\'s owner\'s; "no owner read" is a file no row of the tool\'s table fits.');
  for (const o of owners) {
    out.push('');
    out.push(`## ${o.owner} (${o.all}: ${o.named} NAMED ABOVE, ${o.maybe} MAYBE NAMED, ${o.bare} NOTHING NEAR)`);
    out.push('');
    for (const r of found.rows) {
      if (r.owner !== o.owner) continue;
      out.push(`- \`${r.path}\` l.${r.line}: ${r.words}`);
      out.push(`  - ${sawWords(r)}`);
    }
  }
  out.push('');
  return out.join('\n');
}

/** What a run prints: the count, then a line an owner. */
export function saidOf(found) {
  const t = countOf(found.rows);
  const out = [`picks-unnamed: ${t.all} picks of ${found.picks} (in ${found.files} files) name no file, line, numbered place, mail or ruling: ${t.named} named above, ${t.maybe} maybe named beside, ${t.bare} with nothing near`];
  for (const o of byOwner(found.rows)) out.push(`picks-unnamed: ${o.owner}: ${o.all} (${o.named} named above, ${o.maybe} maybe, ${o.bare} nothing near)`);
  return out;
}

// ---------------------------------------------------------------------------------------------

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * One run of the tool under a root (the repo's, or a folder a test made).
 * @param {{ argv: string[], root?: string, say?: (line: string) => void }} o
 * @returns {number} the exit code: 0; 2 for an argument the tool does not know
 */
export function run({ argv, root = ROOT, say = console.log }) {
  const other = argv.filter((a) => a !== '--write');
  if (other.length) { say(`picks-unnamed: ${other.length === 1 ? 'an argument' : 'arguments'} this tool does not know: ${other.join(' ')}; nothing was written. A bare run prints the counts; --write writes ${LIST_FILE} as well`); return 2; }
  const files = gather(root).map((f) => ({ ...f, text: f.picks.length ? readFileSync(join(root, f.path), 'utf8') : '' }));
  const found = unnamedOf(files);
  for (const line of saidOf(found)) say(line);
  if (argv.length) {
    const file = join(root, LIST_FILE);
    if (!existsSync(dirname(file))) mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, renderList(found));
    say(`picks-unnamed: ${LIST_FILE} written`);
  }
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(run({ argv: process.argv.slice(2) }));
