// node tests/ui/words-middle-page-check.mjs [--window=<name>|all] [--only=<screen>[/<moment>]] [--looks=<file.json>] [--text=<pct>] [--rows=<file.json>] [--crops=<folder>] [--keep=<file.jsonl>]
// THE WORDS ON THE MIDDLE OF THEIR CONTAINERS, ON THE BUILT PAGE (the lead's order of Dec 7, 2026, 1:00 PM MT, for
// Brandon's first point of Dec 5, "pretty much everything is misaligned inside of its container": "every word judged on
// a container stands with the middle of its capitals body within 2 px of the middle of the painted face of its
// container, up and down ..., in the four windows at Text 100 percent"; "The red: your probe made into a check that the
// repo keeps, small enough to run in a round (... at least one moment of every kind of part of the 413 in each window
// where it is off, read from the built page), failing before the cure and passing after").
// The looks are the table tests/ui/words-middle-looks.json: by window, a screen's moment (as composed with its fixed
// state, or `live`: as the road shows it) and the kinds of container it is there for. Each look is drawn twice, with its
// words and without (tests/ui/words-middle-inpage.js), and every word is judged by tests/ui/words-middle.mjs.
// Six clauses: (1) every look of the table opens and shows its screen; (2) every kind of container a look is there
// for is judged in a look of its window (the check does not pass by losing what it judges); (3) no judged word stands
// with the middle of its capitals' body more than 2 px over or under the middle of its container's face; (4) THE WORDS
// UNDER A SHADE (the lead's order of Dec 7, 2026, 7:43 PM MT, "the words under a shade (pause and confirm)"): every kind
// of container a look names `under` is judged under a shade in a look of its window. A word under a shade (a screen
// dimmed under a prompt) is read through it and judged by clause (3) as any other. (5) ACROSS (the lead's rule of
// Dec 7, 2026, 1:00 PM MT, "up and down and across"): no judged word, one of its row and set in the middle, stands more
// than 2 px off across in every place such a word may stand (tests/ui/words-middle.mjs `places`: its face's middle,
// the room pictures leave, with its own picture as one, with the pictures of its row as one, under the line over it).
// (6) EVERY WORD IS READ: the page's painter keeps a word made for one screen for the next that shows the same word, so a word of a look that the
// screen shown between its two pictures holds too is not drawn anew and its ink is not read. The check takes, of up to six screens of the table, the one
// that holds the fewest words of the look (tests/ui/words-middle.mjs `pickBetween`); a word left unread so is named, and the window fails.
// THE GROUPS (the lead's ruling of Dec 9, 2026, 6:47 AM MT): the lines and a picture laid with them as one stack or one pair on one plate, where the table
// tests/ui/words-middle-groups.json names them for the look's screen, are read under clause (3) as ONE GROUP, from its head to its foot; the check says under
// clause (3) how many rows it read so, and names each one that is off as a group.
// WHERE AN OFF WORD IS MET (the lead's order of Dec 9, 2026, 10:17 AM MT; tests/ui/words-middle.mjs `metWhere`): no player meets a fixed look (the composed
// file drawn unbound, shown by the door from outside alone), so the check says of each off row whether it is off AS THE ROAD SHOWS IT or IN THE FIXED LOOK ONLY,
// (the road shows the same word of the same moment judged, in the middle), and counts each kind by window. It judges nothing by it: a word that is off stays off and fails its clause as before. Of a screen the door opens with no
// ride (tests/ui/words-middle-road.json: its binder writes nothing, so the look is the file again) it reads no look of the road, and says whose reading stands.
//   --window  a judged window of config/showcase.json, or `all` (the default)
//   --only    the looks of one screen, or one moment of it (clause (2) is then not judged)
//   --looks   another table of looks, of the form of the repo's own, for a wider measure than a round's (the default is the repo's)
//   --text    the setting Text size of the page, in percent, for a measure at another size than the rule's (the default is the page's own)
//   --rows    every judged row is written to this file as JSON (for a sheet or a count)
//   --crops   a picture of every row that is off is written into this folder, at true size
//   --keep    every look as measured (its composed items and its inks) is written to this file, a look a line, for the judge's work with no page
// It is a command, not a test of `npm test`: that has neither a built page nor a browser. What needs no page (the
// verdict) is tests/ui/words-middle.mjs, held by tests/ui/words-middle.test.ts.
// Last line: `words-middle: PASS` or `words-middle: FAIL`; exit code 0 only on PASS.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { MET, MET_SAID, OFF, judge, metWhere, pickBetween, sharedWords } from './words-middle.mjs';

const arg = (name, otherwise) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
const WINDOW = arg('window', 'all');
const ONLY = arg('only', null);
const TABLE = arg('looks', null);
const TEXT = arg('text', null);
const ROWS = arg('rows', null);
const CROPS = arg('crops', null);
const KEEP = arg('keep', null);
/** The margin of a crop about a container, in px, and how often a browser that died is begun again. */
const CROP_MARGIN = 12;
const AGAIN_MOST = 8;
/** How many screens of the table may be shown between the two pictures of a look, and how many unread words a window names. */
const BETWEEN_MOST = 6;
const UNREAD_SAID = 12;
/** The browser's own window (the page draws the judged window whole on its canvas, whatever this is). */
const VIEW = { width: 1280, height: 720 };

const LOOKS = JSON.parse(readFileSync(TABLE ?? at('tests', 'ui', 'words-middle-looks.json'), 'utf8')).looks;
const register = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).parts;
const edges = JSON.parse(readFileSync(at('src', 'ui', 'part-edges.json'), 'utf8')).parts;
const faces = JSON.parse(readFileSync(at('src', 'ui', 'face-ink.json'), 'utf8')).weights;
/** The faces of the frames as the kit's pictures tell them (src/ui/frame-faces.json): a walk that ran past one into the band of a darkened frame is held to it (row O2349). */
const frames = JSON.parse(readFileSync(at('src', 'ui', 'frame-faces.json'), 'utf8')).parts;
// The plates whose pictures and words are one group, by screen (the lead's order of Dec 6, 2026, 4:12 PM MT): a picture of the game over such a plate's words ends their room.
const groups = JSON.parse(readFileSync(at('src', 'ui', 'tail-plates.json'), 'utf8')).groups;
// The lines and the picture that are laid as one stack or one pair on one plate, by screen (the lead's ruling of Dec 9, 2026, 6:47 AM MT): read as one group.
const together = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-groups.json'), 'utf8')).groups;
// The screens the door opens with no ride, and whose reading stands for each (the lead's order of Dec 9, 2026, 10:17 AM MT).
const noRide = JSON.parse(readFileSync(at('tests', 'ui', 'words-middle-road.json'), 'utf8')).no_ride;
const judgedWindows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name]) => name);
const windows = WINDOW === 'all' ? judgedWindows.filter((name) => LOOKS[name] !== undefined) : [WINDOW];

ensureBuilt();
const site = await serveDist();
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`words-middle: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const kept = [];
if (CROPS !== null) mkdirSync(CROPS, { recursive: true });
if (KEEP !== null) writeFileSync(KEEP, '');
let browser = null;
for (const name of windows) {
  const looks = (LOOKS[name] ?? []).filter((look) => ONLY === null || look.screen === ONLY || `${look.screen}/${look.moment}` === ONLY);
  let page = null;
  const errors = [];
  const fresh = async () => {
    try { await browser?.close(); } catch { /* gone */ }
    ({ browser } = await launch({}));
    const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
    await context.addInitScript(readFileSync(at('tests', 'ui', 'words-middle-inpage.js'), 'utf8'));
    page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    await page.evaluate(async () => { await window.showcase.ready; });
    if (TEXT !== null) await page.evaluate((pct) => { window.game.setTextSize(pct); }, Number(TEXT));
  };
  await fresh();
  const moments = await page.evaluate(() => window.game.moments());
  // The screen shown between the two pictures of a look, so that each is laid anew: moments of the table's own, each of another screen, and the words each holds.
  const between = [];
  for (const look of LOOKS[name] ?? []) if (!look.live && moments.includes(`${look.screen}/${look.moment}`) && between.every((b) => b[0] !== look.screen) && between.length < BETWEEN_MOST) between.push([look.screen, look.moment]);
  const held = [];
  for (const b of between) held.push(await page.evaluate(([id, moment]) => globalThis.__wordsOf(id, moment), b));
  let again = 0;
  const judgedKinds = new Set();
  const shadedKinds = new Set();
  let shaded = 0;
  const dim = {};
  const off = [];
  const offAcross = [];
  const middles = [];
  let words = 0;
  /** The judged rows that are lines and their picture read as ONE GROUP (the table tests/ui/words-middle-groups.json): told apart under clause (3), so that a reader sees which words are judged so. */
  const asGroup = [];
  let wordsAcross = 0;
  let opened = 0;
  let anew = 0;
  const unread = [];
  for (const look of looks) {
    // The screens that may stand between this look's pictures: those of another screen than its own (their places in `between`); the first is taken.
    const others = between.map((b, i) => i).filter((i) => between[i][0] !== look.screen);
    const measure = async (other) => {
      const once = () => page.evaluate(([id, moment, live, o]) => globalThis.__measure(id, moment, live, o, null), [look.screen, look.moment, look.live === true, other]);
      let one;
      try { one = await once(); } catch (e) { one = { fault: String(e.message ?? e).slice(0, 200) }; }
      if (one.fault !== undefined && /closed|crash/i.test(one.fault) && again < AGAIN_MOST) { again += 1; await fresh(); try { one = await once(); } catch (e) { one = { fault: String(e.message ?? e).slice(0, 200) }; } }
      return one;
    };
    let got = await measure(between[others[0] ?? 0]);
    // A WORD THE SCREEN BETWEEN HOLDS TOO is kept by the painter and not drawn anew, so its ink is not read: where another of the screens holds fewer of the
    // look's words, the look is measured again with that one between.
    if (got.fault === undefined && got.same && others.length > 1) {
      const pick = pickBetween(got.items, others.map((i) => held[i]));
      if (pick.shared.length < sharedWords(got.items, got.between).length) {
        const better = await measure(between[others[pick.at]]);
        if (better.fault === undefined && better.same) { got = better; anew += 1; }
      }
    }
    const title = `${name}: ${look.screen}/${look.moment}${look.live ? ' (as the road shows it)' : ''}`;
    if (got.fault !== undefined) { say(false, `${title}: does not open: ${got.fault}`); continue; }
    if (!got.same) { say(false, `${title}: the look with its words and the look without were not composed alike`); continue; }
    opened += 1;
    if (KEEP !== null) appendFileSync(KEEP, `${JSON.stringify({ window: name, screen: look.screen, moment: look.moment, live: look.live === true, ...got })}\n`);
    const { rows, dim: aside, unread: left } = judge(got, register, edges, faces, groups[look.screen] ?? [], together.filter((row) => row.screen === look.screen), frames);
    for (const word of left) unread.push({ look: title, text: word.text });
    for (const [why, n] of Object.entries(aside)) dim[why] = (dim[why] ?? 0) + n;
    for (const row of rows) {
      // The words the road shows judged and in the middle: by them a fixed look's off word is said to be off in the fixed look only.
      if (look.live === true) {
        const key = (across) => ({ screen: look.screen, moment: look.moment, live: true, across, text: row.text, part: row.part, box: row.box });
        if (row.judged && !row.off) middles.push(key(false));
        if (row.judgedAcross && !row.offAcross) middles.push(key(true));
      }
      // ACROSS, each word for itself: one word of a row, set in the middle.
      if (row.judgedAcross) {
        wordsAcross += 1;
        if (!row.judged) kept.push({ window: name, screen: look.screen, moment: look.moment, live: look.live === true, ...row });
        if (row.offAcross) {
          offAcross.push({ look: title, row, of: look });
          if (CROPS !== null) {
            const url = await page.evaluate(([x, y, w, h]) => globalThis.__cropLast(x, y, w, h), [row.box[0] - CROP_MARGIN, row.box[1] - CROP_MARGIN, row.box[2] + CROP_MARGIN * 2, row.box[3] + CROP_MARGIN * 2]);
            writeFileSync(`${CROPS}/${name}--${look.screen}--${look.moment}${look.live ? '--live' : ''}--${row.part}--${row.text.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 40)}--across.png`, Buffer.from(url.split(',')[1], 'base64'));
          }
        }
      }
      if (!row.judged) continue;
      words += 1;
      judgedKinds.add(row.part);
      if (row.group) asGroup.push(row);
      if (row.shade) { shaded += 1; shadedKinds.add(row.part); }
      kept.push({ window: name, screen: look.screen, moment: look.moment, live: look.live === true, ...row });
      if (!row.off) continue;
      off.push({ look: title, row, of: look });
      if (CROPS !== null) {
        const url = await page.evaluate(([x, y, w, h]) => globalThis.__cropLast(x, y, w, h), [row.box[0] - CROP_MARGIN, row.box[1] - CROP_MARGIN, row.box[2] + CROP_MARGIN * 2, row.box[3] + CROP_MARGIN * 2]);
        writeFileSync(`${CROPS}/${name}--${look.screen}--${look.moment}${look.live ? '--live' : ''}--${row.part}--${row.text.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 40)}.png`, Buffer.from(url.split(',')[1], 'base64'));
      }
    }
  }
  say(opened === looks.length, `${name}: (1) ${opened} of ${looks.length} looks of the table open and show their screen${TEXT !== null ? ` at Text ${TEXT} percent` : ''}${errors.length > 0 ? `; page errors ${errors.length}: ${errors.slice(0, 2).join(' | ').slice(0, 200)}` : ''}`);
  if (ONLY === null) {
    const asked = [...new Set(looks.flatMap((look) => look.kinds))].sort();
    const lost = asked.filter((kind) => !judgedKinds.has(kind));
    say(lost.length === 0, `${name}: (2) ${asked.length - lost.length} of ${asked.length} kinds of container the table names are judged in a look${lost.length > 0 ? `; NOT judged: ${lost.join(', ')}` : ''}`);
  }
  say(off.length === 0, `${name}: (3) ${words} words judged on ${judgedKinds.size} kinds of container; ${off.length} stand more than ${OFF} px off the middle of the face, by the body of their capitals`);
  if (asGroup.length > 0) console.log(`words-middle:        ${name}: of them ${asGroup.length} are lines and their picture read as ONE GROUP (tests/ui/words-middle-groups.json: ${[...new Set(asGroup.map((row) => `${row.group.as} with ${row.group.with.join(', ')}`))].sort().join('; ')}); ${asGroup.filter((row) => row.off).length} of those are off`);
  if (ONLY === null) {
    const asked = [...new Set(looks.flatMap((look) => look.under ?? []))].sort();
    const lost = asked.filter((kind) => !shadedKinds.has(kind));
    say(lost.length === 0, `${name}: (4) ${asked.length - lost.length} of ${asked.length} kinds of container the table names under a shade are judged under one (${shaded} of the ${words} words)${lost.length > 0 ? `; NOT judged: ${lost.join(', ')}` : ''}; set aside under a shade: ${Object.values(dim).reduce((a, b) => a + b, 0)}${Object.keys(dim).length > 0 ? ` (${Object.entries(dim).sort((a, b) => b[1] - a[1]).map(([why, n]) => `${why} ${n}`).join('; ')})` : ''}`);
  }
  say(offAcross.length === 0, `${name}: (5) ACROSS: ${wordsAcross} words judged (one word of its row, set in the middle); ${offAcross.length} stand more than ${OFF} px off across in every place such a word may stand`);
  say(unread.length === 0, `${name}: (6) EVERY WORD IS READ: ${anew} looks measured again with another screen between; ${unread.length} words stand unread, the screen shown between holding the same word`);
  // WHERE EACH OFF WORD IS MET: by the looks measured in this window, the off words of both directions together.
  const keyOf = ({ row, of }, across) => ({ screen: of.screen, moment: of.moment, live: of.live === true, across, text: row.text, part: row.part, box: row.box });
  const offs = [...off.map((o) => keyOf(o, false)), ...offAcross.map((o) => keyOf(o, true))];
  const shownLooks = looks.map((look) => ({ screen: look.screen, moment: look.moment, live: look.live === true }));
  const metOf = (o, across) => metWhere(keyOf(o, across), offs, shownLooks, noRide.map((row) => row.screen), middles);
  const saidOf = (o, across) => { const kind = metOf(o, across); return `${MET_SAID[kind]}${kind === MET.noRide ? `: ${noRide.find((row) => row.screen === o.of.screen).stands} stand for it` : ''}`; };
  const met = Object.fromEntries(Object.values(MET).map((kind) => [kind, 0]));
  for (const o of off) met[metOf(o, false)] += 1;
  for (const o of offAcross) met[metOf(o, true)] += 1;
  console.log(`words-middle:        ${name}: (7) WHERE THE ${offs.length} OFF ARE MET (it judges nothing; no player meets a fixed look): as the road shows it ${met[MET.road]}; in the fixed look and as the road shows it too ${met[MET.both]}; IN THE FIXED LOOK ONLY ${met[MET.fixed]}; in a fixed look, the road's look of the moment holding no such word judged ${met[MET.absent]}; in a fixed look of a moment the table holds no look of the road for ${met[MET.unshown]}; on a screen the door opens with no ride (${noRide.map((row) => row.screen).join(', ')}) ${met[MET.noRide]}`);
  for (const { look, text } of unread.slice(0, UNREAD_SAID)) console.log(`words-middle:        ${look}: "${text.slice(0, 48)}" not read`);
  for (const { look, row, of } of offAcross) console.log(`words-middle:        ${look}: "${row.text.slice(0, 48)}" on ${row.part} (${row.size} px${row.own > 0 ? ', with its own picture' : ''}${row.pics > 0 ? `, beside ${row.pics} of the plate` : ''}${row.shade ? ', under a shade' : ''}): ${Math.abs(row.across)} px too far ${row.across > 0 ? 'RIGHT' : 'LEFT'} (${Object.entries(row.places).map(([place, by]) => `${place} ${Math.round(by * 10) / 10}`).join(', ')}); ${saidOf({ row, of }, true)}`);
  for (const { look, row, of } of off) console.log(`words-middle:        ${look}: "${row.text.slice(0, 48)}" on ${row.part} (${row.size} px${row.caps ? `, by its capitals${row.lift ? `, lifted ${row.lift}` : ''}` : ''}${row.group ? `, ONE GROUP with ${row.group.with.join(', ')} (a ${row.group.as})` : row.stacked ? ', with a picture over or under it' : ''}${row.block ? ', the rows together' : ''}${row.shade ? ', under a shade' : ''}): ${Math.abs(row.down)} px too ${row.down < 0 ? 'HIGH' : 'LOW'} (the readings ${row.readings.join(', ')}); ${saidOf({ row, of }, false)}`);
}
try { await browser?.close(); } catch { /* gone */ }
await site.close();
if (ROWS !== null) writeFileSync(ROWS, JSON.stringify(kept));
console.log(`words-middle: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
