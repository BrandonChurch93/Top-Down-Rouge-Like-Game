// Plan to data. Reads the plan as it stands and returns every made file as text, in memory.
// Nothing of the game is typed here: every value comes from a plan file and a line.
import fs from 'node:fs';
import path from 'node:path';
import { ARCHIVE, sourcePath } from './source-path.mjs';
import { execFileSync } from 'node:child_process';
import { parseMd } from './md.mjs';
import { readSettingOccurrences, chooseOwners } from './settings.mjs';
import { readOverrides, applyOverrides, applyProseOverrides } from './overrides.mjs';
import { readWords, readOtherWords } from './words.mjs';
import { readSoundTsv } from './sound.mjs';
import { readPlanTables } from './tables.mjs';
import { readFirstRun } from './firstrun.mjs';
import { readLevels } from './levels.mjs';
import { readCatalogue } from './catalogue.mjs';
import { readEnemyCards, behavioursOf } from './cards.mjs';
import { readViews, readBossHelperCaps } from './views.mjs';
import { readEnemyAttacks } from './attacks.mjs';
import { readKitCards, nameEnemyCards } from './kitcards.mjs';
import { readKitNumbers, KitNumberError } from './kitnumbers.mjs';
import { readCourtyardPillars, CourtyardError } from './courtyard.mjs';
import { readLandMults, LandMultError } from './landmults.mjs';
import { readLordFights, LordFightError } from './lordfights.mjs';
import { readLordRules, LordRuleError } from './lordrules.mjs';
import { readEliteBodies, EliteBodyError } from './elitebodies.mjs';
import { readEliteTrims, EliteTrimError } from './elitetrims.mjs';
import { readEliteTrimNumbers, EliteTrimNumberError } from './elitetrimnumbers.mjs';
import { readBestiaryWords, BestiaryWordError } from './bestiarywords.mjs';
import { readBestiaryClasses, BestiaryClassError } from './bestiaryclasses.mjs';
import { readRunnerLands, RunnerLandError } from './runnerlands.mjs';
import { readRunnerStrongerSpill, RunnerStrongerSpillError } from './runnerstrongerspill.mjs';
import { readUnlocks, UnlockError } from './unlocks.mjs';
import { readPicks, PickError } from './picks.mjs';
import { readWordPicks, WordPickError } from './wordpicks.mjs';
import { readWordOverrides, applyWordOverrides, readLengthModel, WordOverrideError } from './wordoverrides.mjs';
import { readBossSignatures, BossSignatureError } from './bosssignatures.mjs';
import { readCardOverrides, CardOverrideError } from './cardoverrides.mjs';
import { readRelics } from './relics.mjs';
import { readRelicCardLines, readFieldNumberSizes } from './extras.mjs';
import { readComposeDefaults, ComposeDefaultError } from './composedefaults.mjs';
import { readRosterChildren, RosterChildError } from './rosterchildren.mjs';
import { readRosterRaises, RosterRaiseError } from './rosterraises.mjs';
import { readEliteMoveSounds, EliteMoveSoundError } from './elitemovesounds.mjs';
import { readLandRuleTargets, LandRuleTargetError } from './landruletargets.mjs';
import { readLandRuleCarriers, readLandRuleOthers, LandRuleCarrierError } from './landrulecarriers.mjs';
import { readMinutePattern, MinutePatternError } from './minutepattern.mjs';
import { readFirstMeetings, FirstMeetingsError } from './firstmeetings.mjs';
import { readTougherStart, TougherStartError } from './tougherstart.mjs';
import { readOneBarBosses, OneBarBossesError } from './onebarbosses.mjs';
import { readRelicTagFills, RelicTagFillsError } from './relictagfills.mjs';
import { readEliteSummons, EliteSummonsError } from './elitesummons.mjs';
import { readTougherTiers, TougherTiersError } from './toughertiers.mjs';
import { readRoleCaps, RoleCapsError } from './rolecaps.mjs';
import { readTouchStickPlace, TouchStickPlaceError } from './touchstickplace.mjs';
import { readHitFlashMost, HitFlashMostError } from './hitflashmost.mjs';
import { readRegularMovePoseRate, RegularMovePoseRateError } from './regularmoveposerate.mjs';
import { readLandRuleNames, LandRuleNameError } from './landrulenames.mjs';
import { readLandRuleWords, LandRuleWordError } from './landrulewords.mjs';
import { readLordWords, LordWordError } from './lordwords.mjs';
import { readEliteNames, EliteNameError } from './elitenames.mjs';
import { readElitePlanters, ElitePlanterError } from './eliteplanters.mjs';
import { readLawful, checkLawful } from './lawful.mjs';
import { readLawfulCards, checkLawfulCards } from './lawfulcards.mjs';
import { withBehaviourLines, BehaviourLineError, BEHAVIOUR_FIELD } from './behaviourlines.mjs';
import { readLineBreakRules, LineBreakRuleError } from './linebreakrules.mjs';
import { readHandNames, HandNameError } from './handnames.mjs';
import { readOwnTables } from './owntables.mjs';
import { readProseSettings, holdLandsOfProseSettings, ProseSettingError } from './prosesettings.mjs';
import { readAddendaSettings } from './addenda.mjs';
import { readAddendaWords, AddendumWordError } from './addendawords.mjs';
import { readAddendaRows, AddendumRowError } from './addendarows.mjs';
import { readAttackCards } from './attackcards.mjs';
import { readSoundTriggers } from './soundtriggers.mjs';
import { readSoundEnds, SoundEndError, triggersThatWait } from './soundends.mjs';
import { readWindowPromise } from './windowpromise.mjs';
import { readStylesAdded, StyleAddedError } from './stylesadded.mjs';
import { makeGroundMarks } from './groundmarks.mjs';
import { readEliteNumbers, EliteNumberError } from './elitenumbers.mjs';

// The plan file of the packs, and the plan's own words for the list a pack's name is filled from.
const PACKS_PLAN_FILE = 'PACKS.md';
const PACK_LIST_WORDS = 'the pack list';
import { makeIndexTs } from './indexts.mjs';
import { readNameInSentence } from './nameinsentence.mjs';
import { sha256, gitBlobId, stableJson, cmp, withoutAddresses, ADDRESS } from './util.mjs';

export class BuildError extends Error {}

/** The field the build gives every cue beside the columns of its row: the lines of the map that give a sound an entry key. */
export const CUE_ENTRY_MAP = 'entry_map';
/**
 * The lines of the plan's map of the sounds (coverage.tsv) that give a sound an entry key ("<card> with <sound>
 * at entry key <n>"): each with its line (from one) and the words of its first cell.
 */
export function cueEntryMap(text) {
  return text.split('\n').map((words, i) => ({ line: i + 1, words: words.split('\t')[0] })).filter((l) => / at entry key /.test(l.words));
}
/**
 * A number of a cue read from the map says the map's file and its lines, not the cue's own line; every line of
 * the map the row's pattern finds must give the number the reader took, or the build stops by name.
 * @param r what readEliteNumbers made of the cues (its provenance is set here)
 */
export function holdCueMapReads(r, entryMap, mapFile, wherePath) {
  for (const id of r.order) for (const [key, p] of Object.entries(r.provenance[id].names)) {
    if (p.field !== CUE_ENTRY_MAP) continue;
    const pattern = new RegExp(p.read.slice(p.read.indexOf('/') + 1, -1)), held = r.cards[id].numbers[key];
    const found = entryMap.map((l) => ({ line: l.line, word: pattern.exec(l.words)?.[1] })).filter((l) => l.word !== undefined);
    if (found.length === 0) throw new BuildError(`${wherePath}: ${key} of ${id} is read from ${mapFile}, and no line of it holds the words of ${p.read}`);
    const other = found.find((l) => Number(l.word) !== held);
    if (other) throw new BuildError(`${wherePath}: ${key} of ${id} is ${held} on line ${found[0].line} of ${mapFile} and "${other.word}" on line ${other.line}: the map must give the words of ${p.read} one key`);
    p.file = mapFile; p.line = found[0].line; p.lines = found.map((l) => l.line);
  }
}
/** The field of a read BY BODY (row O3496): the same lines of the map, read where the plan gives a sound one entry key on one body's line and another on another body's. */
export const CUE_ENTRY_MAP_BY_BODY = 'entry_map_by_body';
/** What a line of the map that gives an entry key opens with: the shown name of its body and its land ("<shown name> (LA<n>) ..."). */
const MAP_LINE_BODY = /^(.+?) \(LA(\d+)\)/;
/**
 * The ids of the Bestiary by shown name and land (the catalogue's groups "Bestiary / LA<n>: ..."): a function that
 * gives the id of the one body of that land with that shown name, or undefined where the land holds none or two.
 */
export function bestiaryBodyOf(groups) {
  const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const bodies = [];
  for (const [name, group] of Object.entries(groups)) {
    const m = /^Bestiary \/ LA(\d+):/.exec(name);
    if (!m) continue;
    for (const id of group.order) bodies.push({ id, land: Number(m[1]), shown: plain(group.items[id]['Shown name'].raw) });
  }
  return (shown, land) => { const hits = bodies.filter((b) => b.land === land && b.shown === plain(shown)); return hits.length === 1 ? hits[0].id : undefined; };
}
/**
 * A number of a cue the map gives BY BODY (row O3496; the lead's word of Dec 12, 2026, pb117): every line of the map
 * the row's pattern finds is one body's own, and its number is that body's. The cue then holds NO one number under
 * the key (a reader that asks by the cue alone is told none, never another body's): the numbers go out by the body's
 * id. The build stops by name where the pattern finds no line, where a line opens with no one body of the Bestiary,
 * where one body stands on two lines with two numbers, and where every body stands on one number (such a cue is
 * read by the field entry_map, whose one key the map must hold on every line).
 * @param r what readEliteNumbers made of the cues (its number under such a key is taken out; its provenance is set here)
 * @param bodyOf (shown name, land) => the body's id, or undefined (bestiaryBodyOf)
 * @returns {Record<string, Record<string, Record<string, number>>>} by cue, by body id, by key
 */
export function cueMapReadsByBody(r, entryMap, mapFile, wherePath, bodyOf) {
  const out = {};
  for (const id of r.order) for (const [key, p] of Object.entries(r.provenance[id].names)) {
    if (p.field !== CUE_ENTRY_MAP_BY_BODY) continue;
    const pattern = new RegExp(p.read.slice(p.read.indexOf('/') + 1, -1));
    const found = entryMap.map((l) => ({ line: l.line, words: l.words, word: pattern.exec(l.words)?.[1] })).filter((l) => l.word !== undefined);
    if (found.length === 0) throw new BuildError(`${wherePath}: ${key} of ${id} is read by body from ${mapFile}, and no line of it holds the words of ${p.read}`);
    const numbers = {}, lines = {};
    for (const l of found) {
      const m = MAP_LINE_BODY.exec(l.words), body = m ? bodyOf(m[1], Number(m[2])) : undefined;
      if (!body) throw new BuildError(`${wherePath}: ${key} of ${id} is read by body, and line ${l.line} of ${mapFile} opens with no one body of the Bestiary ("${m ? `${m[1]} (LA${m[2]})` : l.words}")`);
      const n = Number(l.word);
      if (!Number.isInteger(n) || n < 1) throw new BuildError(`${wherePath}: ${key} of ${id} on line ${l.line} of ${mapFile} is no place from one: "${l.word}"`);
      if (Object.hasOwn(numbers, body) && numbers[body] !== n) throw new BuildError(`${wherePath}: ${key} of ${id} is ${numbers[body]} on line ${lines[body]} of ${mapFile} and "${l.word}" on line ${l.line}, for the one body ${body}`);
      if (!Object.hasOwn(numbers, body)) { numbers[body] = n; lines[body] = l.line; }
    }
    if (new Set(Object.values(numbers)).size < 2) throw new BuildError(`${wherePath}: ${key} of ${id} is read by body, and every body the map names for it stands on the one key ${Object.values(numbers)[0]}: such a cue is read by the field ${CUE_ENTRY_MAP}`);
    delete r.cards[id].numbers[key];
    for (const [body, n] of Object.entries(numbers)) ((out[id] ??= {})[body] ??= {})[key] = n;
    p.file = mapFile; p.line = found[0].line; p.lines = found.map((l) => l.line); p.byBody = lines;
  }
  return out;
}

/** The files of the list that are not under the root (a sparse clone without them, or a path the planning has not laid). */
export function missingSources(root, files) {
  return files.filter((p) => !fs.existsSync(path.join(root, sourcePath(p))));
}

function walk(dir, keep, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => cmp(a.name, b.name))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, keep, out);
    else if (keep(e.name)) out.push(p);
  }
  return out;
}

function blobsAtCommit(root, commit) {
  const full = execFileSync('git', ['rev-parse', '--verify', `${commit}^{commit}`], { cwd: root, encoding: 'utf8' }).trim();
  const out = execFileSync('git', ['ls-tree', '-r', full], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
  const map = new Map();
  for (const line of out.split('\n')) {
    const m = /^\d+ blob ([0-9a-f]+)\t(.*)$/.exec(line);
    if (m) map.set(m[2], m[1]);
  }
  return { full, map };
}

/**
 * @param {string} root the repo's root
 * @param {{overridesFile?: string, git?: boolean}} opt
 */
export function buildData(root, opt = {}) {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'config/showcase.json'), 'utf8'));
  const planDir = path.dirname(config.plan.door); // game-plan
  const rel = (p) => path.relative(root, p).split(path.sep).join('/');
  const sources = {};
  const readSource = (relPath) => {
    const buf = fs.readFileSync(path.join(root, sourcePath(relPath)));
    sources[relPath] = { sha256: sha256(buf), bytes: buf.length, gitBlob: gitBlobId(buf) };
    return buf.toString('utf8');
  };

  // 1. The plan's Markdown files.
  const markdown = (name) => name.endsWith('.md');
  const mdPaths = walk(path.join(root, planDir), markdown).map(rel);
  const history = path.join(root, ARCHIVE, planDir);
  if (fs.existsSync(history)) {
    for (const p of walk(history, markdown)) mdPaths.push(rel(p).slice(ARCHIVE.length));
    mdPaths.sort(cmp);
  }
  const mds = mdPaths.map((p) => ({ path: p, md: parseMd(readSource(p)) }));

  // 2. The settings.
  const { occurrences, skipped, tablesRead } = readSettingOccurrences(mds);
  const { settings, provenance: settingsProv, disagreements, sentenceOnlyDisagree } = chooseOwners(occurrences);
  const overridesFile = opt.overridesFile ?? path.join(root, config.plan.overrides);
  const overridesName = rel(overridesFile).startsWith('..') ? overridesFile : rel(overridesFile);
  const overrides = readOverrides(fs.readFileSync(overridesFile, 'utf8'), overridesName);
  const planSettingCount = Object.keys(settings).length;
  const proseOverrides = []; // the lines that name no setting: numbers of the prose, laid over once the views are read
  applyOverrides(settings, settingsProv, overrides, overridesName, { later: proseOverrides });

  // The settings the plan states only in its words (no name in code marks): the name is a PICK of the where file.
  const proseWhere = 'pipeline/settings.prose.tsv';
  const proseSettings = readProseSettings(new Map(mds.map((m) => [m.path, m.md])), planDir, settings, { path: proseWhere, text: fs.readFileSync(path.join(root, proseWhere), 'utf8') });
  Object.assign(settings, proseSettings.values);
  Object.assign(settingsProv, proseSettings.provenance);
  // A line of the overrides that names one of them is laid now, as a line of a setting the plan names is: against
  // the file and line the setting was read from and the value as the plan's words write it (figures, or the word
  // where the plan writes the number as a word). The provenance keeps the plan's words and the line's record.
  const overProse = proseOverrides.filter((o) => Object.hasOwn(proseSettings.values, o.setting));
  applyOverrides(settings, settingsProv, overProse, overridesName);
  for (const o of overProse) proseOverrides.splice(proseOverrides.indexOf(o), 1);

  // The settings an addendum of the kit lays (the plan asks for them and gives no number): one place for all of them,
  // pipeline/addenda.where.tsv. An addendum that is read is a source of the manifest beside the plan's files.
  const addendaWhere = 'pipeline/addenda.where.tsv';
  const historicalText = (p) => fs.existsSync(path.join(root, sourcePath(p))) ? readSource(p) : null;
  const addendaSettings = readAddendaSettings(historicalText, 'kit/addenda', settings,
    { path: addendaWhere, text: fs.readFileSync(path.join(root, addendaWhere), 'utf8') });
  Object.assign(settings, addendaSettings.values);
  Object.assign(settingsProv, addendaSettings.provenance);
  for (const name of Object.keys(settings).sort(cmp)) { const s = settings[name], p = settingsProv[name]; delete settings[name]; delete settingsProv[name]; settings[name] = s; settingsProv[name] = p; }

  // The values a setting may not take, by a ruling (pipeline/LAWFUL.tsv): the settings as they stand after the
  // overrides are held to its lines, and the build stops by name on a value a line refuses.
  const lawfulName = 'pipeline/LAWFUL.tsv';
  const lawfulRows = checkLawful(settings, settingsProv, readLawful(fs.readFileSync(path.join(root, lawfulName), 'utf8'), lawfulName), lawfulName, overridesName);

  const notParsed = [];
  for (const name of Object.keys(settings).sort(cmp)) {
    const s = settings[name];
    if (!s.parsed) notParsed.push({ what: 'setting', name, file: settingsProv[name].file, line: settingsProv[name].line, raw: s.raw, why: s.why ?? (s.kind === 'pointer' ? 'the row points at another file and holds no value' : 'the value is not a number, a list or another shape this reader reads; the plan\'s text is kept') });
  }
  for (const s of skipped) notParsed.push({ what: 'setting row', name: s.text, file: s.file, line: s.line, why: s.why });
  // A setting whose sentences differ and that a row of the prose settings reads from one of them (the base that
  // one land's card changes for one body) is a setting by that row, and is not listed as unread.
  for (const s of sentenceOnlyDisagree.filter((d) => !Object.hasOwn(proseSettings.values, d.name))) notParsed.push({ what: 'setting in sentences', name: s.name, file: s.at[0].file, line: s.at[0].line, why: 'its sentences give different values and no setting table holds it', at: s.at });

  // 3. The words.
  const textPath = config.plan.text;
  const textMd = mds.find((m) => m.path === textPath);
  if (!textMd) throw new BuildError(`the text file ${textPath} is not in the plan`);
  const words = readWords(textPath, textMd.md);
  const otherWords = { strings: {}, provenance: {}, differ: [] };
  for (const m of mds) {
    if (m.path === textPath) continue;
    const o = readOtherWords(m.path, m.md, { ...words.strings, ...otherWords.strings });
    Object.assign(otherWords.strings, o.strings);
    Object.assign(otherWords.provenance, o.provenance);
    otherWords.differ.push(...o.differ);
    for (const n of o.notParsed) notParsed.push({ what: 'words', ...n });
  }
  for (const n of words.notParsed) notParsed.push({ what: 'words', ...n });
  // The words of the plan that a ruling changed (pipeline/WORDS-OVERRIDES.tsv, the sister of the settings' table):
  // laid over the text file's own words AFTER the plan's other files were read against them, so what another file
  // of the plan says of a key is still held to the plan's own words. The plan's file and line stay the source.
  const wordOverridesWhere = 'pipeline/WORDS-OVERRIDES.tsv';
  let wordOverrides;
  try {
    wordOverrides = applyWordOverrides(words.strings, words.provenance, readWordOverrides({ path: wordOverridesWhere, text: fs.readFileSync(path.join(root, wordOverridesWhere), 'utf8') }),
      words.placeholders, otherWords.strings, wordOverridesWhere, () => readLengthModel(textPath, readSource(textPath)));
  } catch (e) { if (e instanceof WordOverrideError) throw new BuildError(e.message); throw e; }
  // The words no line of the plan gives, laid by a ruling as marked picks (pipeline/words.picks.tsv): strings
  // beside the plan's, each with its row as its source. A key the plan holds stops the build.
  const wordPicksWhere = 'pipeline/words.picks.tsv';
  let wordPicks;
  try {
    // the plan's own blanks that the game's strings fill (the pack list's blank is the packs' alone, as below)
    const planBlanks = Object.fromEntries(Object.entries(words.placeholders)
      .filter(([n]) => !String(words.provenance[`{${n}}`]?.filledFrom ?? '').includes(PACK_LIST_WORDS))
      .map(([n, v]) => [n, { longest: v.longest, file: words.provenance[`{${n}}`].file, line: words.provenance[`{${n}}`].line }]));
    wordPicks = readWordPicks({ path: wordPicksWhere, text: fs.readFileSync(path.join(root, wordPicksWhere), 'utf8') }, { ...words.strings, ...otherWords.strings }, new Set(Object.keys(words.rankCards)), planBlanks);
  } catch (e) { if (e instanceof WordPickError) throw new BuildError(e.message); throw e; }
  // The words an addendum of the kit lays (pipeline/addenda-words.where.tsv): one table in the text file's own form
  // under a heading of the addendum, read by the plan's own reader of a table of words. A key the plan or a pick
  // holds stops the build. An addendum that is read is a source of the manifest beside the plan's files.
  const addendaWordsWhere = 'pipeline/addenda-words.where.tsv';
  let addendaWords;
  try {
    addendaWords = readAddendaWords(historicalText, 'kit/addenda',
      { ...words.strings, ...otherWords.strings }, new Set(Object.keys(words.rankCards)), wordPicks.strings,
      { path: addendaWordsWhere, text: fs.readFileSync(path.join(root, addendaWordsWhere), 'utf8') });
  } catch (e) { if (e instanceof AddendumWordError) throw new BuildError(e.message); throw e; }
  // Every string of the data and its source: the text file's, the other plan files', the picks', the addenda's.
  const allStrings = { ...words.strings, ...otherWords.strings, ...wordPicks.strings, ...addendaWords.strings };
  const allStringsProv = { ...words.provenance, ...otherWords.provenance, ...wordPicks.provenance, ...addendaWords.provenance };
  for (const d of words.double) notParsed.push({ what: 'words', name: d.key, file: d.file, line: d.line, why: 'the key is in the text file twice; the first stands' });

  // 4. The sound events and the list of music.
  const soundDir = config.plan.soundData.replace(/\/$/, '');
  const cues = readSoundTsv(`${soundDir}/cues.tsv`, readSource(`${soundDir}/cues.tsv`));
  const music = readSoundTsv(`${soundDir}/music.tsv`, readSource(`${soundDir}/music.tsv`));
  for (const n of [...cues.problems, ...music.problems]) notParsed.push({ what: 'sound', ...n });

  // 5. Every table of the plan's catalogue files, as the plan's own cells (not interpreted).
  const planTables = readPlanTables(mds, planDir);
  // The rows an addendum of the kit lays into a table of the plan (pipeline/addenda-rows.where.tsv): one table of
  // that table's own header under a heading of the addendum, laid behind the row the where-file names, here, before
  // any reader of the tables. An addendum that is read is a source of the manifest beside the plan's files.
  const addendaRowsWhere = 'pipeline/addenda-rows.where.tsv';
  let addendaRows;
  try {
    addendaRows = readAddendaRows(historicalText, 'kit/addenda',
      planTables, planDir, { path: addendaRowsWhere, text: fs.readFileSync(path.join(root, addendaRowsWhere), 'utf8') });
  } catch (e) { if (e instanceof AddendumRowError) throw new BuildError(e.message); throw e; }

  // 6. What the first playable run needs, read from those tables by their headings.
  const wherePath = 'pipeline/first-run.where.tsv';
  const firstRun = readFirstRun(mds, planDir, settings, { path: wherePath, text: fs.readFileSync(path.join(root, wherePath), 'utf8') });
  for (const n of firstRun.notParsed) notParsed.push(n);
  // A setting of the plan's words that is a value a land (a row of pipeline/settings.prose.tsv with <lands>) names
  // every land of the rosters once and no other: held here, where the rosters are read.
  try { holdLandsOfProseSettings(proseSettings.provenance, settings, firstRun.rosterLands.map((land) => land.code)); } catch (e) { if (e instanceof ProseSettingError) throw new BuildError(e.message); throw e; }
  const levels = readLevels(firstRun.byPath, planDir, firstRun.rosterLands, settings);
  for (const n of levels.notParsed) notParsed.push(n);
  const catalogue = readCatalogue(firstRun.byPath, planDir, settings);
  for (const n of catalogue.notParsed) notParsed.push(n);
  // The cards of the enemies, the elites and the lords (bullets with a label), and for the first run's bodies
  // the cards of their behaviours and, for a named elite, the cards under its own heading of the elites file.
  const enemyCards = readEnemyCards(firstRun.byPath, planDir, ['ENEMIES-behaviours.md', 'ENEMIES-elites.md', 'ENEMIES-lords.md'], settings, firstRun.rosterLands);
  for (const n of enemyCards.notParsed) notParsed.push(n);
  {
    const le = firstRun.values.levelEnemies, lp = firstRun.provenance.levelEnemies;
    const all = enemyCards.values.cards, elitesFile = `${planDir}/ENEMIES-elites.md`;
    le.cardsOfBehaviour = {}; le.cardsOfBody = {};
    let joined = 0;
    le.bodies.forEach((b, i) => {
      const raw = b.fields.Behaviour?.raw;
      for (const beh of behavioursOf(raw)) {
        const list = enemyCards.values.byBehaviour[beh];
        if (!list) { notParsed.push({ what: 'first run', name: `${b.name}: cards of the behaviour "${beh}"`, file: lp.land.file, line: lp.bodies[i].fields, raw, why: `no third-level heading "${beh}" of ${enemyCards.values.byBehaviourFile} holds cards` }); continue; }
        le.cardsOfBehaviour[beh] = list.map((n) => all[n]);
        joined += list.length;
      }
      const own = all.filter((c) => c.file === elitesFile && c.section.some((x) => x.replace(/^\d+\. /, '').startsWith(`${b.name} (`)));
      if (own.length) { le.cardsOfBody[b.name] = own; joined += own.length; }
    });
    firstRun.counts.enemyCards = joined;
  }

  // The views: values the settings hold only as text, or that stand in the prose, each read into a typed shape.
  const viewsWhere = 'pipeline/views.where.tsv';
  const views = readViews(firstRun.byPath, planDir, settings, settingsProv, { path: viewsWhere, text: fs.readFileSync(path.join(root, viewsWhere), 'utf8') });
  applyProseOverrides(views.values.prose, views.provenance.prose.values, settings, proseOverrides, overridesName);

  // The enemy attacks under one set of names (a view over the enemy cards).
  {
    const attacksWhere = 'pipeline/attacks.where.tsv';
    const attacks = readEnemyAttacks(enemyCards.values, enemyCards.provenance, planDir, settings, settingsProv, { path: attacksWhere, text: fs.readFileSync(path.join(root, attacksWhere), 'utf8') });
    views.values.enemyAttacks = attacks.value;
    views.provenance.enemyAttacks = attacks.provenance;
    views.counts.views++;
    const helperCaps = readBossHelperCaps(firstRun.byPath, settings, levels.cards.values);
    views.values.bossHelperCaps = helperCaps.value;
    views.provenance.bossHelperCaps = helperCaps.provenance;
    views.counts.views++;
    // The two rings of the Walled Courtyard's pinned pillars: the plan's one line, a view of its own.
    try {
      const pillars = readCourtyardPillars(firstRun.byPath, settings, settingsProv);
      views.values.courtyardPillars = pillars.value;
      views.provenance.courtyardPillars = pillars.provenance;
      views.counts.views++;
    } catch (e) { if (e instanceof CourtyardError) throw new BuildError(e.message); throw e; }
    // The per-land factors by all the lands: the table's columns, the sentence above it, a row's own exception.
    try {
      const mults = readLandMults(firstRun.byPath, settings, settingsProv, levels.values.lands.length);
      views.values.landMults = mults.value;
      views.provenance.landMults = { ...mults.provenance, counts: mults.counts };
      views.counts.views++;
    } catch (e) { if (e instanceof LandMultError) throw new BuildError(e.message); throw e; }
    views.names = Object.keys(views.values).sort(cmp);
  }

  // The kit cards of the bosses file as fields, and the named measures of the enemy cards.
  const kitCards = readKitCards(firstRun.byPath, planDir, 'ENEMIES-bosses.md', settings);
  for (const n of kitCards.notParsed) notParsed.push(n);
  const relics = readRelics(planTables, 'GAME-PLAN-systems', settings);
  for (const n of relics.notParsed) notParsed.push(n);
  const cardMeasures = nameEnemyCards(enemyCards.values, enemyCards.provenance);
  for (const n of cardMeasures.notParsed) notParsed.push(n);

  // 7. The composed screen lists and the interface kit's list: JSON of the planning, carried as it stands.
  const ui = {};
  const uiFiles = [
    ['screens_menus', `${config.plan.composed}list/screens_menus.json`],
    ['screens_run', `${config.plan.composed}list/screens_run.json`],
    ['rules', `${config.plan.composed}rules.json`],
    ['styles', `${config.plan.composed}styles.json`],
    ['icons', `${config.plan.composed}icons.json`],
    ['kit_parts', `${config.plan.interfaceKit}kit_parts.json`],
  ];
  const uiProv = {};
  // A list that is not in this clone is a fault, never a smaller data set: src/data/ as committed holds
  // every list, and a run in a sparse clone without them would take them out of it.
  const notRead = [];
  const absent = missingSources(root, uiFiles.map(([, p]) => p));
  if (absent.length) {
    throw new BuildError(`${absent.length} interface list${absent.length === 1 ? ' is' : 's are'} not in this clone, so ${config.paths.data} cannot be made whole: ${absent.join(', ')}. ` +
      `In a sparse clone add them to the sparse set: git sparse-checkout add ${[...new Set(absent.map((p) => `/${p}`))].join(' ')}`);
  }
  for (const [name, p] of uiFiles) {
    ui[name] = JSON.parse(readSource(p));
    uiProv[name] = { file: p, sha256: sources[p].sha256 };
  }
  // What is promised on a touch window (the plan's ruling, not the composed rules): three names added under
  // window_rule, nothing changed. The provenance keeps the carried file's own hash and names what was added.
  const windowPromise = readWindowPromise(firstRun.byPath, `${planDir}/rulings/LR515.md`, ui.rules);
  uiProv.rules.added = { by: 'pipeline/lib/windowpromise.mjs', note: windowPromise.note, values: windowPromise.provenance };
  // A ground of the styles an addendum of the kit lays (the composed styles are carried and not edited by hand):
  // one name a row of pipeline/styles-added.where.tsv, its black a setting's value, nothing changed. The
  // provenance keeps the carried file's own hash and names what was added.
  const stylesAdded = (() => {
    const stylesWhere = 'pipeline/styles-added.where.tsv', by = 'pipeline/lib/stylesadded.mjs';
    let r;
    try {
      r = readStylesAdded({ path: stylesWhere, text: fs.readFileSync(path.join(root, stylesWhere), 'utf8') }, ui.styles, settings, settingsProv, by);
    } catch (e) { if (e instanceof StyleAddedError) throw new BuildError(`styles added: ${e.message}`); throw e; }
    uiProv.styles.added = { by, values: r.provenance };
    return r;
  })();

  // The order of a relic's card lines as the plan's rows have it, and the sizes of a number in the field.
  // PICK: a file of the planning record that a view reads and that is not in this clone is read from the plan
  // commit itself (git show <plan.commit>:<path>; a partial clone fetches the one file), so no clone needs a
  // new line of its sparse set for the data to be made. The file's hash stands in the manifest's sources either
  // way, and a file of the tree that is not the plan commit's is a fault below. Without git (--no-git), or
  // when git cannot give the file, the build stops and names the sparse line that brings it.
  const ofPlanCommitOnly = new Set();
  const readRecord = (relPath) => {
    ofPlanCommitOnly.add(relPath);
    if (fs.existsSync(path.join(root, sourcePath(relPath)))) return readSource(relPath);
    const fault = (why) => new BuildError(`${relPath} is not in this clone and ${why}, so ${config.paths.data} cannot be made whole. In a sparse clone add it to the sparse set: git sparse-checkout add /${relPath}`);
    if (opt.git === false) throw fault('git is not asked (--no-git)');
    let buf;
    try {
      buf = execFileSync('git', ['show', `${config.plan.commit}:${relPath}`], { cwd: root, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    } catch (e) {
      throw fault(`git show ${config.plan.commit}:${relPath} failed (${String(e.stderr ?? e.message).trim().split('\n')[0]})`);
    }
    sources[relPath] = { sha256: sha256(buf), bytes: buf.length, gitBlob: gitBlobId(buf) };
    return buf.toString('utf8');
  };
  {
    const cardLines = readRelicCardLines(relics.values.order, words.strings, words.provenance);
    views.values.relicCardLines = cardLines.value;
    views.provenance.relicCardLines = cardLines.provenance;
    views.counts.views++;
    // What each tag of a relic's card is filled with: the cell "Fills" of its row (views.relicTagFills).
    try {
      const fills = readRelicTagFills(cardLines.value, words.strings, words.provenance, textMd.md.lines, settings);
      views.values.relicTagFills = fills.value;
      views.provenance.relicTagFills = fills.provenance;
      views.counts.views++;
    } catch (e) { if (e instanceof RelicTagFillsError) throw new BuildError(e.message); throw e; }
    const sizesWhere = 'pipeline/field-numbers.where.tsv';
    const record = new Map();
    const sizes = readFieldNumberSizes((p) => { if (!record.has(p)) record.set(p, readRecord(p)); return record.get(p); }, Object.keys(ui.rules.shapes ?? {}),
      { path: sizesWhere, text: fs.readFileSync(path.join(root, sizesWhere), 'utf8') });
    views.values.fieldNumberSizes = sizes.value;
    views.provenance.fieldNumberSizes = { ...sizes.provenance, sha256: sources[sizes.file].sha256 };
    views.counts.views++;
    // What a key of a composed element stands at when the element does not give it: the schema's own row.
    const defaultsWhere = 'pipeline/compose-defaults.where.tsv';
    try {
      const d = readComposeDefaults((p) => { if (!record.has(p)) record.set(p, readRecord(p)); return record.get(p); },
        { path: defaultsWhere, text: fs.readFileSync(path.join(root, defaultsWhere), 'utf8') });
      views.values.composeDefaults = d.value;
      views.provenance.composeDefaults = { ...d.provenance, sha256: Object.fromEntries(d.files.map((f) => [f, sources[f].sha256])) };
      views.counts.views++;
    } catch (e) { if (e instanceof ComposeDefaultError) throw new BuildError(e.message); throw e; }
    // The two lists the line rule holds in the record's own code: the little words and the sentence keys.
    try {
      const b = readLineBreakRules((p) => { if (!record.has(p)) record.set(p, readRecord(p)); return record.get(p); },
        allStrings, allStringsProv);
      views.values.lineBreakRules = b.value;
      views.provenance.lineBreakRules = { ...b.provenance, sha256: Object.fromEntries(b.files.map((f) => [f, sources[f].sha256])) };
      views.counts.views++;
    } catch (e) { if (e instanceof LineBreakRuleError) throw new BuildError(e.message); throw e; }
    // The sizes the names of a Level up hand may take: the rule's ladder and step, the composer's type scale.
    const handNamesWhere = 'pipeline/hand-names.where.tsv';
    try {
      const h = readHandNames((p) => { if (!record.has(p)) record.set(p, readRecord(p)); return record.get(p); },
        { path: handNamesWhere, text: fs.readFileSync(path.join(root, handNamesWhere), 'utf8') });
      views.values.handNames = h.value;
      views.provenance.handNames = { ...h.provenance, sha256: Object.fromEntries(h.files.map((f) => [f, sources[f].sha256])) };
      views.counts.views++;
    } catch (e) { if (e instanceof HandNameError) throw new BuildError(e.message); throw e; }
    views.names = Object.keys(views.values).sort(cmp);
  }

  // The tables of their own: the statuses, the pickups, the mutations, the mounts, the upgrades, the store, the
  // achievements and the lessons, each a table of the plan found by a row of pipeline/tables.where.tsv.
  const tablesWhere = 'pipeline/tables.where.tsv';
  const ownTables = readOwnTables(firstRun.byPath, planDir, settings, { ...words.strings, ...otherWords.strings }, { path: tablesWhere, text: fs.readFileSync(path.join(root, tablesWhere), 'utf8') });

  // The fight of each land's lord: the order of its cards by phase, its fallback and signature, its helpers and
  // what its first clear opens, read from the lord's own lines into a view of its own (views.lordFights).
  const lordFights = (() => {
    const lordsFile = levels.provenance.lands[0].lord?.file;
    if (!lordsFile || !firstRun.byPath.has(lordsFile)) throw new BuildError(`the lords' fights: the levels name no file of the lords (${lordsFile})`);
    const shown = new Map();
    for (const [group, g] of Object.entries(catalogue.values.groups)) {
      const m = /^Bestiary \/ LA(\d+): /.exec(group);
      if (!m) continue;
      for (const id of g.order) { const key = `${m[1]}|${g.items[id]['Shown name'].raw}`; shown.set(key, shown.has(key) ? null : id); }
    }
    const bodyId = (name, land) => shown.get(`${land}|${name}`) ?? undefined;
    let r;
    try { r = readLordFights({ file: lordsFile, lines: firstRun.byPath.get(lordsFile).lines }, levels.values.lands, levels.provenance.lands, bodyId, ownTables.values.tables.mounts); }
    catch (e) { if (e instanceof LordFightError) throw new BuildError(e.message); throw e; }
    // The lords' shared numbers the plan writes in its sentences: the gates' shares, the keys, the base rest.
    try {
      const md = firstRun.byPath.get(lordsFile);
      const rules = readLordRules({ file: lordsFile, lines: md.lines }, md.tables, levels.values.lands.length, settings);
      views.values.lordRules = rules.value;
      views.provenance.lordRules = rules.provenance;
      views.counts.views++;
    } catch (e) { if (e instanceof LordRuleError) throw new BuildError(e.message); throw e; }
    views.values.lordFights = r.value;
    views.provenance.lordFights = { file: lordsFile, line: r.provenance[r.value.order[0]].line, how: 'each lord by three lines of its own section: "Fight order" (the cards of each phase, a card used once at a phase\'s entry apart, the plain fallback, the signature), "Helpers" ("None." or the count, the bodies by their shown name in the land\'s Bestiary, the cap, the post-call rest, the helper\'s own attack where the line gives it) and "Death and reward" (the mount of the first clear by its picture in the Stable, the land it opens by its name)', counts: r.counts, lords: r.provenance };
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The child a body of the rosters leaves when it dies, by the body's own lines (views.rosterChildren).
  try {
    const r = readRosterChildren(firstRun.rosters.values, firstRun.rosters.provenance);
    views.values.rosterChildren = r.value;
    views.provenance.rosterChildren = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof RosterChildError) throw new BuildError(e.message); throw e; }
  // How many bodies a land's Summoner raises in one cast, and which, by the body's own line and the rows of
  // pipeline/roster-raises.where.tsv (views.rosterRaises).
  const rosterRaises = (() => {
    const raisesWhere = 'pipeline/roster-raises.where.tsv';
    if (!views.values.summonerRaiseCount) throw new BuildError('view rosterRaises: the view summonerRaiseCount is not made before it');
    try {
      const r = readRosterRaises({ path: raisesWhere, text: fs.readFileSync(path.join(root, raisesWhere), 'utf8') }, firstRun.rosters.values, firstRun.rosters.provenance, views.values.summonerRaiseCount);
      views.values.rosterRaises = r.value;
      views.provenance.rosterRaises = r.provenance;
      views.counts.views++;
      views.names = Object.keys(views.values).sort(cmp);
      return r;
    } catch (e) { if (e instanceof RosterRaiseError) throw new BuildError(e.message); throw e; }
  })();
  // What the table of the land rules gives beside each cap: the shares, the starts a minute, the levels and the
  // numbers of the review (views.landRuleTargets).
  try {
    const behavioursFile = `${planDir}/ENEMIES-behaviours.md`, md = firstRun.byPath.get(behavioursFile);
    if (!md) throw new BuildError(`view landRuleTargets: the plan holds no file ${behavioursFile}`);
    const r = readLandRuleTargets({ file: behavioursFile, lines: md.lines, headings: md.headings, tables: md.tables }, settings);
    views.values.landRuleTargets = r.value;
    views.provenance.landRuleTargets = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof LandRuleTargetError) throw new BuildError(e.message); throw e; }
  // The bodies and the giants that carry each land's rule (views.landRuleCarriers): the lessons' cells of the
  // rule's row of the land rule table (the data's table landLessons) and the giants of the one sentence of
  // ENEMIES-bosses.md ("These giants carry it: ...", LR74). MEASURED Dec 10, 2026: seven files under
  // src/sim/enemies type these names by hand; the move onto the view is their owners'.
  try {
    const bossesFile = `${planDir}/ENEMIES-bosses.md`, md = firstRun.byPath.get(bossesFile);
    if (!md) throw new BuildError(`view landRuleCarriers: the plan holds no file ${bossesFile}`);
    const lessons = ownTables.values.tables.landLessons, lessonsProv = ownTables.provenance.landLessons;
    if (!lessons || !lessonsProv) throw new BuildError('view landRuleCarriers: the data holds no table landLessons');
    const r = readLandRuleCarriers(lessons, lessonsProv, firstRun.rosters.values, levels.cards.values, { file: bossesFile, lines: md.lines }, views.values.landRuleTargets.order);
    // The named elites and the fights' helpers that carry a rule: the rows of pipeline/landrule-carriers.where.tsv,
    // held against the elites' shared rule and every line of a boss's card that says its helpers use a land rule.
    const elitesFile = `${planDir}/ENEMIES-elites.md`, elitesMd = firstRun.byPath.get(elitesFile), carriersWhere = 'pipeline/landrule-carriers.where.tsv';
    if (!elitesMd) throw new BuildError(`view landRuleCarriers: the plan holds no file ${elitesFile}`);
    readLandRuleOthers(r, { path: carriersWhere, text: fs.readFileSync(path.join(root, carriersWhere), 'utf8') }, enemyCards.values, enemyCards.provenance, { file: elitesFile, lines: elitesMd.lines }, firstRun.rosters.values, levels.cards.values, levels.cards.provenance, firstRun.byPath);
    views.values.landRuleCarriers = r.value;
    views.provenance.landRuleCarriers = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof LandRuleCarrierError) throw new BuildError(e.message); throw e; }
  // The minute pattern inside a level: the slots of every row of the two runs, in written order, with the words
  // of each row that are rules (views.minutePattern); a cell's prose beside its slots by the hand rows of
  // pipeline/minute-pattern.where.tsv, each held against the plan's own line.
  try {
    const behavioursFile = `${planDir}/ENEMIES-behaviours.md`, md = firstRun.byPath.get(behavioursFile);
    if (!md) throw new BuildError(`view minutePattern: the plan holds no file ${behavioursFile}`);
    const minuteWhere = 'pipeline/minute-pattern.where.tsv';
    const rosterRoles = [...new Set(firstRun.rosters.values.lands.flatMap((land) => land.bodies.map((body) => body.fields.Behaviour?.raw)).filter(Boolean))];
    const r = readMinutePattern({ file: behavioursFile, lines: md.lines, headings: md.headings, tables: md.tables }, settings,
      { path: minuteWhere, text: fs.readFileSync(path.join(root, minuteWhere), 'utf8') }, rosterRoles);
    views.values.minutePattern = r.value;
    views.provenance.minutePattern = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof MinutePatternError) throw new BuildError(e.message); throw e; }
  // The first meetings of a level in their written order: the plan's own table of the lands by the levels, each
  // entry held against the rosters (views.firstMeetings). The minute pattern's two lessons are read from it.
  try {
    const behavioursFile = `${planDir}/ENEMIES-behaviours.md`, md = firstRun.byPath.get(behavioursFile);
    if (!md) throw new BuildError(`view firstMeetings: the plan holds no file ${behavioursFile}`);
    const r = readFirstMeetings({ file: behavioursFile, lines: md.lines, headings: md.headings, tables: md.tables }, firstRun.rosters.values, views.values.minutePattern.roles);
    views.values.firstMeetings = r.value;
    views.provenance.firstMeetings = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof FirstMeetingsError) throw new BuildError(e.message); throw e; }
  // From which minute of a level the tougher forms are shown: one sentence of the bullet of that level, the
  // second by the minute pattern's own row (views.tougherTierStart).
  try {
    const behavioursFile = `${planDir}/ENEMIES-behaviours.md`, md = firstRun.byPath.get(behavioursFile);
    if (!md) throw new BuildError(`view tougherTierStart: the plan holds no file ${behavioursFile}`);
    const r = readTougherStart({ file: behavioursFile, lines: md.lines, headings: md.headings }, settings, views.values.minutePattern, views.provenance.minutePattern);
    views.values.tougherTierStart = r.value;
    views.provenance.tougherTierStart = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof TougherStartError) throw new BuildError(e.message); throw e; }
  // What a summoning card of an elite raises: the brackets and the words of its Strike line (views.eliteSummons).
  try {
    const r = readEliteSummons(enemyCards.values.cards, enemyCards.provenance.cards, firstRun.rosters.values, settings);
    views.values.eliteSummons = r.value;
    views.provenance.eliteSummons = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof EliteSummonsError) throw new BuildError(e.message); throw e; }
  // The two health classes of a tougher tier, by the card whose Changes opens "Tougher tier" (views.tougherTiers).
  try {
    const r = readTougherTiers(enemyCards.values.cards, enemyCards.provenance.cards, settings);
    views.values.tougherTiers = r.value;
    views.provenance.tougherTiers = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof TougherTiersError) throw new BuildError(e.message); throw e; }
  // The bosses that share one bar: the one bullet of "What the HUD shows" (views.oneBarBosses).
  try {
    const bossesFile = `${planDir}/ENEMIES-bosses.md`, md = firstRun.byPath.get(bossesFile);
    if (!md) throw new BuildError(`view oneBarBosses: the plan holds no file ${bossesFile}`);
    const r = readOneBarBosses({ file: bossesFile, lines: md.lines, headings: md.headings }, levels.cards.values);
    views.values.oneBarBosses = r.value;
    views.provenance.oneBarBosses = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof OneBarBossesError) throw new BuildError(e.message); throw e; }
  // How many roles a block of a level may hold: the numbers of two sentences of the rule of escalation
  // (views.roleCaps), by the rows of pipeline/role-caps.where.tsv.
  const roleCaps = (() => {
    const behavioursFile = `${planDir}/ENEMIES-behaviours.md`, md = firstRun.byPath.get(behavioursFile);
    if (!md) throw new BuildError(`view roleCaps: the plan holds no file ${behavioursFile}`);
    const capsWhere = 'pipeline/role-caps.where.tsv';
    let r;
    try {
      r = readRoleCaps({ path: capsWhere, text: fs.readFileSync(path.join(root, capsWhere), 'utf8') }, { file: behavioursFile, lines: md.lines });
    } catch (e) { if (e instanceof RoleCapsError) throw new BuildError(`view roleCaps: ${e.message}`); throw e; }
    views.values.roleCaps = r.value;
    views.provenance.roleCaps = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // Where the touch stick stands when its place is fixed: the numbers, the window families and the mode's word
  // of the one sentence of its ruling (views.touchStickPlace), by the rows of pipeline/touch-stick-place.where.tsv.
  const touchStickPlace = (() => {
    const rulingsFile = `${planDir}/LEAD-RULINGS.md`, md = firstRun.byPath.get(rulingsFile);
    if (!md) throw new BuildError(`view touchStickPlace: the plan holds no file ${rulingsFile}`);
    const placeWhere = 'pipeline/touch-stick-place.where.tsv';
    let r;
    try {
      r = readTouchStickPlace({ path: placeWhere, text: fs.readFileSync(path.join(root, placeWhere), 'utf8') }, { file: rulingsFile, lines: md.lines },
        Object.keys(ui.rules.shapes ?? {}), settings, settingsProv, views.values.touchStickSize, views.provenance.touchStickSize);
    } catch (e) { if (e instanceof TouchStickPlaceError) throw new BuildError(`view touchStickPlace: ${e.message}`); throw e; }
    views.values.touchStickPlace = r.value;
    views.provenance.touchStickPlace = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The most times one body begins a flash in a second, by the word of the player's flashing
  // (views.hitFlashMostPerS), by the rows of pipeline/hit-flash-most.where.tsv: numbers the data already holds
  // by name from the plan's words (after the overrides), or none by the plan's own words for the setting's word.
  const hitFlashMost = (() => {
    const flashWhere = 'pipeline/hit-flash-most.where.tsv';
    const linesOf = (file) => firstRun.byPath.get(file)?.lines ?? [];
    let r;
    try {
      r = readHitFlashMost({ path: flashWhere, text: fs.readFileSync(path.join(root, flashWhere), 'utf8') }, settings, settingsProv, views.values.prose, views.provenance.prose.values, linesOf);
    } catch (e) { if (e instanceof HitFlashMostError) throw new BuildError(`view hitFlashMostPerS: ${e.message}`); throw e; }
    views.values.hitFlashMostPerS = r.value;
    views.provenance.hitFlashMostPerS = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The poses a second of a regular's walk, by its gait (views.regularMovePoseRate): the plan's own name in code
  // marks in a cell of its table of clips, by the row of pipeline/regular-move-pose-rate.where.tsv.
  const regularMovePoseRate = (() => {
    const rateWhere = 'pipeline/regular-move-pose-rate.where.tsv';
    let r;
    try {
      r = readRegularMovePoseRate({ path: rateWhere, text: fs.readFileSync(path.join(root, rateWhere), 'utf8') }, planDir, (file) => firstRun.byPath.get(file)?.lines);
    } catch (e) { if (e instanceof RegularMovePoseRateError) throw new BuildError(`view regularMovePoseRate: ${e.message}`); throw e; }
    views.values.regularMovePoseRate = r.value;
    views.provenance.regularMovePoseRate = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The text key of the name of a land's rule, by land (views.landRuleNames): the run of keys the row of a blank
  // gives in the plan's table of blanks; what fills the blank of the Land view's "Land rule" line.
  const landRuleNames = (() => {
    let r;
    try {
      r = readLandRuleNames(
        Object.keys(words.placeholders).map((name) => ({ name, ...words.provenance[`{${name}}`] })),
        allStrings, (key) => allStringsProv[key], levels.values.lands);
    } catch (e) { if (e instanceof LandRuleNameError) throw new BuildError(e.message); throw e; }
    views.values.landRuleNames = r.value;
    views.provenance.landRuleNames = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The two sentences of every Bestiary entry, from the three places the plan keeps them in, under one name
  // (views.bestiaryWords), and the lords' three class words in capitals.
  const bestiaryWords = (() => {
    const lordsFile = levels.provenance.lands[0].lord?.file;
    let r;
    try {
      r = readBestiaryWords(catalogue.values.groups, firstRun.rosters.values, firstRun.rosters.provenance, { ...words.strings, ...otherWords.strings }, { ...words.provenance, ...otherWords.provenance },
        { file: lordsFile, lines: firstRun.byPath.get(lordsFile).lines }, levels.values.lands, { file: textPath, lines: textMd.md.lines },
        (() => { const f = [...firstRun.byPath.keys()].filter((k) => k.endsWith('/BALANCE.md')); if (f.length !== 1) throw new BuildError(`view bestiaryWords: ${f.length} files of the plan are named BALANCE.md`); return { file: f[0], lines: firstRun.byPath.get(f[0]).lines }; })());
    } catch (e) { if (e instanceof BestiaryWordError) throw new BuildError(e.message); throw e; }
    views.values.bestiaryWords = r.value;
    views.provenance.bestiaryWords = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The three class words of every Bestiary entry in capitals, by the one rule of the text file's row
  // `{class_caps}` (views.bestiaryClasses).
  const bestiaryClasses = (() => {
    const one = (name) => { const f = [...firstRun.byPath.keys()].filter((k) => k.endsWith('/' + name)); if (f.length !== 1) throw new BuildError(`view bestiaryClasses: ${f.length} files of the plan are named ${name}`); return { file: f[0], lines: firstRun.byPath.get(f[0]).lines }; };
    const linesOf = (file) => { const md = firstRun.byPath.get(file); if (!md) throw new BuildError(`view bestiaryClasses: the plan holds no file ${file}`); return md.lines; };
    let r;
    try {
      r = readBestiaryClasses(views.values.bestiaryWords, views.provenance.bestiaryWords, firstRun.rosters.values, firstRun.rosters.provenance, kitCards.values, kitCards.provenance,
        levels.cards.values, levels.cards.provenance, linesOf, one('ENEMIES-bosses.md'), one('BALANCE.md'));
    } catch (e) { if (e instanceof BestiaryClassError) throw new BuildError(e.message); throw e; }
    views.values.bestiaryClasses = r.value;
    views.provenance.bestiaryClasses = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // What the Runner of each land spills and how long it can be out of reach, by the plan's own pattern
  // `<runner>.<name>` (views.runnerLands).
  const runnerLands = (() => {
    const f = [...firstRun.byPath.keys()].filter((k) => k.endsWith('/ENEMIES-bosses.md'));
    if (f.length !== 1) throw new BuildError(`view runnerLands: ${f.length} files of the plan are named ENEMIES-bosses.md`);
    let r;
    try {
      r = readRunnerLands(levels.cards.values, levels.cards.provenance, settings, settingsProv, { file: f[0], lines: firstRun.byPath.get(f[0]).lines });
    } catch (e) { if (e instanceof RunnerLandError) throw new BuildError(e.message); throw e; }
    views.values.runnerLands = r.value;
    views.provenance.runnerLands = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // What the stronger Runner's own card spills as it recovers, by land: the names of the settings, by the rows
  // of pipeline/runner-stronger-spill.where.tsv (views.runnerStrongerSpill).
  const runnerStrongerSpill = (() => {
    const spillWhere = 'pipeline/runner-stronger-spill.where.tsv';
    const linesOf = (file) => {
      const md = firstRun.byPath.get(file);
      if (!md) throw new BuildError(`view runnerStrongerSpill: the plan holds no file ${file}`);
      return md.lines;
    };
    let r;
    try {
      r = readRunnerStrongerSpill({ path: spillWhere, text: fs.readFileSync(path.join(root, spillWhere), 'utf8') }, runnerLands, levels.cards.values, levels.cards.provenance, { value: kitCards.values, provenance: kitCards.provenance }, settings, linesOf);
    } catch (e) { if (e instanceof RunnerStrongerSpillError) throw new BuildError(e.message); throw e; }
    views.values.runnerStrongerSpill = r.value;
    views.provenance.runnerStrongerSpill = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // What opens each entry of the store and each mount, in parts, and the charge of each single purchase
  // (views.unlocks), by the rows of pipeline/unlocks.where.tsv.
  const unlocks = (() => {
    const unlocksWhere = 'pipeline/unlocks.where.tsv';
    let r;
    try {
      r = readUnlocks(ownTables.values.tables, ownTables.provenance, levels.values.lands, settings, { path: unlocksWhere, text: fs.readFileSync(path.join(root, unlocksWhere), 'utf8') });
    } catch (e) { if (e instanceof UnlockError) throw new BuildError(e.message); throw e; }
    views.values.unlocks = r.value;
    views.provenance.unlocks = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The names of the bosses' signatures, by the boss's id of the Bestiary (views.bossSignatures): the sound's
  // lines name a signature by these words.
  const bossSignatures = (() => {
    const signaturesWhere = 'pipeline/boss-signatures.where.tsv';
    const shown = new Map();
    for (const [group, g] of Object.entries(catalogue.values.groups)) {
      const m = /^Bestiary \/ LA(\d+): /.exec(group);
      if (!m) continue;
      for (const id of g.order) { const key = `${m[1]}|${g.items[id]['Shown name'].raw}`; shown.set(key, shown.has(key) ? null : id); }
    }
    let r;
    try {
      r = readBossSignatures({ path: signaturesWhere, text: fs.readFileSync(path.join(root, signaturesWhere), 'utf8') }, levels.values.lands, levels.provenance.lands, firstRun.byPath, (name, land) => shown.get(`${land}|${name}`) ?? undefined);
    } catch (e) { if (e instanceof BossSignatureError) throw new BuildError(e.message); throw e; }
    views.values.bossSignatures = r.value;
    views.provenance.bossSignatures = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // What a boss card sets in place of its kit card, pair by pair of its cell "Overrides" (views.cardOverrides).
  const cardOverrides = (() => {
    const overridesWhere = 'pipeline/card-overrides.where.tsv';
    const shown = new Map();
    for (const [group, g] of Object.entries(catalogue.values.groups)) {
      const m = /^Bestiary \/ LA(\d+): /.exec(group);
      if (!m) continue;
      for (const id of g.order) { const key = `${m[1]}|${g.items[id]['Shown name'].raw}`; shown.set(key, shown.has(key) ? null : id); }
    }
    let r;
    try {
      r = readCardOverrides({ path: overridesWhere, text: fs.readFileSync(path.join(root, overridesWhere), 'utf8') }, levels.cards.values, levels.cards.provenance, firstRun.byPath, settings, (name, land) => shown.get(`${land}|${name}`) ?? undefined);
    } catch (e) { if (e instanceof CardOverrideError) throw new BuildError(e.message); throw e; }
    views.values.cardOverrides = r.value;
    views.provenance.cardOverrides = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The values no line of the plan gives, each laid by an order with its source beside it (views.picks).
  const picks = (() => {
    const picksWhere = 'pipeline/picks.where.tsv';
    let r;
    try {
      r = readPicks({ path: picksWhere, text: fs.readFileSync(path.join(root, picksWhere), 'utf8') }, firstRun.byPath, new Set([...Object.keys(settings), ...Object.keys(views.values.prose ?? {})]), { settings, provenance: settingsProv });
    } catch (e) { if (e instanceof PickError) throw new BuildError(e.message); throw e; }
    views.values.picks = r.value;
    views.provenance.picks = r.provenance;
    views.counts.views++;
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();
  // The attack cards under one shape: form, ground mark and the shared measures of every enemy card, kit card
  // and boss card (the count M9 must equal).
  const marksWhere = 'pipeline/marks.where.tsv', attackCardsWhere = 'pipeline/attack-cards.where.tsv';
  const attackCards = readAttackCards({ byPath: firstRun.byPath, planDir, settings, settingsProv, enemyCards: enemyCards.values, enemyProv: enemyCards.provenance, kitCards: kitCards.values, kitProv: kitCards.provenance, bossCards: levels.cards.values, bossProv: levels.cards.provenance, planTables },
    { path: marksWhere, text: fs.readFileSync(path.join(root, marksWhere), 'utf8') }, { path: attackCardsWhere, text: fs.readFileSync(path.join(root, attackCardsWhere), 'utf8') });
  // The named elites' numbers: a view of their own (views.eliteAttacks), in the shape of a card of the view of
  // the enemy attacks. They do not join that view: its list of cards is what the enemies' machine reads today,
  // and a list that grows is a list that changed. A card that view holds already is a fault here.
  const eliteNumbersWhere = 'pipeline/elite-numbers.where.tsv';
  const eliteNumbers = (() => {
    const classes = new Map(attackCards.value.cards.filter((c) => c.set === 'elites').map((c) => [c.card, c.strikeClass ?? c.strikeClasses?.[0] ?? null]));
    const r = readEliteNumbers(enemyCards.values, enemyCards.provenance, cardMeasures.values, `${planDir}/ENEMIES-elites.md`,
      (heading) => { if (!classes.has(heading)) throw new BuildError(`${eliteNumbersWhere}: the attack cards hold no elite card "${heading}"`); return classes.get(heading); },
      { path: eliteNumbersWhere, text: fs.readFileSync(path.join(root, eliteNumbersWhere), 'utf8') });
    for (const h of r.order) if (Object.hasOwn(views.values.enemyAttacks.cards, h)) throw new BuildError(`${eliteNumbersWhere}: the view of the enemy attacks holds "${h}" already by pipeline/attacks.where.tsv; one of the two rows must go`);
    views.values.eliteAttacks = { order: [...r.order], names: [...r.names].sort(cmp), cards: r.cards };
    views.counts.views++;
    views.provenance.eliteAttacks = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: eliteNumbersWhere, how: 'the cards of the where file: each key by its read (a named measure, a place among the field\'s measures, or the plan\'s words before the number)', counts: r.counts, cards: r.provenance };
    return r;
  })();
  // The numbers a named elite holds between its cards (its band, its retreat distance): the lines of the elite's
  // own section, a view of their own by the elite's name (views.eliteBodies).
  const eliteBodiesWhere = 'pipeline/elite-bodies.where.tsv';
  // The words of a body (when it keeps its band), by the plan's own word: a second where file of the same view.
  const eliteBodyWordsWhere = 'pipeline/elite-body-words.where.tsv';
  const eliteBodies = (() => {
    let r;
    try { r = readEliteBodies(enemyCards.values, enemyCards.provenance, `${planDir}/ENEMIES-elites.md`, { path: eliteBodiesWhere, text: fs.readFileSync(path.join(root, eliteBodiesWhere), 'utf8') }, { path: eliteBodyWordsWhere, text: fs.readFileSync(path.join(root, eliteBodyWordsWhere), 'utf8') }); }
    catch (e) { if (e instanceof EliteBodyError) throw new BuildError(e.message); throw e; }
    views.values.eliteBodies = r.value;
    views.counts.views++;
    views.provenance.eliteBodies = { file: r.provenance[r.value.order[0]].file, line: r.provenance[r.value.order[0]].line, where: eliteBodiesWhere, wordsWhere: eliteBodyWordsWhere, how: 'the named elites of the where file, by the name in the heading of the elite\'s own section: each key by its read (the plan\'s words before the number, or the plan\'s words as a pattern with one group); a word of a body (when it keeps its band) is the plan\'s own word at the group of its row\'s pattern, by the second where file', counts: r.counts, elites: r.provenance };
    return r;
  })();
  // The named elites' veteran trims: the level they start on, the one card of each elite that bears the trim
  // and the name of what it adds (views.eliteTrims). The setting of the level must say what the rule says.
  const eliteTrims = (() => {
    let r;
    try { r = readEliteTrims(enemyCards.values, enemyCards.provenance, `${planDir}/ENEMIES-elites.md`, attackCards.value.classes); }
    catch (e) { if (e instanceof EliteTrimError) throw new BuildError(e.message); throw e; }
    const level = settings.elite_veteran_from_level;
    if (!level || level.value !== r.value.fromLevel) throw new BuildError(`the elites' veteran trims: the setting elite_veteran_from_level (${level?.value}) is not the level of the rule (${r.value.fromLevel})`);
    views.values.eliteTrims = r.value;
    views.counts.views++;
    views.provenance.eliteTrims = r.provenance;
    return r;
  })();
  // The numbers of the veteran trims and the class each deals: a view of their own (views.eliteTrimNumbers), by
  // the elite's name, from the Changes of the card that bears the trim.
  const eliteTrimsWhere = 'pipeline/elite-trims.where.tsv';
  const eliteTrimNumbers = (() => {
    let r;
    try {
      r = readEliteTrimNumbers(enemyCards.values, enemyCards.provenance, cardMeasures.values, `${planDir}/ENEMIES-elites.md`, eliteTrims.value, attackCards.value.classes,
        { path: eliteTrimsWhere, text: fs.readFileSync(path.join(root, eliteTrimsWhere), 'utf8') });
    } catch (e) { if (e instanceof EliteTrimNumberError) throw new BuildError(e.message); throw e; }
    views.values.eliteTrimNumbers = r.value;
    views.counts.views++;
    views.provenance.eliteTrimNumbers = r.provenance;
    return r;
  })();
  // The behaviours' numbers: the same reader, their own where file, their own view (views.behaviourAttacks).
  // The view of the enemy attacks stands as it was: the enemies' machine of main takes every card of it as one
  // of its six (the behaviours owner's word of Dec 3, 2026, 1:59 AM MT).
  const behaviourNumbersWhere = 'pipeline/behaviour-numbers.where.tsv';
  const behaviourNumbers = (() => {
    const classes = new Map(attackCards.value.cards.filter((c) => c.set === 'behaviours').map((c) => [c.card, c.strikeClass ?? c.strikeClasses?.[0] ?? null]));
    // A behaviour's own line (the words under its heading, before its first card) is handed to its cards as the
    // field "Behaviour", so that a measure of that line is read as a card's (pipeline/lib/behaviourlines.mjs).
    const behavioursFile = `${planDir}/ENEMIES-behaviours.md`, behavioursMd = firstRun.byPath.get(behavioursFile);
    if (!behavioursMd) throw new BuildError(`${behaviourNumbersWhere}: the plan holds no file ${behavioursFile}`);
    let own;
    try { own = withBehaviourLines(enemyCards.values, enemyCards.provenance, { lines: behavioursMd.lines, headings: behavioursMd.headings }, behavioursFile); } catch (e) { if (e instanceof BehaviourLineError) throw new BuildError(e.message); throw e; }
    const r = readEliteNumbers(own.cards, own.prov, cardMeasures.values, behavioursFile,
      (heading) => { if (!classes.has(heading)) throw new BuildError(`${behaviourNumbersWhere}: the attack cards hold no behaviour card "${heading}"`); return classes.get(heading); },
      { path: behaviourNumbersWhere, text: fs.readFileSync(path.join(root, behaviourNumbersWhere), 'utf8') });
    r.behaviourField = { name: BEHAVIOUR_FIELD, how: 'the one line of words under a behaviour\'s heading, before its first card, read as a field of each of its cards', lines: own.lines };
    views.values.behaviourAttacks = { order: [...r.order], names: [...r.names].sort(cmp), cards: r.cards };
    views.counts.views++;
    views.provenance.behaviourAttacks = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: behaviourNumbersWhere, how: 'the cards of the where file: each key by its read (a named measure, a place among the field\'s measures, the plan\'s words before the number, the plan\'s words as a pattern, or the number another card holds)', counts: r.counts, cards: r.provenance, behaviourField: r.behaviourField };
    return r;
  })();

  // The numbers of the giants' inherited moves (the cards of the behaviours a giant takes over): the same
  // reader, their own where file, their own view (views.inheritedAttacks), so that the list of the behaviours'
  // cards stands as the agents read it.
  const inheritedNumbersWhere = 'pipeline/inherited-numbers.where.tsv';
  const inheritedNumbers = (() => {
    const classes = new Map(attackCards.value.cards.filter((c) => c.set === 'behaviours').map((c) => [c.card, c.strikeClass ?? c.strikeClasses?.[0] ?? null]));
    const r = readEliteNumbers(enemyCards.values, enemyCards.provenance, cardMeasures.values, `${planDir}/ENEMIES-behaviours.md`,
      (heading) => { if (!classes.has(heading)) throw new BuildError(`${inheritedNumbersWhere}: the attack cards hold no behaviour card "${heading}"`); return classes.get(heading); },
      { path: inheritedNumbersWhere, text: fs.readFileSync(path.join(root, inheritedNumbersWhere), 'utf8') });
    for (const h of r.order) if (views.values.behaviourAttacks.order.includes(h)) throw new BuildError(`${inheritedNumbersWhere}: the card "${h}" is already a card of the behaviours' numbers`);
    views.values.inheritedAttacks = { order: [...r.order], names: [...r.names].sort(cmp), cards: r.cards };
    views.counts.views++;
    views.provenance.inheritedAttacks = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: inheritedNumbersWhere, how: 'the cards of the where file: each key by its read (a named measure, a place among the field\'s measures, the plan\'s words before the number, the plan\'s words as a pattern, or the number another card holds)', counts: r.counts, cards: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();

  // The numbers of the land rules' own cards (the cards of the behaviours under "Land rule caps and frequency":
  // "Briar Snags, LA2 Swarmer, Skirmisher and Splitter"): the same reader, their own where file, their own view
  // (views.landRuleAttacks), so that the list of the behaviours' cards stands as the agents read it. Asked by the
  // enemies' owner through the lead (Dec 3, 2026, 9:13 AM MT): its module read them from a named elite's card.
  const landRuleNumbersWhere = 'pipeline/landrule-numbers.where.tsv';
  const landRuleNumbers = (() => {
    const classes = new Map(attackCards.value.cards.filter((c) => c.set === 'behaviours').map((c) => [c.card, c.strikeClass ?? c.strikeClasses?.[0] ?? null]));
    const r = readEliteNumbers(enemyCards.values, enemyCards.provenance, cardMeasures.values, `${planDir}/ENEMIES-behaviours.md`,
      (heading) => { if (!classes.has(heading)) throw new BuildError(`${landRuleNumbersWhere}: the attack cards hold no behaviour card "${heading}"`); return classes.get(heading); },
      { path: landRuleNumbersWhere, text: fs.readFileSync(path.join(root, landRuleNumbersWhere), 'utf8') });
    for (const h of r.order) for (const other of ['behaviourAttacks', 'inheritedAttacks']) if (views.values[other].order.includes(h)) throw new BuildError(`${landRuleNumbersWhere}: the card "${h}" is already a card of views.${other}`);
    views.values.landRuleAttacks = { order: [...r.order], names: [...r.names].sort(cmp), cards: r.cards };
    views.counts.views++;
    views.provenance.landRuleAttacks = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: landRuleNumbersWhere, how: 'the cards of the where file: each key by its read (a named measure, a place among the field\'s measures, the plan\'s words before the number, the plan\'s words as a pattern, or the number another card holds)', counts: r.counts, cards: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();

  // The words of the land rules' own cards (views.landRuleWords): a body's name a card writes in its words, by a
  // key of pipeline/landrule-words.where.tsv (the body that comes in files, the Formation's When). Asked by the
  // enemies' owner (Dec 10, 2026, 4:04 AM MT): the director's file read that name by a pattern typed there. A
  // view of its own beside views.landRuleAttacks, whose cards keep their shape. PICK: the keys (fileBody, boltBody, ramBody, ownHandBody): the
  // cards give these names no key, so each is the name the code that reads it gives it. To undo: rename the row.
  const landRuleWordsWhere = 'pipeline/landrule-words.where.tsv';
  try {
    // The land rules' own cards: the cards of the behaviours' file named "<rule>, ..." by a rule of the land rule
    // table (views.landRuleCarriers), so a rule whose card has no measure by a key (views.landRuleAttacks) can still give a word.
    const behavioursFile = `${planDir}/ENEMIES-behaviours.md`, carried = views.values.landRuleCarriers.order;
    const ruleCards = enemyCards.values.cards.filter((c) => c.file === behavioursFile && carried.some((rule) => c.heading.startsWith(`${rule}, `))).map((c) => c.heading);
    for (const card of landRuleNumbers.order) if (!ruleCards.includes(card)) throw new BuildError(`view landRuleWords: "${card}", a card of views.landRuleAttacks, is named by no rule of views.landRuleCarriers`);
    const r = readLandRuleWords(enemyCards.values, enemyCards.provenance, behavioursFile, ruleCards,
      firstRun.rosters.values.lands.flatMap((l) => l.bodies.map((b) => b.name)), { path: landRuleWordsWhere, text: fs.readFileSync(path.join(root, landRuleWordsWhere), 'utf8') });
    views.values.landRuleWords = { order: [...r.order], names: [...r.names], cards: r.cards };
    views.counts.views++;
    views.provenance.landRuleWords = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: landRuleWordsWhere, how: 'the cards of the where file: each key by its read, the plan\'s words of one field of the card as a pattern, the name of a body of the rosters at its one group', counts: r.counts, cards: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof LandRuleWordError) throw new BuildError(e.message); throw e; }

  // The lords' measures by name (the mapper's rows O375 and O397; the lead's ruling of Dec 5, 2026, 2:38 AM MT:
  // "names by card are a row of Phase 3 (one sha of the data, one of the lords)"): the measures of the lords'
  // cards and of the two shared cards above them that the plan gives no name and the lords' code read by their
  // place in the field. The same reader, their own where file, their own view (views.lordNumbers). The strike's
  // class is the attack cards' for a lord's card and null for a shared card, which is no attack.
  // PICK (game-plan/ENEMIES-lords.md, the cards from l.24 on: the plan names none of these measures): the keys
  // are the names the lords' code gives them where it has one, spelled as the other cards' views spell theirs
  // (_L, _s, _deg). The view is new and of its own: nothing the agents read today moves.
  const lordNumbersWhere = 'pipeline/lord-numbers.where.tsv';
  const lordNumbers = (() => {
    const classes = new Map(attackCards.value.cards.filter((c) => c.set === 'lords').map((c) => [c.card, c.strikeClass ?? c.strikeClasses?.[0] ?? null]));
    let r;
    try {
      r = readEliteNumbers(enemyCards.values, enemyCards.provenance, cardMeasures.values, `${planDir}/ENEMIES-lords.md`,
        (heading) => classes.get(heading) ?? null,
        { path: lordNumbersWhere, text: fs.readFileSync(path.join(root, lordNumbersWhere), 'utf8') });
    } catch (e) { if (e instanceof EliteNumberError) throw new BuildError(e.message); throw e; }
    if (r.order.length === 0) throw new BuildError(`${lordNumbersWhere}: the file names no card`);
    views.values.lordNumbers = { order: [...r.order], names: [...r.names].sort(cmp), cards: r.cards };
    views.counts.views++;
    views.provenance.lordNumbers = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: lordNumbersWhere, how: 'the cards of the where file: each key by its read (a named measure, a place among the field\'s measures, the plan\'s words before the number, the plan\'s words as a pattern, or the number another card holds)', counts: r.counts, cards: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();

  // The words of the lords' cards (views.lordWords): the code of another card that a lord's card writes in its
  // words, by a key of pipeline/lord-words.where.tsv (the attack that may follow it: "If followed by <code>").
  // Asked by the builder of the lords of lands 5 to 8 (Dec 10, 2026, 6:54 AM MT; the map's rows O2543 and
  // O2544): the lords' files read that code by a pattern typed there. A view of its own beside
  // views.lordNumbers, whose cards keep their shape. PICK: the key (followUp): the cards give this word no
  // key, so it is the name the code that reads it gives it. To undo: rename the rows.
  const lordWordsWhere = 'pipeline/lord-words.where.tsv';
  try {
    const r = readLordWords(enemyCards.values, enemyCards.provenance, `${planDir}/ENEMIES-lords.md`, { path: lordWordsWhere, text: fs.readFileSync(path.join(root, lordWordsWhere), 'utf8') });
    views.values.lordWords = { order: [...r.order], names: [...r.names], cards: r.cards };
    views.counts.views++;
    views.provenance.lordWords = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: lordWordsWhere, how: 'the cards of the where file: each key by its read, the plan\'s words of one field of the card as a pattern, the code of another card of the same lord at its one group', counts: r.counts, cards: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof LordWordError) throw new BuildError(e.message); throw e; }

  // The lists of bodies an elite's card names in its words (views.eliteNames): the bodies a card lists in
  // brackets, by a key of pipeline/elite-names.where.tsv (the Pack Snarl's When: "Weald regular (...)").
  // Asked by the elites' builder (Dec 10, 2026, 8:26 AM MT; the remainder of the map's row O2449): the elites'
  // file bore the names typed. Each name is held to a body of the caster's land or the child of one
  // (views.rosterChildren). PICK: the key (rallyBodies): the card gives this list no key, so it is the name
  // the code that reads it gives it. To undo: rename the row.
  const eliteNamesWhere = 'pipeline/elite-names.where.tsv';
  try {
    const r = readEliteNames(enemyCards.values, enemyCards.provenance, `${planDir}/ENEMIES-elites.md`, firstRun.rosters.values, views.values.rosterChildren, { path: eliteNamesWhere, text: fs.readFileSync(path.join(root, eliteNamesWhere), 'utf8') });
    views.values.eliteNames = { order: [...r.order], names: [...r.names], cards: r.cards };
    views.counts.views++;
    views.provenance.eliteNames = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: eliteNamesWhere, how: 'the cards of the where file: each key by its read, the plan\'s words of one field of the card as a pattern, the list of bodies at its one group (whole in its brackets, parted by ", "), each a body of the caster\'s land or the child of one', counts: r.counts, cards: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof EliteNameError) throw new BuildError(e.message); throw e; }

  // The named elites whose own card plants a breakable part (views.elitePlanters), by the elite's name: the
  // caster of a card of pipeline/elite-planters.where.tsv, whose words the row's pattern reads. For the scene's
  // builder (the row O2257 of the list of what is owed; his file bore the one name typed). PICK
  // (game-plan/ENEMIES-elites.md l.541): "plants a part" is read from the words "breakable support prop".
  const elitePlantersWhere = 'pipeline/elite-planters.where.tsv';
  try {
    const r = readElitePlanters(enemyCards.values, enemyCards.provenance, `${planDir}/ENEMIES-elites.md`, { path: elitePlantersWhere, text: fs.readFileSync(path.join(root, elitePlantersWhere), 'utf8') });
    views.values.elitePlanters = r.value;
    views.counts.views++;
    views.provenance.elitePlanters = { file: r.provenance[r.value.order[0]].file, line: r.provenance[r.value.order[0]].line, where: elitePlantersWhere, how: 'the cards of the where file: the caster of each (the words after the last ", " of its heading), a named elite with a section of its own, by the plan\'s words of a planted part at the one group of the row\'s pattern', counts: r.counts, elites: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
  } catch (e) { if (e instanceof ElitePlanterError) throw new BuildError(e.message); throw e; }

  // The numbers of the bosses' kit cards that the cards name no measure for: the same reads, their own where
  // file, a view of their own (views.kitNumbers). kit-cards.json stands as it was.
  const kitNumbersWhere = 'pipeline/kit-numbers.where.tsv';
  const kitNumbers = (() => {
    const classes = new Map(attackCards.value.cards.filter((c) => c.set === 'kit').map((c) => [c.card, c.strikeClass ?? c.strikeClasses?.[0] ?? null]));
    let r;
    try {
      r = readKitNumbers(kitCards.values, kitCards.provenance, (code) => { if (!classes.has(code)) throw new BuildError(`${kitNumbersWhere}: the attack cards hold no kit card "${code}"`); return classes.get(code); },
        { path: kitNumbersWhere, text: fs.readFileSync(path.join(root, kitNumbersWhere), 'utf8') });
    } catch (e) { if (e instanceof KitNumberError) throw new BuildError(e.message); throw e; }
    views.values.kitNumbers = { order: [...r.order], names: [...r.names].sort(cmp), cards: r.cards };
    views.counts.views++;
    views.provenance.kitNumbers = { file: r.provenance[r.order[0]].file, line: r.provenance[r.order[0]].line, where: kitNumbersWhere, how: 'the kit cards of the where file: each key (the field\'s label, a point, the name) by its read (a place among the field\'s measures, the plan\'s words before the number, or the plan\'s words as a pattern: figures or a count in a word)', counts: r.counts, cards: r.provenance };
    return r;
  })();

  // The numbers a row of the plan's sound list names in its words (views.cueNumbers): the seconds the Runner's
  // bar ticks at its end ("last five seconds", in the cue's name), the entry key a cue plays on ("third entry
  // pose", "Entry key <n>") and the key pose of a signature ("Lost in the Dust key <n>"), in the row's
  // plays_when. The code of the fights read them off the rows by patterns typed there, two of them with a
  // typed nought where the words read no more (MEASURED on main c0a13e39; the lead's word of Dec 9, 2026,
  // 11:04 PM MT, pb13). The same reader as the cards' numbers, a cue for a card and a column for a field; the
  // where file names the cue, the key and the read (column/pattern/), and a row that reads no number stops the
  // build by name. PICK: the keys (lastSeconds, entryKey, lostInTheDustKey): the list gives the numbers no names.
  // PICK: the keys of the rows of Dec 9, 2026 at the end of pipeline/lord-numbers.where.tsv (rays, turnedInPhase,
  // diagonalInPhase, slabs, sides, windupKeys, stepFromKey, stepToKey) and of pipeline/landrule-numbers.where.tsv
  // (fileMost, fileGap_L, parallelLancers, lessonCap): the cards give these numbers no names, so each key is the name
  // the code that reads it gives it. To undo: rename the row.
  const cueNumbersWhere = 'pipeline/cue-numbers.where.tsv';
  const cueNumbers = (() => {
    const cuesFile = `${soundDir}/cues.tsv`, columns = cues.columns.filter((c) => !cues.numericColumns.includes(c));
    // The entry key of a sound whose own row names none (row O3296): the plan writes it in the table of the shared
    // entry sound, whose lines stand one a card in the map (coverage.tsv): "<card> with <sound> at entry key <n>".
    // Those lines are one more field of every cue, CUE_ENTRY_MAP, beside the columns of its row: a row of the
    // where file reads it as it reads a column, by a pattern that names the cue's sound. A sound the map names on
    // two lines (a family's) must stand on one key in both, or the build stops by name.
    const mapFile = `${soundDir}/coverage.tsv`, entryMap = cueEntryMap(readSource(mapFile));
    for (const field of [CUE_ENTRY_MAP, CUE_ENTRY_MAP_BY_BODY]) if (columns.includes(field)) throw new BuildError(`${cuesFile}: the column ${field} of the list has the name of the field the build gives the map's lines`);
    const mapWords = entryMap.map((l) => l.words).join('\n');
    const asCards = { cards: cues.order.map((id) => ({ heading: id, file: cuesFile, fields: Object.fromEntries([...columns.map((c) => [c, { raw: String(cues.rows[id][c] ?? ''), measures: [] }]), [CUE_ENTRY_MAP, { raw: mapWords, measures: [] }], [CUE_ENTRY_MAP_BY_BODY, { raw: mapWords, measures: [] }]]) })) };
    const asProv = { cards: cues.order.map((id) => ({ line: cues.provenance[id].line, fields: Object.fromEntries([...columns, CUE_ENTRY_MAP, CUE_ENTRY_MAP_BY_BODY].map((c) => [c, cues.provenance[id].line])) })) };
    let r;
    try {
      r = readEliteNumbers(asCards, asProv, {}, cuesFile, () => null, { path: cueNumbersWhere, text: fs.readFileSync(path.join(root, cueNumbersWhere), 'utf8') });
    } catch (e) { if (e instanceof EliteNumberError) throw new BuildError(`${e.message} (a card of this file is a cue of ${cuesFile}, a field one of its columns)`); throw e; }
    if (r.order.length === 0) throw new BuildError(`${cueNumbersWhere}: the file names no cue`);
    if (r.counts.numbers !== (r.counts.byPattern ?? 0)) throw new BuildError(`${cueNumbersWhere}: every read of a cue is by a pattern of the plan's words (column/pattern/)`);
    holdCueMapReads(r, entryMap, mapFile, cueNumbersWhere);
    // Row O3496: a family's sound the map gives another key on another body's line holds its numbers by the body's id, and no one number.
    const byBody = cueMapReadsByBody(r, entryMap, mapFile, cueNumbersWhere, bestiaryBodyOf(catalogue.values.groups));
    views.values.cueNumbers = { order: [...r.order], names: [...r.names].sort(cmp), cues: Object.fromEntries(r.order.map((id) => [id, { cue: id, file: cuesFile, name: String(cues.rows[id].name), numbers: r.cards[id].numbers, ...(byBody[id] ? { byBody: byBody[id] } : {}) }])) };
    views.counts.views++;
    views.provenance.cueNumbers = { file: cuesFile, line: r.provenance[r.order[0]].line, where: cueNumbersWhere, how: `the cues of the where file: each key by its read, the plan's words of one column of the cue's row as a pattern with one group (figures, a count in a word, a place in an order in a word); the field ${CUE_ENTRY_MAP} is no column of the row: it is the lines of ${mapFile} that give a sound an entry key; the field ${CUE_ENTRY_MAP_BY_BODY} is the same lines read by body: where the plan gives a sound another key on another body's line the cue holds no one number under the key, and byBody holds each body's under the body's id`, counts: { cues: r.order.length, numbers: r.counts.numbers }, cues: r.provenance };
    views.names = Object.keys(views.values).sort(cmp);
    return r;
  })();

  // The numbers of the kit cards a ruling holds (pipeline/LAWFUL.cards.tsv): no setting, and no line of the
  // overrides reaches them, so the plan's own value is held and a change of the plan that breaks a rule stops here.
  const lawfulCardsName = 'pipeline/LAWFUL.cards.tsv';
  const lawfulCardRows = checkLawfulCards(kitCards.values, views.values.kitNumbers, readLawfulCards(fs.readFileSync(path.join(root, lawfulCardsName), 'utf8'), lawfulCardsName), lawfulCardsName);

  // What fires each sound cue: the plan's cue rows and its own map of which thing uses which sound, read by the
  // sound owner's rules, with the names of the events from pipeline/sound-triggers.where.tsv.
  const soundWhere = 'pipeline/sound-triggers.where.tsv', coveragePath = `${soundDir}/coverage.tsv`;
  const soundTriggers = readSoundTriggers({ cues: cues.rows, cueOrder: cues.order, cueProv: cues.provenance, musicOrder: music.order, catalogue: catalogue.values.groups, weapons: catalogue.weapons.values.weapons, fusions: catalogue.weapons.values.fusions, kitCards: kitCards.values, lands: levels.values.lands, firstRun: firstRun.values, mutations: ownTables.values.tables.mutations, lordFights: views.values.lordFights, lordRules: views.values.lordRules, eliteAttacks: views.values.eliteAttacks, attackCards: attackCards.value, bossSignatures: views.values.bossSignatures, unlocks: views.values.unlocks },
    { path: coveragePath, text: readSource(coveragePath) }, { path: soundWhere, text: fs.readFileSync(path.join(root, soundWhere), 'utf8') });
  // What ends each loop: the sound owner's rules over the starts, with pipeline/sound-ends.where.tsv.
  const soundEndsWhere = 'pipeline/sound-ends.where.tsv', soundPlan = `${planDir}/SOUND.md`;
  const soundEnds = readSoundEnds({ rows: cues.rows, order: cues.order, prov: cues.provenance, musicOrder: music.order }, soundTriggers.value,
    { path: soundPlan, text: readSource(soundPlan) }, { path: soundEndsWhere, text: fs.readFileSync(path.join(root, soundEndsWhere), 'utf8') }, kitCards.values);
  // A trigger no line names waits on no one: it leaves (the lead's ruling of Dec 4, 2026, 11:03 PM MT, O1324).
  for (const name of triggersThatWait(soundTriggers.value, soundEnds.value)) throw new SoundEndError(`${soundWhere}:${soundTriggers.provenance.triggers[name].line}: the trigger "${name}" is named by no line that starts a cue and by no end of a loop: a row that waits on no one leaves the list`);
  // The sound of an elite form's move: the rate of the plan's line (game-plan/SOUND.md, section 5.3) and, beside
  // the lines of the sound triggers, the lines of each elite card made of its regular's (views.eliteMoveSounds).
  const eliteMoveSounds = (() => {
    const eliteSoundsWhere = 'pipeline/elite-move-sounds.where.tsv', cardsFile = `${planDir}/ENEMIES-behaviours.md`;
    try {
      const r = readEliteMoveSounds({ path: eliteSoundsWhere, text: fs.readFileSync(path.join(root, eliteSoundsWhere), 'utf8') }, { path: soundPlan, text: readSource(soundPlan) },
        { path: cardsFile, text: readSource(cardsFile) }, behaviourNumbers.behaviourField.lines, soundTriggers.value, soundEnds.value.loops, Object.fromEntries(cues.order.map((id) => [id, cues.rows[id].name])));
      views.values.eliteMoveSounds = r.value;
      views.provenance.eliteMoveSounds = r.provenance;
      views.counts.views++;
      views.names = Object.keys(views.values).sort(cmp);
      return r;
    } catch (e) { if (e instanceof EliteMoveSoundError) throw new BuildError(e.message); throw e; }
  })();

  // The plan commit: every plan file read must be the file of that commit.
  let planCommitFull = null;
  if (opt.git !== false) {
    const { full, map } = blobsAtCommit(root, config.plan.commit);
    planCommitFull = full;
    const moved = [];
    for (const p of Object.keys(sources)) {
      const same = map.get(p) === sources[p].gitBlob;
      sources[p].atPlanCommit = same;
      if (!same && (p.startsWith(`${planDir}/`) || ofPlanCommitOnly.has(p))) moved.push(p);
    }
    if (moved.length) throw new BuildError(`these plan files are not the files of plan.commit ${config.plan.commit}: ${moved.join(', ')}`);
  }
  for (const p of Object.keys(sources)) delete sources[p].gitBlob;

  // The made files.
  const files = {};
  // No made file outside provenance/ holds an outside address: a link of the plan keeps its words there,
  // and the whole text with its address is kept in provenance/outside-addresses.json (the page never imports it).
  const addresses = {};
  const put = (name, value) => {
    if (name.startsWith('provenance/')) { files[name] = stableJson(value); return; }
    const found = [];
    files[name] = stableJson(withoutAddresses(value, found));
    if (found.length) addresses[name] = found;
    if (ADDRESS.test(files[name])) throw new BuildError(`${config.paths.data}${name} would hold an outside address that is not a Markdown link; the reader does not know how to drop it`);
  };
  put('settings.json', settings);
  put('provenance/settings.json', settingsProv);
  // What only the purchase code may hold (game-plan/PACKS.md, "What a build with the setting off must not
  // contain": "the purchase plugin, the pack list and the sample list"; its test searches every file of the
  // build for the plugins' names and the sample packs' names). The tables of that plan file and the placeholder
  // the text file fills "from the pack list" therefore stand in no file that index.ts or one of its modules
  // imports: the tables stay in their own file, the placeholder goes to a file of its own, and the one module
  // packs.ts, which index.ts does not name, gives both to src/packs/ alone.
  const packsSlug = PACKS_PLAN_FILE.replace(/\.md$/, '');
  if (!Object.hasOwn(planTables.values, packsSlug)) throw new BuildError(`${planDir}/${PACKS_PLAN_FILE} gives no table, so what only the packs read cannot be kept out of the game's files`);
  const packPlaceholders = {}, gamePlaceholders = {};
  for (const [n, v] of Object.entries(words.placeholders)) {
    (String(words.provenance[`{${n}}`]?.filledFrom ?? '').includes(PACK_LIST_WORDS) ? packPlaceholders : gamePlaceholders)[n] = v;
  }
  if (!Object.keys(packPlaceholders).length) throw new BuildError(`no placeholder of the text file is filled from "${PACK_LIST_WORDS}" any more; the row that held the sample pack's name no longer reads so`);
  put('text.json', { strings: allStrings, rankCards: words.rankCards, placeholders: gamePlaceholders });
  put('packs-text.json', { placeholders: packPlaceholders });
  put('provenance/text.json', allStringsProv);
  put('sound.json', { cues: cues.rows, cueOrder: cues.order, music: music.rows, musicOrder: music.order });
  put('provenance/sound.json', { cues: cues.provenance, music: music.provenance, columns: { cues: cues.columns, music: music.columns }, numericColumns: { cues: cues.numericColumns, music: music.numericColumns } });
  for (const [slug, t] of Object.entries(planTables.values)) put(`plan-tables/${slug}.json`, t);
  put('provenance/plan-tables.json', planTables.provenance);
  put('first-run.json', firstRun.values);
  put('provenance/first-run.json', firstRun.provenance);
  put('catalogue.json', catalogue.values);
  put('provenance/catalogue.json', catalogue.provenance);
  put('weapons.json', catalogue.weapons.values);
  put('provenance/weapons.json', catalogue.weapons.provenance);
  put('enemy-cards.json', enemyCards.values);
  put('provenance/enemy-cards.json', enemyCards.provenance);
  put('relics.json', relics.values);
  put('provenance/relics.json', relics.provenance);
  put('kit-cards.json', kitCards.values);
  put('provenance/kit-cards.json', kitCards.provenance);
  put('enemy-card-measures.json', cardMeasures.values);
  put('provenance/enemy-card-measures.json', cardMeasures.provenance);
  put('tables.json', ownTables.values);
  put('provenance/tables.json', ownTables.provenance);
  put('attack-cards.json', attackCards.value);
  put('provenance/attack-cards.json', attackCards.provenance);
  put('sound-triggers.json', soundTriggers.value);
  put('provenance/sound-triggers.json', soundTriggers.provenance);
  put('sound-ends.json', soundEnds.value);
  put('provenance/sound-ends.json', soundEnds.provenance);
  put('views.json', views.values);
  put('provenance/views.json', views.provenance);
  put('levels.json', levels.values);
  put('provenance/levels.json', levels.provenance);
  put('boss-cards.json', levels.cards.values);
  put('provenance/boss-cards.json', levels.cards.provenance);
  put('rosters.json', firstRun.rosters.values);
  put('provenance/rosters.json', firstRun.rosters.provenance);
  for (const [name, v] of Object.entries(ui)) put(`ui/${name}.json`, v);
  put('provenance/ui.json', uiProv);
  put('provenance/outside-addresses.json', addresses);
  put('provenance/not-parsed.json', notParsed);
  put('provenance/setting-tables.json', tablesRead);
  put('provenance/differ-inside-the-plan.json', { settings: disagreements, words: otherWords.differ });

  const bySource = {};
  for (const [name, p] of Object.entries(settingsProv)) bySource[p.file] = (bySource[p.file] ?? 0) + 1;
  const counts = {
    planFilesRead: Object.keys(sources).length,
    settings: Object.keys(settings).length,
    settingsFromTables: Object.values(settingsProv).filter((p) => p.source === 'table').length,
    settingsFromSentences: Object.values(settingsProv).filter((p) => p.source === 'sentence').length,
    settingsFromProse: proseSettings.count,
    settingsFromAddenda: addendaSettings.count,
    addendaRead: addendaSettings.files,
    addendaSetAnew: addendaSettings.setAnew,
    ownTables: ownTables.counts,
    attackCards: attackCards.counts,
    soundTriggers: soundTriggers.counts,
    soundEnds: soundEnds.counts,
    settingsByFile: bySource,
    settingsParsed: Object.values(settings).filter((s) => s.parsed).length,
    settingsNotParsed: Object.values(settings).filter((s) => !s.parsed).length,
    settingRowsWithNoSetting: skipped.length,
    notParsed: notParsed.length,
    differInsideThePlan: disagreements.length + otherWords.differ.length,
    overrideRows: overrides.length,
    planSettingsBeforeOverrides: planSettingCount,
    strings: Object.keys(allStrings).length,
    stringsInTextFile: Object.keys(words.strings).length,
    stringsInOtherFiles: Object.keys(otherWords.strings).length,
    stringsLaidAsPicks: wordPicks.order.length,
    stringsFromAddenda: addendaWords.order.length,
    addendaWordsRead: addendaWords.files,
    addendaWordsSetAnew: addendaWords.setAnew,
    rankCards: Object.keys(words.rankCards).length,
    placeholders: Object.keys(words.placeholders).length,
    wordOverrideRows: wordOverrides.length,
    soundCues: cues.order.length,
    music: music.order.length,
    planTables: planTables.count,
    planTableRows: planTables.rows,
    planTableRowsFromAddenda: addendaRows.laid.length,
    addendaRowsRead: addendaRows.files,
    firstRun: firstRun.counts,
    levels: levels.counts,
    catalogue: catalogue.counts,
    enemyCards: enemyCards.counts,
    uiFiles: Object.keys(ui).length,
    views: views.counts,
    kitCards: kitCards.counts,
    relics: relics.counts,
    enemyCardMeasures: cardMeasures.counts,
    textsWithAnOutsideAddressDropped: Object.values(addresses).reduce((n, l) => n + l.length, 0),
  };

  const hashOf = (names) => sha256(names.sort(cmp).map((n) => `${n}\n${sha256(files[n])}\n`).join(''));
  const valueFiles = Object.keys(files).filter((n) => !n.startsWith('provenance/'));
  const provFiles = Object.keys(files).filter((n) => n.startsWith('provenance/'));
  const dataSetHash = hashOf(valueFiles);
  const manifest = {
    project: config.name,
    madeBy: 'pipeline/data.mjs (never edit a file of this folder by hand)',
    planCommit: config.plan.commit,
    planCommitFull,
    planFilesAreOfPlanCommit: opt.git === false ? 'not checked' : true,
    sources,
    notRead,
    counts,
    files: Object.fromEntries(Object.keys(files).sort(cmp).map((n) => [n, sha256(files[n])])),
    dataSetHash,
    dataSetHashCovers: 'every made file of this folder but provenance/, MANIFEST.json, index.ts and the typed modules (*.ts): sha256 of the lines "<name>\\n<sha256 of the file>\\n" in name order',
    provenanceHash: hashOf(provFiles),
  };
  const typed = makeIndexTs({ soundTriggers: soundTriggers.value, attackCards: attackCards.value, ownTables: ownTables.values, views: views.values, kitCardCodes: kitCards.values.order, relicIds: relics.values.order, planTableSlugs: Object.keys(planTables.values).filter((n) => n !== packsSlug), packs: { slug: packsSlug }, settings, strings: allStrings, rankCards: words.rankCards, cues: cues.order, music: music.order, nameInSentence: readNameInSentence(words.provenance) });
  for (const [n, t] of Object.entries(typed)) { if (Object.hasOwn(files, n)) throw new Error(`data: two made files are named ${n}`); files[n] = t; }
  manifest.indexTsSha256 = sha256(files['index.ts']);
  manifest.onlyThePacksRead = { module: 'packs.ts', files: [`plan-tables/${packsSlug}.json`, 'packs-text.json'], why: `${planDir}/${PACKS_PLAN_FILE}: a build with packs off holds no pack list, no sample list and no plugin name; index.ts and its modules import none of these` };
  manifest.typedModulesSha256 = Object.fromEntries(Object.keys(typed).filter((n) => n !== 'index.ts').sort(cmp).map((n) => [n, sha256(typed[n])]));
  files['MANIFEST.json'] = stableJson(manifest);
  // For a setting kept as the plan's text: the view that reads it, found by the plan line the two share.
  const viewOfSetting = {};
  for (const n of notParsed) {
    if (n.what !== 'setting') continue;
    const at = (p) => p && typeof p === 'object' && p.file === n.file && (p.line === n.line || (Array.isArray(p.rows) ? p.rows.includes(n.line) : p.rows && typeof p.rows === 'object' && (Object.values(p.rows).includes(n.line) || Object.hasOwn(p.rows, n.name))));
    const names = Object.keys(views.provenance).filter((v) => { const p = views.provenance[v]; return at(p) || (p && typeof p === 'object' && Object.values(p).some(at)); }).sort(cmp);
    if (names.length) viewOfSetting[n.name] = names.join(', ');
  }
  // The list quality bar M9 is held against: a file of pipeline/, not of the data (no page reads it).
  const groundMarks = makeGroundMarks(attackCards.value, attackCards.provenance, ['kit']);
  counts.groundMarks = groundMarks.counts;
  counts.eliteNumbers = eliteNumbers.counts;
  counts.behaviourNumbers = behaviourNumbers.counts;
  counts.lordNumbers = lordNumbers.counts;
  counts.cueNumbers = { cues: cueNumbers.order.length, numbers: cueNumbers.counts.numbers };
  counts.kitNumbers = kitNumbers.counts;
  counts.lordFights = lordFights.counts;
  counts.eliteBodies = eliteBodies.counts;
  counts.eliteTrims = eliteTrims.counts;
  counts.eliteTrimNumbers = eliteTrimNumbers.counts;
  counts.bestiaryWords = bestiaryWords.counts;
  counts.bestiaryClasses = bestiaryClasses.counts;
  counts.runnerLands = runnerLands.counts;
  counts.runnerStrongerSpill = runnerStrongerSpill.counts;
  counts.rosterRaises = rosterRaises.counts;
  counts.eliteMoveSounds = eliteMoveSounds.counts;
  counts.unlocks = unlocks.counts;
  counts.picks = picks.counts;
  counts.bossSignatures = bossSignatures.counts;
  counts.cardOverrides = cardOverrides.counts;
  counts.roleCaps = roleCaps.counts;
  counts.touchStickPlace = touchStickPlace.counts;
  counts.hitFlashMost = hitFlashMost.counts;
  counts.regularMovePoseRate = regularMovePoseRate.counts;
  counts.landRuleNames = landRuleNames.counts;
  counts.stylesAdded = stylesAdded.count;
  const wordOverrideRows = wordOverrides.map((key) => ({ key, ...words.provenance[key].overridden, plan_file: words.provenance[key].file, plan_line: words.provenance[key].line }));
  return { files, manifest, counts, notParsed, overrides, wordOverrideRows, disagreements, settings, settingsProv, viewOfSetting, lawful: { path: lawfulName, rows: lawfulRows }, lawfulCards: { path: lawfulCardsName, rows: lawfulCardRows }, groundMarks: { path: 'pipeline/GROUND-MARKS.tsv', text: groundMarks.text, rows: groundMarks.rows } };
}
