// THE OFFER RIDDEN ANEW, IN ONE CALL: every stretch of tests/world/light/the-offer.json drawn without the light,
// with the light as the look stands, with the light offered (where a light is offered: the file may name no
// light pass at all, the game as on main) and with each light TRIED that is still ridden, measured by THE ONE METHOD (the
// effects painter's tool; the lead's fb48), its places of flashes laid beside (flash-places.py), and the reading
// said: (a) and (b) of the lead's fb53 (Dec 11, 2026, 7:27 AM MT), stretch by stretch and light by light.
//
// WHY: the lead's fb54 (Dec 11, 2026, 7:54 AM MT), term 1: "when his cure is named you ride (a) and (b) anew and
// say whether the place is gone"; and a stored ride is stored anew when the rules move (the effects painter's mail
// of 8:06 AM MT), so the stretches are ridden anew after every join with main. One call, so that the same things
// are done each time and none is forgotten.
//
//   node tests/world/light/dev/ride-the-offer.mjs --tool <flash_guide.py> --rev <the tool's rev, 40 hex>
//        [--only LA1.5]        that level's stretches alone
//        [--from 37876]        of those, the stretch that begins at that step alone
//        [--bar-only]          the places at the bar's block alone (the watched blocks take minutes: a trial)
//        [--kept <folder>]     no ride: the runs the tool reduced already, in <the tool's tree>/<folder>
//                              (one stretch alone, with --only where the file names more); every light of the
//                              file whose run stands in that folder is measured, one no longer ridden too
//        [--standing]          nothing is ridden: what the proof folder's records say of each tried light is
//                              read and said (with --write: written into the offer's file)
//        [--write]             the mechanical lines of the offer's file are written (see below)
//        [--offer <file>]      another offer's file in the place of this seat's (a trial file under out/: a stretch
//                              tried before it is named)
//        [--to <dir>]          with --write: the offer's file and the two records are written into <dir> (under
//                              out/) and not into this seat's folder: a trial of the writing, nothing of the tree moved
//        [--main]              the stretches the owner of the method named for main (the file's `toRideOnMain`)
//                              in the place of the file's own: after the merge of main. It stops where a ride in
//                              this tree is not the ride named there by its git blob (main is not under this head,
//                              or the ride was stored anew since: the stretch is asked of its owner anew). With
//                              --write they BECOME the file's stretches, and the places named of the older ones go
//        [--dry]               nothing is ridden, measured or written: the rides and the steps are read, and said
//        [--stands]            a way whose run stands in the stretch's folder is not drawn anew: after a ride that
//                              broke off between two ways (the tool writes over no run; the folder bears the
//                              ride's blob, and that the tool and the lights' lines did not move since is yours to say)
//        [--fallback]          THE PLAN'S NAMED FALLBACK AS THE LIGHT'S CODE LAYS IT (kit/03-METHOD.md l.154; the
//                              film's way `fallback`: no light map, the land's grade and the coded shadows) in
//                              the place of the lights: on each stretch of the file it is drawn beside the game
//                              without the light and the two are measured in a record of their own. With --kept a
//                              run that stands in that folder is not drawn anew. With --write the two records go
//                              into the proof folder and the file's `plansFallback` is written (its records, its
//                              standing, `holdsB`, `laysABlink`: tests/world/light/flash-fallback.test.ts counts
//                              the same anew). It is no game without the light: it lays shadows main has not.
//        [--hashes]            nothing is ridden: the look laid and the light's code as they stand today are said
//                              beside those the offer's file names (the fifth thing the test holds)
//
// WHAT IT DOES, a stretch at a time, ONE WAY AT A TIME (flash-guide.sh: a PNG a step fills the disk):
//   1. reads the ride's bytes (sha256, git blob) and stops where the stretch's steps are not in the ride;
//   2. flash-guide.sh: the game without the light, the light as the look stands (rule28), the light offered and
//      each tried light that names its lines and is not marked `ridden: false`;
//   3. the tool's `measure` on them all, into ONE record; flash-places.py at the bar's block and the watched ones;
//   4. the two records laid into tests/world/light/proof/ under the stretch's name;
//   5. says the reading: the px of flashing blocks in one field in the worst second at the bar's block, its share
//      of the guide's safe area, by the moment, whether (a) and (b) hold, the places new and gone.
// --write puts into the offer's file what a machine can say: each stretch's rideSha256, rideGitBlob, record and
// places; riddenWith (the tool's rev, the look laid, the light's code); each tried light's lookLaid and its
// `standing` as the proof folder's records hold it (where it is not measured, where it fails (b), where its
// places are not counted, each place where it lays more transitions than the game has without it: the lead's
// fb54, term 2); watched.counts; and watched.newPlaces of that stretch, for the light offered and for each tried
// light marked `placesNamed`, as the record of places holds them. A place keeps its `theBlinks` and `cause` only where its
// transitions are those already named; a place that is new or whose blinks moved is written WITHOUT A CAUSE, and
// tests/world/light/flash-offer.test.ts stays red until its pictures are read one by one (the lead's fb55 (2)).
// `offered` is NEVER written here: that word is the seat's, after the lead's.
//
// It reads no clock. Nothing here is a number of the game: the bar is the lead's, read from the offer's file; the
// guide's terms are the tool's, read from its records. Free disk is read before each stretch: the lead's floor is
// 900 MB (stop and mail under it), and ONE WAY of a crowd took 1,011 MB of PNGs before the tool reduced them
// (MEASURED Dec 11, 2026, 8:39 AM MT, level 5's crowd on the computer), so a stretch is begun only where the room
// of one way stands over that floor. Whole builds and whole test lists have a floor of their own, higher.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..', '..', '..');
const PROOF = resolve(HERE, '..', 'proof');
const OWN_OFFER = resolve(HERE, '..', 'the-offer.json');
/** The lead's floor of free disk, and the room one way of PNGs asks over it (the ways are drawn one at a time). */
const FLOOR_MB = 900, RIDE_ROOM_MB = 1100;
/** The watched blocks beside the bar's (the lead's fb53: "blocks of 10, 20 and 30 are watched figures, not a bar"). */
const WATCHED_CSS = [20, 10];
const AS_THE_LOOK_STANDS = { way: 'eased', word: 'rule28' };
/** The plan's named fallback as the light's code lays it: the film's way (light-film.mjs) and its word in the records. */
const FALLBACK = { way: 'fallback', word: 'fallback' };
const WINDOW_SAID = { wide: 'the computer', ipad: 'the iPad', phoneUpright: 'the upright phone', phoneSideways: 'the sideways phone' };

const a = {};
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i];
  if (!k.startsWith('--')) throw new Error(`ride the offer: what is ${k}?`);
  const v = process.argv[i + 1];
  if (v === undefined || v.startsWith('--')) a[k.slice(2)] = true; else { a[k.slice(2)] = v; i++; }
}
if (typeof a.tool !== 'string' || !existsSync(a.tool)) throw new Error('ride the offer: --tool <flash_guide.py> is owed');
if (!/^[0-9a-f]{40}$/.test(String(a.rev))) throw new Error('ride the offer: --rev <the tool\'s rev, 40 hex> is owed');
const TOOL = resolve(a.tool);
const TREE = resolve(dirname(TOOL), '..', '..');

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const freeMb = () => Number(execFileSync('df', ['-Pm', ROOT], { encoding: 'utf8' }).trim().split('\n').pop().split(/\s+/)[3]);
const run = (cmd, args, env = {}) => {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(`ride the offer: ${cmd} ${args.join(' ')} ended with ${r.status}`);
};

const OFFER = typeof a.offer === 'string' ? resolve(ROOT, a.offer) : OWN_OFFER;
const offer = JSON.parse(readFileSync(OFFER, 'utf8'));
const block = offer.bar.blockCssPx, share = offer.bar.atMostOfTheGuidesBar;
const key = `${block} css px`;
const onMain = a.main === true;
if (onMain && a.kept !== undefined) throw new Error('ride the offer: --main rides; it takes no --kept');
if (onMain && a.write && (a.only !== undefined || a.from !== undefined)) throw new Error('ride the offer: --main --write is of all the stretches named for main: they take the place of the file\'s own together');
const held = onMain ? offer.toRideOnMain.stretches.map((s) => ({ level: s.level, ride: s.ride, steps: s.steps, window: s.window, gitBlobNamed: s.gitBlobOnThatMain })) : offer.stretches;
const stretches = held.filter((s) => (a.only === undefined || s.level === a.only) && (a.from === undefined || s.steps[0] === Number(a.from)));
if (stretches.length === 0) throw new Error(`ride the offer: no stretch of ${a.only} in the offer's file`);
if (a.kept !== undefined && stretches.length !== 1) throw new Error('ride the offer: --kept is of one stretch: name it with --only');

/** The look laid, as tests/world/light/flash-offer.test.ts reads it: the land's own with the offer's lines over it. */
const looksLaid = async (looks) => {
  const { createServer } = await import('vite');
  const server = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { landLook } = await server.ssrLoadModule('/src/core/look/index.ts');
    const own = landLook(offer.land);
    return looks.map((look) => {
      const laid = { ...own };
      if (look != null) {
        const lines = JSON.parse(readFileSync(join(ROOT, look), 'utf8'));
        for (const [k, v] of Object.entries(lines)) {
          const mine = own[k];
          laid[k] = v !== null && typeof v === 'object' && !Array.isArray(v) && mine !== null && typeof mine === 'object' ? { ...mine, ...v } : v;
        }
      }
      return sha256(JSON.stringify(laid));
    });
  } finally { await server.close(); }
};
const lookLaid = async () => (await looksLaid([offer.light.look]))[0];
/** THE LIGHTS: the one offered (where the file offers a light and not the game without one) and each one tried. */
const tried = offer.tried ?? [];
const nothingLaid = offer.light.word === offer.without;
const lit = [...(nothingLaid ? [] : [offer.light]), ...tried.filter((t) => t.word !== offer.light.word && t.word !== AS_THE_LOOK_STANDS.word && t.word !== offer.without)];
const stretchKey = (s) => `${s.level} ${s.window} from step ${s.steps[0]}`;

/**
 * WHAT THE RECORDS SAY OF EACH TRIED LIGHT, written into the offer's file: tests/world/light/flash-offer.test.ts
 * counts the same anew from the same records and holds the file to it. `dirs`: where the records lie, the first
 * that holds a name wins (a trial's folder before the proof folder).
 */
const writeStanding = (dirs) => {
  const read = (name) => { for (const d of dirs) { const f = join(d, name); if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8')); } return null; };
  offer.watched ??= {}; offer.watched.counts = {};
  for (const t of tried) t.standing = { notMeasuredOn: [], atTheBarsBlock: {}, failsBOn: [], placesNotCountedOn: [], blinksTheLightLays: [] };
  for (const s of offer.stretches) {
    const rec = read(s.record), pl = s.places === undefined ? null : read(s.places), at = stretchKey(s);
    const px = (w) => rec.words[w].atCoarserBlocks[key].withinOneField_px / (rec.words[w].deviceScale ** 2);
    offer.watched.counts[at] = pl === null ? 'no record of places' : {
      without: pl.atBlocks[key].without.places,
      with: Object.fromEntries(Object.entries(pl.atBlocks[key].with).map(([w, v]) => [w, { places: v.places, new: v.new, gone: v.gone }])),
    };
    for (const t of tried) {
      if (rec === null || rec.words[t.word] === undefined) { t.standing.notMeasuredOn.push(at); continue; }
      const bare = px(offer.without), withIt = px(t.word);
      t.standing.atTheBarsBlock[at] = { withoutCssPx2: bare, withTheLightCssPx2: withIt };
      if (withIt > bare || (!rec.words[offer.without].byTheMoment.over && rec.words[t.word].byTheMoment.over)) t.standing.failsBOn.push(at);
      const found = pl?.atBlocks[key]?.with[t.word];
      if (found === undefined || found.theNewPlaces === undefined) { if (withIt > 0) t.standing.placesNotCountedOn.push(at); continue; }
      for (const p of found.theNewPlaces) {
        const n = { without: p.transitionsAtPictures.without.length, with: p.transitionsAtPictures.with.length };
        if (n.with > n.without) t.standing.blinksTheLightLays.push({ stretch: at, row: p.row, col: p.col, transitionsWithout: n.without, transitionsWithTheLight: n.with });
      }
    }
  }
};
const lightCode = () => {
  const dir = join(ROOT, 'src', 'world', 'light');
  return sha256(readdirSync(dir).filter((f) => f.endsWith('.ts')).sort().map((f) => `${f}\n${readFileSync(join(dir, f), 'utf8')}`).join('\n'));
};

if (a.hashes) {
  const today = { lookLaid: await lookLaid(), lightCode: lightCode() };
  for (const k of Object.keys(today)) console.log(`${k}: ${today[k]}${today[k] === offer.riddenWith?.[k] ? ' (as the offer\'s file names it)' : ` (the offer's file names ${offer.riddenWith?.[k]}: ride the stretches anew)`}`);
  const theirs = await looksLaid(tried.map((t) => t.look));
  tried.forEach((t, i) => console.log(`tried ${t.word}: lookLaid ${theirs[i]}${theirs[i] === t.lookLaid ? ' (as the offer\'s file names it)' : ` (the offer's file names ${t.lookLaid}: ride it anew)`}`));
  process.exit(0);
}
if (a.standing) {
  writeStanding([PROOF]);
  for (const t of tried) console.log(`tried ${t.word}: ${JSON.stringify(t.standing)}`);
  console.log(`watched.counts: ${JSON.stringify(offer.watched.counts)}`);
  if (a.write) {
    if (OFFER !== OWN_OFFER) throw new Error('ride the offer: --standing --write is of this seat\'s own file');
    writeFileSync(OFFER, `${JSON.stringify(offer, null, 1)}\n`);
    console.log(`written: ${OFFER} (each tried light's standing and watched.counts, as the proof folder's records hold them)`);
  }
  process.exit(0);
}

const TO = typeof a.to === 'string' ? resolve(ROOT, a.to) : null;
if (TO !== null) mkdirSync(TO, { recursive: true });

if (a.fallback) {
  if (onMain) throw new Error('ride the offer: --fallback rides the file\'s own stretches: after a join with main, --main --write first');
  const fbk = offer.plansFallback ?? {};
  fbk.word = FALLBACK.word; fbk.records ??= [];
  const words = [offer.without, FALLBACK.word];
  const saidOfIt = [];
  for (const s of stretches) {
    const here = `${s.level} on ${WINDOW_SAID[s.window] ?? s.window}, steps ${s.steps[0]} to ${s.steps[1]}`;
    const bytes = readFileSync(join(ROOT, s.ride));
    const now = { sha256: sha256(bytes), gitBlob: execFileSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'hash-object', join(ROOT, s.ride)], { cwd: ROOT, encoding: 'utf8' }).trim() };
    if (now.sha256 !== s.rideSha256) throw new Error(`ride the offer: ${here}: ${s.ride} in this tree is not the ride the stretch was measured on: the stretch first, then its fallback`);
    const name = a.kept ?? `offer-${s.level.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${s.window}-${s.steps[0]}-${now.gitBlob.slice(0, 8)}`;
    const folder = join(TREE, `guide-${name}`);
    const stands = (word) => existsSync(join(folder, `guide-${word}-${s.window}.f32`));
    const owed = [['today', offer.without], [FALLBACK.way, FALLBACK.word]].filter(([, word]) => !stands(word));
    console.log(`\n== ${here}: the plan's fallback as laid, beside the game without the light; in ${folder}; to draw: ${owed.map(([, w]) => w).join(', ') || 'nothing (both runs stand)'}`);
    if (a.dry) continue;
    if (owed.length) {
      const free = freeMb();
      if (free < FLOOR_MB + RIDE_ROOM_MB) throw new Error(`ride the offer: ${free} MB free: under the floor and a stretch's room; nothing ridden`);
      if (s.steps[1] - s.steps[0] + 1 !== 180) throw new Error(`ride the offer: ${here}: flash-guide.sh rides 180 steps, the stretch names ${s.steps[1] - s.steps[0] + 1}`);
      run('sh', ['tests/world/light/dev/flash-guide.sh', s.window, s.ride, String(s.steps[0]), name], { GUIDE: TOOL, PAIRS: owed.map((p) => p.join(':')).join(' '), MEASURE: 'no' });
    }
    const made = join(folder, `record-${s.window}-of-the-fallback.json`), placesMade = join(folder, `places-${s.window}-of-the-fallback.json`);
    rmSync(made, { force: true }); rmSync(placesMade, { force: true }); // this script's own files of an earlier call
    run('python3', [TOOL, 'measure', '--folder', `guide-${name}`, '--window', s.window, '--words', words.join(','), '--record', `guide-${name}/record-${s.window}-of-the-fallback.json`]);
    run('python3', ['tests/world/light/dev/flash-places.py', '--tool', TOOL, '--rev', a.rev, '--folder', folder, '--window', s.window, '--without', offer.without,
      '--with', FALLBACK.word, '--blocks', (a['bar-only'] ? [block] : [block, ...WATCHED_CSS]).join(','), '--record', placesMade]);
    const record = JSON.parse(readFileSync(made, 'utf8')), places = JSON.parse(readFileSync(placesMade, 'utf8'));
    const inOneField = (word) => record.words[word].atCoarserBlocks[key].withinOneField_px / (record.words[word].deviceScale ** 2);
    const found = places.atBlocks[key].with[FALLBACK.word];
    saidOfIt.push({
      stretch: here,
      atTheBarsBlock: Object.fromEntries(words.map((w) => [w, { inOneFieldCssPx2: inOneField(w), ofTheGuidesBar: Number((inOneField(w) / record.terms.safeAreaCssPx2).toFixed(3)), overByTheMoment: record.words[w].byTheMoment.over }])),
      places: { [offer.without]: { places: places.atBlocks[key].without.places }, [FALLBACK.word]: { places: found.places, new: found.new, gone: found.gone } },
      b_byThePlaceNoMoreThanWithout: inOneField(FALLBACK.word) <= inOneField(offer.without),
      b_byTheMoment: record.words[offer.without].byTheMoment.over || !record.words[FALLBACK.word].byTheMoment.over,
      newPlaces: (found.theNewPlaces ?? []).map((p) => ({ row: p.row, col: p.col, without: p.transitionsAtPictures.without.length, with: p.transitionsAtPictures.with.length })),
    });
    if (!a.write) continue;
    const stepsSaid = `steps ${s.steps[0]} to ${s.steps[1]}`, on = WINDOW_SAID[s.window] ?? s.window;
    const kept = { stretch: stretchKey(s), rideSha256: now.sha256, record: `flash-guide of the plan's fallback, ${s.level} on ${on}, ${stepsSaid}.json`, places: `places of flashes of the plan's fallback, ${s.level} on ${on}, ${stepsSaid}.json` };
    copyFileSync(made, join(TO ?? PROOF, kept.record)); copyFileSync(placesMade, join(TO ?? PROOF, kept.places));
    fbk.records = [...fbk.records.filter((r) => r.stretch !== kept.stretch), kept];
  }
  if (a.write && !a.dry) {
    // what the records say of it, as tests/world/light/flash-fallback.test.ts counts it anew
    const dirs = TO === null ? [PROOF] : [TO, PROOF];
    const read = (n) => { if (n === undefined) return null; for (const d of dirs) { const f = join(d, n); if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8')); } return null; };
    const st = { notMeasuredOn: [], atTheBarsBlock: {}, failsBOn: [], placesNotCountedOn: [], blinksTheLightLays: [] };
    for (const s of offer.stretches) {
      const at = stretchKey(s), named = fbk.records.find((r) => r.stretch === at), rec = read(named?.record), pl = read(named?.places);
      if (rec === null || rec.words[fbk.word] === undefined || rec.words[offer.without] === undefined) { st.notMeasuredOn.push(at); continue; }
      const px = (w) => rec.words[w].atCoarserBlocks[key].withinOneField_px / (rec.words[w].deviceScale ** 2);
      const bare = px(offer.without), withIt = px(fbk.word);
      st.atTheBarsBlock[at] = { withoutCssPx2: bare, withTheLightCssPx2: withIt };
      if (withIt > bare || (!rec.words[offer.without].byTheMoment.over && rec.words[fbk.word].byTheMoment.over)) st.failsBOn.push(at);
      const found = pl?.atBlocks[key]?.with[fbk.word];
      if (found === undefined || found.theNewPlaces === undefined) { if (withIt > 0) st.placesNotCountedOn.push(at); continue; }
      for (const p of found.theNewPlaces) {
        const n = { without: p.transitionsAtPictures.without.length, with: p.transitionsAtPictures.with.length };
        if (n.with > n.without) st.blinksTheLightLays.push({ stretch: at, row: p.row, col: p.col, transitionsWithout: n.without, transitionsWithTheLight: n.with });
      }
    }
    fbk.standing = st;
    fbk.holdsB = st.notMeasuredOn.length === 0 && st.failsBOn.length === 0;
    fbk.laysABlink = st.blinksTheLightLays.length > 0;
    fbk.riddenWith = { tool: a.rev, lookLaid: await lookLaid(), lightCode: lightCode() };
    offer.plansFallback = { word: fbk.word, is: fbk.is ?? '', ...fbk };
    const out = TO === null ? OFFER : join(TO, 'the-offer.json');
    writeFileSync(out, `${JSON.stringify(offer, null, 1)}\n`);
    console.log(`\nwritten: ${out} (\`plansFallback\`: its records, its standing, holdsB ${fbk.holdsB}, laysABlink ${fbk.laysABlink}; \`is\` is the seat's own line)`);
  }
  if (saidOfIt.length) console.log(`\nTHE READING OF THE PLAN'S FALLBACK AS LAID (b of the lead's fb53: no more than the game has without it):\n${JSON.stringify(saidOfIt, null, 1)}`);
  console.log(`free disk: ${freeMb()} MB`);
  process.exit(0);
}
if (a.write && OFFER !== OWN_OFFER && TO === null) throw new Error('ride the offer: a trial offer is written with --to <dir> alone');
const said = [];
let wrote = false;
for (const s of stretches) {
  const here = `${s.level} on ${WINDOW_SAID[s.window] ?? s.window}, steps ${s.steps[0]} to ${s.steps[1]}`;
  const file = join(ROOT, s.ride);
  if (!existsSync(file)) throw new Error(`ride the offer: ${s.ride}: no such ride in this tree`);
  const bytes = readFileSync(file);
  const ride = JSON.parse(bytes.toString('utf8'));
  const now = { sha256: sha256(bytes), gitBlob: execFileSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'hash-object', file], { cwd: ROOT, encoding: 'utf8' }).trim(), steps: ride.steps };
  const same = onMain ? now.gitBlob === s.gitBlobNamed : now.sha256 === s.rideSha256;
  console.log(`\n== ${here}\n   the ride ${s.ride}: ${now.steps} steps, sha256 ${now.sha256}, git blob ${now.gitBlob}${same ? ' (the ride the stretch names)' : ' (ANOTHER ride than the stretch names)'}`);
  if (onMain && !same) throw new Error(`ride the offer: ${here}: ${s.ride} in this tree is git blob ${now.gitBlob}, and the ride named for main ${offer.toRideOnMain.main} is ${s.gitBlobNamed}. Is main under this head? Was the ride stored anew since? Nothing ridden: the stretch is asked of the method's owner anew.`);
  if (s.steps[1] >= now.steps) throw new Error(`ride the offer: ${here}: the ride ends at step ${now.steps}: the stretch is not in it. Name another stretch in the offer's file first.`);
  if (a.dry) continue;

  // the folder of a stretch bears the ride's own blob: the runs of two rides of one name never lie in one folder
  // (a ride is stored anew when the rules move, and the tool writes over no record)
  const name = a.kept ?? `offer-${s.level.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${s.window}-${s.steps[0]}-${now.gitBlob.slice(0, 8)}`;
  const folder = join(TREE, `guide-${name}`);
  if (a.kept === undefined) {
    const free = freeMb();
    if (free < FLOOR_MB + RIDE_ROOM_MB) throw new Error(`ride the offer: ${free} MB free: under the floor and a stretch's room; nothing ridden`);
    if (s.steps[1] - s.steps[0] + 1 !== 180) throw new Error(`ride the offer: ${here}: flash-guide.sh rides 180 steps, the stretch names ${s.steps[1] - s.steps[0] + 1}`);
    // the lights ridden: each that names its lines and is not marked `ridden: false` (one found worse and laid by)
    const ridden = lit.filter((l) => l.look != null && l.ridden !== false);
    const asOffer = (l) => ({ OFFER: l.look, WORD: l.word, ...(l.leadSteps === undefined ? {} : { LEAD: String(l.leadSteps) }) });
    const args = ['tests/world/light/dev/flash-guide.sh', s.window, s.ride, String(s.steps[0]), name];
    // the two ways beside every light, named to the tool's script EACH time: its own three hold the light before
    // rule 28, which is drawn here no more, and a light after the first went red for want of that run (Dec 11, 2026,
    // 3:40 PM MT, level 1 on main c8fa7029: the fourth way reduced, then no record of it)
    const PAIRS = `today:${offer.without} ${AS_THE_LOOK_STANDS.way}:${AS_THE_LOOK_STANDS.word}`;
    // --stands: a way whose run stands in the folder is not drawn anew (the folder bears the ride's blob; that the
    // tool and the lights' lines are the ones it was drawn with is the caller's word: the tool writes over no run)
    const standsNow = (word) => a.stands === true && existsSync(join(folder, `guide-${word}-${s.window}.f32`));
    const owedPairs = PAIRS.split(' ').filter((p) => !standsNow(p.split(':')[1]));
    for (const p of PAIRS.split(' ')) if (standsNow(p.split(':')[1])) console.log(`   ${p.split(':')[1]}: its run stands in ${folder}: not drawn anew (--stands)`);
    if (owedPairs.length) run('sh', args, { GUIDE: TOOL, PAIRS: owedPairs.join(' '), ...(owedPairs.length === 2 ? {} : { MEASURE: 'no' }) });
    for (const l of ridden) {
      if (standsNow(l.word)) { console.log(`   ${l.word}: its run stands in ${folder}: not drawn anew (--stands)`); continue; }
      run('sh', args, { GUIDE: TOOL, THE_THREE: 'no', PAIRS, ...asOffer(l) });
    }
  } else if (!existsSync(folder)) throw new Error(`ride the offer: ${folder}: no such folder of the tool's`);
  // the lights measured: those whose run stands in the folder (after a ride: the ones ridden; with --kept: every one found)
  const stands = (word) => existsSync(join(folder, `guide-${word}-${s.window}.f32`));
  const litHere = lit.filter((l) => stands(l.word));
  for (const l of lit) if (!stands(l.word)) console.log(`   ${l.word}: no run of it in ${folder}: not measured on this stretch`);
  if (!nothingLaid && !stands(offer.light.word)) throw new Error(`ride the offer: ${here}: no run of the light offered (${offer.light.word}) in ${folder}`);

  // all of them in ONE record of the method (a file of this script's own name under out/: the tool writes over none)
  const words = [offer.without, AS_THE_LOOK_STANDS.word, ...litHere.map((l) => l.word)];
  const made = join(folder, `record-${s.window}-of-the-offer.json`);
  rmSync(made, { force: true });
  run('python3', [TOOL, 'measure', '--folder', `guide-${name}`, '--window', s.window, '--words', words.join(','), '--record', `guide-${name}/record-${s.window}-of-the-offer.json`]);
  const placesMade = join(folder, `places-${s.window}-of-the-offer.json`);
  rmSync(placesMade, { force: true }); // this script's own file of an earlier call (flash-places.py writes over no record)
  run('python3', ['tests/world/light/dev/flash-places.py', '--tool', TOOL, '--rev', a.rev, '--folder', folder, '--window', s.window, '--without', offer.without,
    '--with', words.slice(1).join(','), '--blocks', (a['bar-only'] ? [block] : [block, ...WATCHED_CSS]).join(','), '--record', placesMade]);

  const record = JSON.parse(readFileSync(made, 'utf8')), places = JSON.parse(readFileSync(placesMade, 'utf8'));
  const inOneField = (word) => record.words[word].atCoarserBlocks[key].withinOneField_px / (record.words[word].deviceScale ** 2);
  const safe = record.terms.safeAreaCssPx2;
  const reading = { stretch: here, rideIsTheOneNamed: same, atTheBarsBlock: {}, places: {} };
  for (const w of words) {
    reading.atTheBarsBlock[w] = { inOneFieldCssPx2: inOneField(w), ofTheGuidesBar: Number((inOneField(w) / safe).toFixed(3)), overByTheMoment: record.words[w].byTheMoment.over };
    const p = w === offer.without ? places.atBlocks[key].without : places.atBlocks[key].with[w];
    reading.places[w] = w === offer.without ? { places: p.places } : { places: p.places, new: p.new, gone: p.gone };
  }
  const bare = offer.without;
  reading.offered = nothingLaid ? `${bare}: no light pass at all, the game as on main; (b) holds of itself and no light is offered` : offer.light.word;
  reading.byTheLight = {};
  for (const w of words.slice(1)) {
    reading.byTheLight[w] = {
      a_theGameWithTheLightAtMostTheBar: inOneField(w) / safe <= share && !record.words[w].byTheMoment.over,
      b_byThePlaceNoMoreThanWithout: inOneField(w) <= inOneField(bare),
      b_byTheMoment: record.words[bare].byTheMoment.over || !record.words[w].byTheMoment.over,
      newPlacesWithTheLight: (places.atBlocks[key].with[w].theNewPlaces ?? []).map((p) => ({ row: p.row, col: p.col, without: p.transitionsAtPictures.without.length, with: p.transitionsAtPictures.with.length,
        aBlinkTheLightLays: p.transitionsAtPictures.with.length > p.transitionsAtPictures.without.length })),
    };
  }
  said.push(reading);

  if (!a.write) continue;
  const stepsSaid = `steps ${s.steps[0]} to ${s.steps[1]}`;
  s.rideSha256 = now.sha256; s.rideGitBlob = now.gitBlob;
  s.record = `flash-guide of the offer, ${s.level} on ${WINDOW_SAID[s.window] ?? s.window}, ${stepsSaid}.json`;
  s.places = `places of flashes of the offer, ${s.level} on ${WINDOW_SAID[s.window] ?? s.window}, ${stepsSaid}.json`;
  copyFileSync(made, join(TO ?? PROOF, s.record)); copyFileSync(placesMade, join(TO ?? PROOF, s.places));
  offer.watched ??= {}; offer.watched.newPlaces ??= [];
  // the lights whose new places are named one by one: the one offered and each tried light marked `placesNamed`
  for (const l of litHere.filter((x) => x === offer.light || x.placesNamed === true)) {
    // a place is of ONE stretch and of ONE light: two stretches may share a level and a window
    const ofThis = (n) => n.light === l.word && n.level === s.level && n.window === s.window && n.stretchBeginsAtStep === s.steps[0];
    const were = offer.watched.newPlaces.filter(ofThis);
    offer.watched.newPlaces = offer.watched.newPlaces.filter((n) => !ofThis(n));
    for (const p of places.atBlocks[key].with[l.word].theNewPlaces ?? []) {
      const was = were.find((n) => n.row === p.row && n.col === p.col && JSON.stringify(n.transitionsAtPictures) === JSON.stringify(p.transitionsAtPictures));
      offer.watched.newPlaces.push({
        ...(was ?? {}), light: l.word, level: s.level, window: s.window, stretchBeginsAtStep: s.steps[0], row: p.row, col: p.col,
        where: { blockCssPx: block, cssPxOfItsCorner: [p.col * block, p.row * block], cssPxOfItsFarCorner: [(p.col + 1) * block, (p.row + 1) * block], ofTheWindow: 'a place of the screen, from its top left' },
        pictureIsStep: `picture 0 is step ${s.steps[0]} of the ride; a transition at picture p falls on step ${s.steps[0]} + p`,
        mostFlashesInASecond: p.mostFlashesInASecond,
        transitionsAtPictures: p.transitionsAtPictures,
        theBlinks: was?.theBlinks ?? '', cause: was?.cause ?? '',
      });
    }
  }
  wrote = true;
}

if (a.write && wrote) {
  if (onMain) {
    // main's stretches take the place of the file's own; a place named of an older stretch goes with it
    offer.stretches = stretches.map(({ gitBlobNamed, ...s }) => s);
    offer.watched.newPlaces = offer.watched.newPlaces.filter((n) => offer.stretches.some((s) => n.level === s.level && n.window === s.window && n.stretchBeginsAtStep === s.steps[0]));
  }
  offer.riddenWith = { tool: a.rev, lookLaid: await lookLaid(), lightCode: lightCode() };
  const theirs = await looksLaid(tried.map((t) => t.look));
  tried.forEach((t, i) => { t.lookLaid = theirs[i]; });
  writeStanding(TO === null ? [PROOF] : [TO, PROOF]);
  const out = TO === null ? OFFER : join(TO, 'the-offer.json');
  writeFileSync(out, `${JSON.stringify(offer, null, 1)}\n`);
  console.log(`\nwritten: ${out} (its mechanical lines; \`offered\` as it stood: ${offer.offered}; a place without a cause keeps the test red until its pictures are read)`);
}
if (said.length) console.log(`\nTHE READING (the bar: at most ${share} of the guide's bar at ${block} CSS px, by the lead's fb53):\n${JSON.stringify(said, null, 1)}`);
console.log(`free disk: ${freeMb()} MB`);
