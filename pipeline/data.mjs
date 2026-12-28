#!/usr/bin/env node
// Dusk Knight: plan to data ("npm run data"). Plain Node 20, no dependency.
//   node pipeline/data.mjs            make src/data/ from the plan and pipeline/OVERRIDES.tsv, then test it
//   node pipeline/data.mjs --check    make it in a temporary folder and fail if the committed src/data/ differs
// Options: --root <repo root>  --out <folder>  --overrides <file>  --no-git (do not check plan.commit)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildData } from './lib/build.mjs';
import { sourcePath } from './lib/source-path.mjs';
import { verifyData } from './lib/verify.mjs';
import { setAnewLines } from './lib/addenda.mjs';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const root = path.resolve(opt('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const config = JSON.parse(fs.readFileSync(path.join(root, 'config/showcase.json'), 'utf8'));
const dataDir = path.resolve(opt('--out') ?? path.join(root, config.paths.data));
const overridesFile = path.resolve(opt('--overrides') ?? path.join(root, config.plan.overrides));
const check = args.includes('--check');

function listFiles(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) listFiles(p, base, out);
    else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out.sort();
}

function writeAll(dir, files) {
  fs.rmSync(dir, { recursive: true, force: true });
  for (const [name, text] of Object.entries(files)) {
    const p = path.join(dir, name);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
}

let built, groundMarksDiffer = false;
try {
  built = buildData(root, { overridesFile, git: !args.includes('--no-git') });
} catch (e) {
  console.error(`${config.name} data: FAILED: ${e.message}`);
  process.exit(1);
}

const target = check ? fs.mkdtempSync(path.join(os.tmpdir(), `${config.slug}-data-`)) : dataDir;
writeAll(target, built.files);
const v = verifyData(target, root, overridesFile);
const c = built.counts;
const rel = (p) => path.relative(root, p).split(path.sep).join('/') || '.';

console.log(`${config.name} data: the plan at commit ${built.manifest.planCommit}${built.manifest.planCommitFull ? ` (${built.manifest.planCommitFull})` : ' (plan.commit not checked)'}`);
console.log(`plan files read: ${c.planFilesRead}`);
console.log(`settings read: ${v.read} (${c.settingsFromTables} from setting tables, ${c.settingsFromSentences} from sentences, ${c.settingsFromProse} from the plan's words by a row of pipeline/settings.prose.tsv, ${c.settingsFromAddenda} from the kit's addenda by a row of pipeline/addenda.where.tsv: ${c.addendaRead.join(', ')})`);
console.log(`settings that differ from the plan plus the overrides: ${v.differ.length === 0 ? '0 (none)' : v.differ.length}`);
{
  // a setting of an addendum that a newer addendum set anew: both lines, as they are written (pipeline/lib/addenda.mjs)
  const read = (p) => {
    const file = path.join(root, sourcePath(p));
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  };
  let said;
  try { said = setAnewLines(c.addendaSetAnew, read); } catch (e) { console.error(`${config.name} data: FAILED: ${e.message}`); process.exit(1); }
  console.log(`settings of an addendum that a newer addendum set anew: ${said.length}`);
  for (const l of said) console.log(`  ${l}`);
}
console.log(`rows of ${rel(overridesFile)}: ${v.overrideRows}`);
for (const o of built.overrides) console.log(`  ${o.setting}: ${o.plan_file}:${o.plan_line} ${o.plan_value} -> ${o.new_value} (${o.reason}; ${o.date}; ${o.who_asked})`);
console.log(`rows of pipeline/WORDS-OVERRIDES.tsv (the words of the plan a ruling changed): ${built.wordOverrideRows.length}`);
for (const o of built.wordOverrideRows) console.log(`  ${o.key}: ${o.plan_file}:${o.plan_line} ${JSON.stringify(o.plan_words)} -> ${JSON.stringify(o.new_words)}, judged at ${JSON.stringify(o.fit.longest)}: ${o.fit.lines} of ${o.fit.roomLines} lines (${o.reason}; ${o.date}; ${o.who_asked})`);
console.log(`lines of ${built.lawful.path} held (the values a setting may not take, by a ruling): ${built.lawful.rows}`);
console.log(`lines of ${built.lawfulCards.path} held (the values a number of a kit card may not take, by a ruling): ${built.lawfulCards.rows}`);
console.log(`settings parsed: ${c.settingsParsed}; kept as the plan's text, not parsed: ${c.settingsNotParsed}`);
for (const n of built.notParsed.filter((x) => x.what === 'setting')) console.log(`  not parsed: ${n.name} (${n.file}:${n.line})${built.viewOfSetting[n.name] ? `; read as the view ${built.viewOfSetting[n.name]}` : ''}`);
console.log(`not parsed, all kinds: ${c.notParsed} (each by name with its file and line in ${rel(path.join(dataDir, 'provenance/not-parsed.json'))})`);
console.log(`settings that differ between two places of the plan: ${c.differInsideThePlan}`);
console.log(`strings: ${c.strings} (${c.stringsInTextFile} in the text file, ${c.stringsInOtherFiles} in other plan files, ${c.stringsLaidAsPicks} laid as marked picks by pipeline/words.picks.tsv); rank cards: ${c.rankCards}; placeholders: ${c.placeholders}`);
console.log(`sound events: ${c.soundCues}; music: ${c.music}`);
console.log(`plan tables carried: ${c.planTables} (${c.planTableRows} rows); interface lists: ${c.uiFiles}`);
console.log(`first run: ${c.firstRun.needs} needs under ${c.firstRun.sections} plan headings, ${c.firstRun.tables} tables, ${c.firstRun.settingsNamed} setting names; the level: ${c.firstRun.levelBodies} bodies, ${c.firstRun.levelFights} fights`);
console.log(`rosters: ${c.firstRun.rosterLands} lands, ${c.firstRun.rosterBodies} bodies; levels: ${c.levels.lands} lands, ${c.levels.levels} levels, ${c.levels.fights} fights (${c.levels.fightsWithACard} with a card, ${c.levels.lordFights} of a lord); boss cards: ${c.levels.cards}; lords: ${c.levels.lords}`);
console.log(`catalogue: ${c.catalogue.groups} tables by ID, ${c.catalogue.items} items; weapons: ${c.catalogue.weapons} (${c.catalogue.weaponsWithASection} with their section of the weapons file); fusions: ${c.catalogue.fusions} (${c.catalogue.fusionsWithASection})`);
console.log(`tables of their own: ${c.ownTables.tables} (${c.ownTables.rows} rows, ${c.ownTables.joinedRows} rows of a second table joined, ${c.ownTables.stages} stages, ${c.ownTables.textKeys} text keys held): ${Object.entries(c.ownTables.byTable).map(([n, k]) => `${n} ${k}`).join(', ')}; rows held against their plan lines: ${v.tableRows}`);
console.log(`attack cards: ${c.attackCards.cards} (behaviours ${c.attackCards.behaviours}, elites ${c.attackCards.elites}, lords ${c.attackCards.lords}, kit ${c.attackCards.kit}): ${c.attackCards.withMark} name a danger mark on the ground, ${c.attackCards.withoutMark} name none; boss and giant cards: ${c.attackCards.bossCards} with ${c.attackCards.bossAttacks} attacks`);
console.log(`sound triggers: ${c.soundTriggers.cues} cues (${c.soundTriggers.music} of them the music lines) with ${c.soundTriggers.lines} lines of trigger and key; ${c.soundTriggers.loose} cues keyed by their own words; the plan's map: ${c.soundTriggers.mapRows} rows, ${c.soundTriggers.mapMemberRows} member rows, ${c.soundTriggers.mapRowsWithoutCue} with no cue, ${c.soundTriggers.unresolved} members that name no id`);
console.log(`sound ends: ${c.soundEnds.loops} loops with ${c.soundEnds.lines} lines of trigger and key that end them; ${c.soundEnds.byHand} rows of pipeline/sound-ends.where.tsv answer a start`);
{
  const g = c.groundMarks, at = path.join(root, built.groundMarks.path);
  console.log(`ground marks (${built.groundMarks.path}): ${built.groundMarks.rows} cards, one line a card: ${g.all.withMark} with a ground mark, ${g.all.withoutMark} without ` +
    `(enemy cards ${g.enemy.cards}: ${g.enemy.withMark} with, ${g.enemy.withoutMark} without; boss and giant cards ${g.boss.cards}: ${g.boss.withMark} with, ${g.boss.withoutMark} without, their ${g.boss.attacks} attacks: ${g.boss.attacksWithMark} with, ${g.boss.attacksWithoutMark} without; ` +
    `kit cards ${g.kit.cards}: ${g.kit.withMark} with, ${g.kit.withoutMark} without)`);
  if (!check) fs.writeFileSync(at, built.groundMarks.text);
  else if (!opt('--out') && (!fs.existsSync(at) || fs.readFileSync(at, 'utf8') !== built.groundMarks.text)) groundMarksDiffer = true;
}
console.log(`elite numbers: ${c.eliteNumbers.numbers} on ${c.eliteNumbers.cards} cards in the view of the named elites' attacks, views.eliteAttacks (${c.eliteNumbers.byName} by a named measure, ${c.eliteNumbers.byPlace} by place, ${c.eliteNumbers.byWords} by the plan's words)`);
console.log(`behaviour numbers: ${c.behaviourNumbers.numbers} on ${c.behaviourNumbers.cards} cards in the view of the behaviours' attacks, views.behaviourAttacks (${c.behaviourNumbers.byName} by a named measure, ${c.behaviourNumbers.byPlace} by place, ${c.behaviourNumbers.byWords + (c.behaviourNumbers.byPattern ?? 0)} by the plan's words, ${c.behaviourNumbers.byCard ?? 0} as another card's)`);
console.log(`lord numbers: ${c.lordNumbers.numbers} on ${c.lordNumbers.cards} cards of the lords' file in the view of their own, views.lordNumbers (${c.lordNumbers.byName} by a named measure, ${c.lordNumbers.byPlace} by place, ${c.lordNumbers.byWords + (c.lordNumbers.byPattern ?? 0)} by the plan's words)`);
console.log(`cue numbers: ${c.cueNumbers.numbers} on ${c.cueNumbers.cues} cues of the plan's sound list in the view of their own, views.cueNumbers (each by the plan's words of its row, or of the map's lines that give a sound its entry key)`);
console.log(`kit numbers: ${c.kitNumbers.numbers} on ${c.kitNumbers.cards} kit cards in the view of their own, views.kitNumbers (${c.kitNumbers.byPlace} by place, ${c.kitNumbers.byWords + (c.kitNumbers.byPattern ?? 0)} by the plan's words)`);
console.log(`data set sha256: ${built.manifest.dataSetHash}`);
for (const d of v.differ) console.error(`DIFFERS: ${d.name}: ${d.why}`);

let failed = v.differ.length > 0;
if (groundMarksDiffer) { failed = true; console.error(`--check: ${built.groundMarks.path} is not what the attack cards make; run "npm run data"`); }
if (check) {
  const made = listFiles(target), kept = listFiles(dataDir);
  const names = [...new Set([...made, ...kept])].sort();
  const changed = names.filter((n) => !made.includes(n) || !kept.includes(n) || !fs.readFileSync(path.join(target, n)).equals(fs.readFileSync(path.join(dataDir, n))));
  fs.rmSync(target, { recursive: true, force: true });
  if (changed.length) {
    failed = true;
    console.error(`--check: ${rel(dataDir)}/ is not what the plan and the overrides make. ${changed.length} file(s) differ:`);
    for (const n of changed) console.error(`  ${n}${!kept.includes(n) ? ' (not committed)' : !made.includes(n) ? ' (not made by the pipeline)' : ''}`);
  } else {
    console.log(`--check: ${rel(dataDir)}/ equals a fresh build, ${made.length} files`);
  }
}
if (failed) { console.error(`${config.name} data: FAILED`); process.exit(1); }
console.log(`${config.name} data: OK`);
