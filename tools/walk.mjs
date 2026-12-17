// npm run walk: opens every composed screen in the four windows and keeps a still of each.
//
//   npm run walk                             every moment of every screen, the four windows, the first text size
//   npm run walk -- --window wide,ipad       these windows only (names of `windows` in config/showcase.json)
//   npm run walk -- --screen chest,pause     these screens only (folders of src/ui/layouts/)
//   npm run walk -- --text all               every text size of the data; or one, as --text 150
//   npm run walk -- --list                   no browser: prints what the walk would open and what waits
//   --out <dir>                              another folder for the stills (default out/work/walk)
//   --gpu                                    draw on the graphics card, not in software
//
// What it walks is read from the folders of src/ui/layouts/ when it runs (tools/lib/walk-list.mjs): a new
// screen joins by its folder alone. Each still is the game's own picture of the screen opened from outside
// with the fixed state of its moment (window.showcase.openScreen and gamePng, src/capture/game-interface.ts),
// written to <out>/<window>/<screen>--<moment>.png; the record is <out>/walk.json (with the sum of the
// built site as `dist` and every still as a line of `stills`, as the Phase 2 gate reads it) and a page of every
// still, <out>/index.html (walk-part.json and index-part.html for a walk of some windows or some screens).
//
// No still of the walk is a ride. Each line of `stills` and each caption of the page says `madeUp`: the kinds
// of a made-up state its layout file holds (tools/lib/walk-list.mjs, MADE_UP: values not modelled, placeholder
// art, stand-in field, a dash for a value, not in the plan), read from the file and never from the picture, and
// `fixed`: whether the page said the screen stood as a fixed moment. `stillsAre` is the one word over all.
// A line says `holds` where its layout file says a list is moved or a control is in focus, and `sameAs` where
// its picture equals an earlier one of its window and text size byte for byte: together, a moment that shows
// nothing of its own (the mapper's row O1743; the page takes neither the place nor the focus from the file).
// THE WALK TURNS A LIST TO THE PLACE ITS FILE ASKS before it keeps the still, by the wheel over the list as a
// player's hand turns it and with no move of the pointer, and turns it back after (tools/lib/walk-list.mjs,
// bringLists and putBack; tools/lib/game-page.mjs, wheelDoor). A line says `lists` where a list stood at its
// file's place under the picture (`end`: the file asks more than the list can move, and its end is shown),
// `listsAbsent` where the file moves a list the page does not name. EVERY LIST THE PAGE NAMES IS LAID: one its
// file gives no figure stands at its beginning, turned back there where the moment before had left it elsewhere
// (`listsRested`, with where it stood: the page keeps the phones' map through the moments of its screen, and
// moves a list to show the control its focus comes to, said `byFocus`); and
// before a still is kept the lists are read once more and A STILL WITH A LIST ELSEWHERE THAN ITS FILE LAYS IT
// FAILS ITS STEP (tools/lib/walk-list.mjs, listRests, listsAstray).
// THE WALK SETS THE FOCUS TOO (the lead's ruling cap84 of Dec 12, 2026: "by the keys, before the still, and
// takes it back after; a still named for a focus that shows none fails its step"). Where a layout file holds
// a focus, the walk steps the page's focus to the control that file names by Tab and Shift+Tab, as a player
// does, keeps the still, reads the ring's gold round that control out of the very bytes kept, and takes its
// steps back (tools/lib/walk-list.mjs, bringFocus, ringSides, focusBack; tools/lib/game-page.mjs, keysDoor,
// pngPixels). The page shows a ring from the first key on and the walk presses no pointer to end it: so a
// window's stills whose file holds no focus are all kept first, before any key, and those with one after
// (focusLast); the record keeps the plan's order. A line says `focus` (the control, the keys that stepped to
// it), `focusUnder` (focus elements of the file whose control takes no press under the picture, as the file
// allows: its own state disabled, or a prompt laid over it), `focusMarks` (those that name no control), and `focusLeft`
// where the focus did not stand after the keys were taken back as it stood before them.
//
// A step fails when the screen does not open, when another screen or moment stands after it, when the
// picture has not the window's size, when the page faults on it, when a list its file moves does not come to
// its place under the wheel, or does not come back after the still, when the keys do not bring the focus to
// the one control its file's focus names (one of them takes no press on the page and the file neither marks
// it disabled nor lays it under a prompt, or more than one may have the focus), or
// when the still kept shows no whole ring round that control. The command fails (exit 1) when a step
// failed, when nothing was walked, or when the page asked for an address outside this machine.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { args, at, mt, writeJson } from './lib.mjs';
import { ensureBuilt, launch, record, serveDist } from './browser.mjs';
import { call, keepStill, keysDoor, openGamePage, pngPixels, wheelDoor, windowsAsked } from './lib/game-page.mjs';
import { distSum } from './lib/dist-sum.mjs';
import { knownWords } from './lib/replay-run.mjs';
import { againstPlan, bringFocus, bringLists, composedCounts, composedScreens, fileHolds, focusAsks, focusBack, focusCounts, focusLast, focusLine, focusOn, handCounts, handLine, layoutFile, listAsks, listRests, listsAstray, putBack, restLine, restedCount, ringOf, ringShows, ringSides, sameAsOf, sameElements, layoutNames, madeUpCounts, madeUpKinds, planScreens, sameAsCounts, stillName, stillsWord, walkSteps, LAYOUTS, NOT_IN_PLAN } from './lib/walk-list.mjs';

export const OUT = 'out/work/walk';
const NEEDS = ['openScreen', 'screen', 'layout', 'controls', 'setTextSize', 'gamePng', 'renderGame'];

const list = (value) => (typeof value === 'string' ? value.split(',').map((s) => s.trim()).filter(Boolean) : null);

/** The walk's words: the ones that take a value, and the ones that are said alone. `--text` may stand alone (the first size). */
export const WORDS = { window: 'value', screen: 'value', text: 'either', list: 'alone', out: 'value', gpu: 'alone' };

/**
 * The words of the command line, refused where the walk does not know them (tools/lib/replay-run.mjs,
 * knownWords): a word that is not the walk's, a bare word with no `--` before it, a word that takes a value
 * and has none, a word said alone that was given one.
 * @param {{ _?: string[], [word: string]: unknown }} a the words as tools/lib.mjs reads them (args)
 */
export function wordsAsked(a) {
  return knownWords(a, WORDS, { tool: 'The walk', head: 'tools/walk.mjs' });
}

/** The text sizes asked for: the first of the data when none is named, `all` for every one, or the ones named. */
export function textAsked(word, names) {
  if (word === undefined || word === true) return [names.textPcts[0]];
  if (word === 'all') return [...names.textPcts];
  const asked = String(word).split(',').map(Number);
  const unknown = asked.filter((p) => !names.textPcts.includes(p));
  if (unknown.length) throw new Error(`--text takes all, or text sizes of the data (${names.textPcts.join(', ')}), not ${unknown.join(', ')}.`);
  return asked;
}

/**
 * Every still of a walk as one flat list, a line a still: the shape the Phase 2 gate reads (tools/GATE-2.md,
 * WALK: `stills: [{ screen, window, still }]`), with the moment, the text size and the picture's hash beside.
 * A still of a moment the plan's lists do not name carries its mark (tools/lib/walk-list.mjs, NOT_IN_PLAN).
 * A still the walk kept carries `madeUp` (the kinds its layout file holds, MADE_UP; an empty list for none)
 * and `fixed` (what the page said of the screen under the picture); `holds` where its layout file says a list
 * is moved or a control is in focus (tools/lib/walk-list.mjs, FILE_HOLDS), and `sameAs` where its picture equals,
 * byte for byte, an earlier still of its window and text size (the mapper's row O1743); `lists` where the walk's
 * hand stood a list at its file's place under the picture, `listsAbsent` where the page names no such list;
 * `focus` where the walk's keys stood the focus on the control its file names (`focusUnder`, `focusMarks`,
 * `focusLeft` beside: tools/lib/walk-list.mjs, focusLine).
 * @param {{ window: string, stills: { screen: string, moment: string, textPct: number, file: string, sha256: string, mark?: string, madeUp?: string[], fixed?: boolean | null, holds?: string[], sameAs?: string, oneLayout?: boolean }[] }[]} results
 */
export function flatStills(results) {
  return results.flatMap((r) => r.stills.map((s) => ({ screen: s.screen, window: r.window, still: s.file, moment: s.moment, textPct: s.textPct, sha256: s.sha256, ...(s.mark ? { mark: s.mark } : {}), ...(s.madeUp ? { madeUp: s.madeUp } : {}), ...(s.fixed === undefined ? {} : { fixed: s.fixed }), ...(s.holds?.length ? { holds: s.holds } : {}), ...(s.lists?.length ? { lists: s.lists } : {}), ...(s.listsAbsent?.length ? { listsAbsent: s.listsAbsent } : {}), ...(s.listsRested?.length ? { listsRested: s.listsRested } : {}), ...(s.focus ? { focus: s.focus } : {}), ...(s.focusUnder?.length ? { focusUnder: s.focusUnder } : {}), ...(s.focusMarks?.length ? { focusMarks: s.focusMarks } : {}), ...('focusLeft' in s ? { focusLeft: s.focusLeft } : {}), ...(s.sameAs ? { sameAs: s.sameAs, ...(s.oneLayout ? { oneLayout: true } : {}) } : {}) })));
}

/** A list's place in words: its pixels, to the hundredth where it is no whole figure. */
const placeWord = (px) => `${Number.isInteger(px) ? px : Math.round(px * 100) / 100} px`;

/** What a caption says of a still's state: its made-up kinds, and whether it stood as a fixed moment. */
export function stateWords(still) {
  const kinds = still.madeUp ?? [];
  const stood = still.fixed === true ? 'a fixed moment' : still.fixed === false ? 'laid as the game lays it, no run' : 'the page did not say whether fixed';
  const holds = still.holds?.length ? `. Its layout file holds ${still.holds.join(' and ')}` : '';
  const lists = (still.lists ?? []).map((l) => `. The walk's hand stood the list "${l.name}" at ${l.end ? 'its end' : 'the place its file asks'}, ${placeWord(l.to)}${l.end ? ' (the file asks more than it can move)' : ''}`).join('');
  const absent = still.listsAbsent?.length ? `. The page names no list "${still.listsAbsent.join('", "')}" to turn` : '';
  const rested = (still.listsRested ?? []).map((l) => `. The walk's hand turned the list "${l.name}" back to its beginning, where its file draws it: ${l.byFocus ? `the page had moved it to ${placeWord(l.from)} to show the control in focus` : `the moment before had left it at ${placeWord(l.from)}`}`).join('');
  const keys = still.focus?.keys ?? [];
  const focus = still.focus ? `. The ring stands round "${still.focus.id}", ${still.focus.byPage ? `the page's own focus (its file's focus names no control${still.focusUnder?.length ? ' the keys may come to' : ''})` : keys.length ? `brought by the keys (${keys[0]} x ${keys.length})` : "where the page's own focus stood after a key"}` : '';
  const ringed = (still.focusUnder ?? []).filter((id) => focusOn(still.focus?.id, id));
  const bare = (still.focusUnder ?? []).filter((id) => !ringed.includes(id));
  const under = `${bare.length ? `. Its file's focus ${still.focus?.byPage ? '' : 'also '}names "${bare.join('", "')}", which takes no press under this picture and has no ring` : ''}${ringed.length ? `. Its file's focus names "${ringed.join('", "')}", which takes no press under this picture and bears the ring, as its file allows` : ''}`;
  const leftAt = 'focusLeft' in still ? `. After the keys were taken back the focus stood on ${still.focusLeft === null ? 'nothing' : `"${still.focusLeft}"`}, not where it stood before` : '';
  const same = still.sameAs ? `. THE SAME PICTURE, byte for byte, as ${still.sameAs}${still.oneLayout ? ' (one layout under two names)' : ''}` : '';
  return `made up: ${kinds.length ? kinds.join('; ') : 'no kind named by its layout file'}. ${stood}${holds}${lists}${absent}${rested}${focus}${under}${leftAt}${same}`;
}

/** Whether the screen that stands is a fixed moment (src/app/core.ts, `fixed`), by the page's own word; null where the page has no such word. */
function fixedNow(page) {
  return page.evaluate(() => { const said = window.game?.core?.fixed?.(); return typeof said === 'boolean' ? said : null; });
}

/** The page of every still, by window and screen: plain HTML beside the stills, every picture by a relative path. */
export function contactSheet(walk) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const parts = [`<!doctype html><meta charset="utf-8"><title>The walk</title>`,
    `<style>body{background:#111;color:#ddd;font:14px sans-serif;margin:16px}figure{display:inline-block;margin:6px;vertical-align:top}img{height:260px;display:block;border:1px solid #444}figcaption{max-width:340px}.bad{color:#f66}</style>`,
    `<h1>The walk, ${esc(walk.made)}, commit ${esc(walk.commit ?? 'not said by git')}${walk.dirty ? ' and changes not committed' : ''}</h1>`,
    `<p>${esc(walk.stillsAre ?? stillsWord(walk.windows.flatMap((w) => w.stills)))}. Under each still: the made-up kinds its layout file holds, read from the file; whether the file holds a list moved or a focus; the list the walk's hand turned to its file's place; the control the walk's keys stood the focus on; and the still it equals byte for byte, where it equals one.</p>`];
  for (const w of walk.windows) {
    parts.push(`<h2>${esc(w.window)} (${w.width} x ${w.height}, the ${esc(w.family ?? 'unknown')} layouts): ${w.stills.length} stills${w.failed.length ? `, <span class="bad">${w.failed.length} failed</span>` : ''}</h2>`);
    for (const s of w.stills) parts.push(`<figure><a href="${esc(s.file)}"><img loading="lazy" src="${esc(s.file)}" alt=""></a><figcaption>${esc(s.screen)} / ${esc(s.moment)}${s.textPct === walk.textPcts[0] && walk.textPcts.length === 1 ? '' : `, text ${s.textPct}`}${s.mark ? ` (${esc(s.mark)})` : ''}<br>${esc(stateWords(s))}</figcaption></figure>`);
    for (const f of w.failed) parts.push(`<p class="bad">${esc(f.screen)} / ${esc(f.moment)}: ${esc(f.why)}</p>`);
  }
  return parts.join('\n') + '\n';
}

/** One window walked. Gives its record. */
async function walkWindow(browser, baseUrl, window, composed, names, textPcts, only, out, notInPlan) {
  const opened = await openGamePage(browser, baseUrl, window, { needs: NEEDS });
  const result = { window: window.name, width: window.width, height: window.height, family: null, stills: [], failed: [], absent: [], empty: [], samePicture: [], outside: opened.outside, faults: opened.faults };
  try {
    const layout = await call(opened.page, 'layout');
    result.family = layout.family;
    if (layout.widthPx !== window.width || layout.heightPx !== window.height) throw new Error(`The page lays ${layout.widthPx} x ${layout.heightPx}, not the window's ${window.width} x ${window.height}.`);
    if (!names.families.includes(layout.family)) throw new Error(`The page lays the family "${layout.family}", which ${LAYOUTS} has no name for (${names.families.join(', ')}).`);
    const plan = walkSteps(composed, layout.family, textPcts, only, notInPlan);
    result.absent = plan.absent;
    result.empty = plan.empty;
    // The hand's door to the page's lists; null where the page has no word of them (then no list is turned).
    const door = await wheelDoor(opened.page, await opened.page.context().newCDPSession(opened.page));
    result.listsDoor = door !== null;
    // The canvas's pixels a unit of the layout, as the page lays them: a list's place in a still's line is in them (the file's units by this).
    result.pxPerUnit = door === null ? null : await door.pxPerUnit();
    // The hand's door to the page's focus; null where the page has no word of it (then a still whose file holds a focus fails).
    const keys = await keysDoor(opened.page);
    result.keysDoor = keys !== null;
    const ring = keys === null ? null : ringOf(await keys.pxPerUnit());
    // The stills whose file holds no focus first, before any key; then those with one (tools/lib/walk-list.mjs, focusLast).
    const files = plan.steps.map((step) => layoutFile(step.screen, step.moment, layout.family, step.textPct, names));
    const focusOf = files.map((file) => focusAsks(file));
    const kept = new Map();
    const failed = new Map();
    let textNow = null;
    for (const place of focusLast(focusOf.map((asks) => asks.length > 0))) {
      const step = plan.steps[place];
      const laid = files[place];
      const focusAsked = focusOf[place];
      const faultsBefore = opened.faults.length;
      const began = process.hrtime.bigint();
      // What the walk's hand moved and has not put back: the lists as they stood, and the keys of the focus.
      let stoodLists = null;
      let focus = null;
      // Back, so that the still after this one is not a turned one unsaid: the focus first (the page may move a
      // list after it), then every list to where it stood. Gives the lists left, and where the focus stands.
      const back = async () => {
        const after = focus === null ? null : await focusBack(keys, focus);
        focus = null;
        const left = stoodLists === null ? [] : await putBack(door, { brought: stoodLists, missed: [] });
        stoodLists = null;
        return { left, after };
      };
      try {
        if (textNow !== step.textPct) { await call(opened.page, 'setTextSize', step.textPct); textNow = step.textPct; }
        await call(opened.page, 'openScreen', step.screen, step.moment);
        // The lists the file moves, brought to their places by the wheel before the still and turned back after it.
        const asks = listAsks(laid);
        // The page names its lists only when the screen stands composed: right after openScreen it may wait on
        // its layout's file and name none (src/app/game.ts, lists(): none while the screen waits). The page's own
        // drawing, the one the still is made by, waits for what is pending: drawn once before the lists are read.
        // EVERY still is drawn once here and its lists read (until Dec 12, 2026 only one whose file moves a list
        // or holds a focus): a list its file gives no figure may stand where the moment before left it.
        if (door !== null || focusAsked.length) await call(opened.page, 'renderGame');
        // Every list as it stands before the hand: the focus stepped to a control may move a list the file does not.
        const named = door === null ? [] : await door.lists();
        if (door !== null) stoodLists = named.map((l) => ({ name: l.name, from: l.at }));
        // The lists the file leaves at rest, to their beginning (tools/lib/walk-list.mjs, listRests).
        const rests = listRests(named, asks);
        const layRests = async (byFocus = false) => {
          if (door === null || !rests.length) return [];
          const rest = await bringLists(door, rests);
          if (rest.missed.length) throw new Error(`the wheel did not bring ${rest.missed.map((m) => `the list "${m.name}" back to its beginning, where its file draws it (it stands at ${m.at === null ? 'no place: the page names it no more' : placeWord(m.at)})`).join(', nor ')}`);
          return restLine(rest, byFocus).listsRested ?? [];
        };
        const rested = await layRests();
        const missedWord = (missed) => `the wheel did not bring ${missed.map((m) => `the list "${m.name}" to ${placeWord(m.to)}, the place its file asks (it stands at ${m.at === null ? 'no place: the page names it no more' : placeWord(m.at)})`).join(', nor ')}`;
        let hand = door === null ? { brought: [], stood: [], absent: asks.map((ask) => ask.name), missed: [] } : await bringLists(door, asks);
        if (hand.missed.length) {
          const { left } = await back();
          throw new Error(`${missedWord(hand.missed)}${left.length ? `; and "${left.join('", "')}" did not come back to where it stood` : ''}`);
        }
        let focusHand = null;
        if (focusAsked.length) {
          if (keys === null) throw new Error('its layout file holds a focus, and the page has no word of its focus for the keys to be followed by (window.game.focus, controls, placed)');
          focusHand = await bringFocus(keys, focusAsked);
          if (focusHand.fault !== undefined) throw new Error(focusHand.fault);
          focus = focusHand;
          // The page moves a list to show the control its focus comes to: drawn, then the lists to their file's places again (the file's place stands under the still).
          await call(opened.page, 'renderGame');
          // A list its file gives no figure, moved by the page to show the control: back to its beginning too, and said.
          rested.push(...await layRests(true));
          if (door !== null && asks.length) {
            const again = await bringLists(door, asks);
            if (again.missed.length) throw new Error(`with the focus on "${focusHand.target}", ${missedWord(again.missed)}`);
            // What the record says of the lists: brought where either turn brought it.
            const turned = new Set([...hand.brought, ...again.brought].map((l) => l.name));
            const lines = [...again.brought, ...again.stood];
            hand = { brought: lines.filter((l) => turned.has(l.name)), stood: lines.filter((l) => !turned.has(l.name)), absent: again.absent, missed: [] };
          }
        }
        // The proof under the still: every list the page names stands where its file lays it, or the step fails.
        if (door !== null) {
          const astray = listsAstray(await door.lists(), asks, result.pxPerUnit);
          if (astray.length) throw new Error(`${astray.map((l) => `the list "${l.name}" stands at ${placeWord(l.at)}, and its layout file lays it at ${placeWord(l.to)}`).join('; ')}: the still is not kept`);
        }
        const still = await keepStill(opened.page, `${out}/${stillName(window.name, step.screen, step.moment, step.textPct, names)}`);
        // Read after the draw: the screen that stands under the picture kept.
        const stands = await call(opened.page, 'screen');
        if (stands.id !== step.screen || stands.moment !== step.moment) throw new Error(`"${stands.id}/${stands.moment}" stands, not what was asked for`);
        if (still.width !== window.width || still.height !== window.height) throw new Error(`the picture is ${still.width} x ${still.height}, not the window's ${window.width} x ${window.height}`);
        if (opened.faults.length > faultsBefore) throw new Error(`the page faulted: ${opened.faults.slice(faultsBefore).join('; ')}`);
        if (focusHand !== null) {
          // The ring round the control in focus, read out of the very bytes kept (no picture is asked of the page again).
          const on = await keys.focus();
          if (!focusOn(on, focusHand.target)) throw new Error(`the focus stood on ${on === null ? 'nothing' : `"${on}"`} under the picture, not on "${focusHand.target}" where the keys brought it`);
          const box = await keys.placed(on);
          if (box === null) throw new Error(`the page places no control "${on}", the one in focus under the picture`);
          const sides = ringSides(pngPixels(readFileSync(at(still.file))), box, ring);
          if (!ringShows(sides)) throw new Error(`the still shows no whole ring round "${on}", the control in focus (the ring's gold above it ${sides.top} px, below ${sides.bottom}, left ${sides.left}, right ${sides.right}${box.unseen ? '; the page calls the control unseen at the place its file asks of its list' : ''})`);
        }
        const controls = await call(opened.page, 'controls');
        const fixed = await fixedNow(opened.page);
        const madeUp = madeUpKinds(laid, step.mark === NOT_IN_PLAN);
        const holds = fileHolds(laid);
        const { left, after } = await back();
        if (left.length) throw new Error(`the list "${left.join('", "')}" did not come back to where it stood before the walk's hand turned it`);
        const ms = Number((process.hrtime.bigint() - began) / 1000000n);
        const file = still.file.slice(out.length + 1);
        kept.set(place, { ...step, file, madeUp, fixed, holds, ...handLine(hand), ...(rested.length ? { listsRested: rested } : {}), ...(focusHand === null ? {} : focusLine(focusHand, after)), bytes: still.bytes, sha256: still.sha256, controls: controls.length, controlsEnabled: controls.filter((c) => c.enabled).length, ms });
      } catch (e) {
        failed.set(place, { ...step, why: String(e.message ?? e).split('\n')[0] });
        // What the hand moved goes back all the same; a page that cannot be asked any more is the next step's to say.
        try { await back(); } catch { /* the step has failed already */ }
      }
    }
    // The record keeps the plan's order, whatever order the stills were kept in.
    const places = plan.steps.map((_, place) => place);
    const inPlan = places.filter((place) => kept.has(place));
    // Two moments may truly look the same; a walk where many do has a screen that did not draw. Named, not failed.
    const sameAs = sameAsOf(inPlan.map((place) => kept.get(place)));
    const fileOf = new Map(inPlan.map((place) => [kept.get(place).file, files[place]]));
    inPlan.forEach((place, i) => {
      const line = kept.get(place);
      const { bytes, sha256, controls, controlsEnabled, ms, ...head } = line;
      // One layout under two names (the two files' elements are equal), or two layouts the page draws alike.
      result.stills.push(sameAs[i] === undefined ? line : { ...head, sameAs: sameAs[i], oneLayout: sameElements(files[place], fileOf.get(sameAs[i])), bytes, sha256, controls, controlsEnabled, ms });
      if (sameAs[i] !== undefined) result.samePicture.push({ file: line.file, as: sameAs[i] });
    });
    result.failed = places.filter((place) => failed.has(place)).map((place) => failed.get(place));
    if (textNow !== null && textNow !== names.textPcts[0]) await call(opened.page, 'setTextSize', names.textPcts[0]);
  } finally {
    await opened.close();
  }
  return result;
}

/** The command. @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args) */
export async function main(a = args()) {
  wordsAsked(a);
  const names = layoutNames();
  const composed = composedScreens();
  const counts = composedCounts(composed);
  const plan = againstPlan(composed, planScreens());
  const textPcts = textAsked(a.text, names);
  const only = list(a.screen);
  if (only !== null) {
    const unknown = only.filter((id) => !composed.screens.some((s) => s.id === id));
    if (unknown.length) throw new Error(`There is no folder ${LAYOUTS}/${unknown.join(`, ${LAYOUTS}/`)}: not a composed screen.`);
  }
  const windows = windowsAsked(list(a.window));
  const out = typeof a.out === 'string' ? a.out : OUT;
  console.log(`walk: ${LAYOUTS} holds ${counts.screens} screens, ${counts.moments} moments, ${counts.files} layout files; the plan names ${plan.planned} screens: ${plan.composed.length} composed, ${plan.waiting.length} waiting${plan.waiting.length ? ` (${plan.waiting.join(', ')})` : ''}${plan.unplanned.length ? `; folders that are no screen of the plan: ${plan.unplanned.join(', ')}` : ''}${plan.unplannedMoments.length ? `; ${plan.unplannedMoments.length} moments ${NOT_IN_PLAN}, each walked and marked: ${plan.unplannedMoments.join(', ')}` : ''}`);
  if (composed.unread.length) console.log(`walk: NOTE  ${composed.unread.length} files of the folders have no layout's name and are not walked: ${composed.unread.slice(0, 6).join(', ')}${composed.unread.length > 6 ? ' ...' : ''}`);
  if (a.list) {
    for (const family of names.families) {
      const steps = walkSteps(composed, family, textPcts, only, plan.unplannedMoments);
      console.log(`walk: the ${family} layouts: ${steps.steps.length} stills at text ${textPcts.join(', ')}${steps.absent.length ? `; ${steps.absent.length} moments not composed for it` : ''}${steps.empty.length ? `; folders with no layout: ${steps.empty.join(', ')}` : ''}`);
    }
    for (const s of composed.screens) if (only === null || only.includes(s.id)) console.log(`walk:   ${s.id}: ${s.moments.map((m) => `${m.id}${plan.unplannedMoments.includes(`${s.id}/${m.id}`) ? ` (${NOT_IN_PLAN})` : ''}`).join(', ') || 'no layout'}`);
    return 0;
  }

  ensureBuilt();
  // The sum of the built site the stills are of (tools/lib/dist-sum.mjs): the gate holds it against its own build's.
  const { files, bytes, sha256 } = distSum();
  const dist = { files, bytes, sha256 };
  // Old stills of a whole walk are taken away, so the folder holds this walk alone. A part of a walk (some
  // windows, some screens) leaves the rest and writes its record and its page beside the whole walk's.
  const whole = only === null && a.window === undefined;
  if (whole) rmSync(at(out), { recursive: true, force: true });
  const recordFile = `${out}/${whole ? 'walk' : 'walk-part'}.json`;
  const pageFile = `${out}/${whole ? 'index' : 'index-part'}.html`;
  const site = await serveDist();
  const launched = await launch({ gpu: Boolean(a.gpu) });
  const results = [];
  try {
    for (const window of windows) {
      let result;
      try {
        result = await walkWindow(launched.browser, site.url, window, composed, names, textPcts, only, out, plan.unplannedMoments);
      } catch (e) {
        result = { window: window.name, width: window.width, height: window.height, family: null, stills: [], failed: [{ screen: '(the page)', moment: '', textPct: textPcts[0], why: String(e.message ?? e).split('\n')[0] }], absent: [], empty: [], samePicture: [], outside: [], faults: [] };
      }
      results.push(result);
      const ok = result.failed.length === 0 && result.stills.length > 0 && result.outside.length === 0;
      console.log(`walk: ${ok ? 'PASS' : 'FAIL'}  ${window.name} (${window.width} x ${window.height}, the ${result.family ?? 'unknown'} layouts): ${result.stills.length} stills of ${new Set(result.stills.map((s) => s.screen)).size} screens kept, ${result.failed.length} failed${result.absent.length ? `, ${result.absent.length} moments not composed for it` : ''}${result.samePicture.length ? `, ${result.samePicture.length} stills equal to an earlier one byte for byte` : ''}${result.outside.length ? `, ${result.outside.length} outside addresses asked for` : ''}`);
      for (const f of result.failed) console.log(`walk:   FAIL  ${f.screen}/${f.moment}${f.textPct === names.textPcts[0] ? '' : ` at text ${f.textPct}`}: ${f.why}`);
    }
  } finally {
    await launched.browser.close();
    await site.close();
  }
  const stills = results.reduce((n, r) => n + r.stills.length, 0);
  const failed = results.reduce((n, r) => n + r.failed.length, 0);
  const outside = results.reduce((n, r) => n + r.outside.length, 0);
  const pass = failed === 0 && outside === 0 && results.every((r) => r.stills.length > 0);
  const flat = flatStills(results);
  const stillsAre = stillsWord(flat);
  const madeUp = madeUpCounts(flat);
  const sameAs = sameAsCounts(flat);
  const hand = { ...handCounts(flat), rested: restedCount(flat) };
  const focus = focusCounts(flat);
  const walk = record({ made: mt(), whole, dist, browser: launched.version, drawing: launched.drawing, layouts: LAYOUTS, counts, plan, textPcts, only, pass, stillsKept: stills, failed, stillsAre, madeUp, sameAs, hand, focus, stills: flat, windows: results });
  writeJson(recordFile, walk);
  writeFileSync(at(pageFile), contactSheet(walk));
  console.log(`walk: ${stillsAre}; made-up kinds read from the layout files: ${Object.entries(madeUp.kinds).map(([kind, n]) => `${kind} ${n}`).join(', ')}; none named ${madeUp.none}`);
  console.log(`walk: ${sameAs.stills} stills equal an earlier still of their window and text size byte for byte; of them the layout file holds ${Object.entries(sameAs.ofThemHolding).map(([kind, n]) => `${kind} in ${n}`).join(', ')}; ${sameAs.oneLayout} are one layout under two names, ${sameAs.nothingOfItsOwn} show nothing of their own (the still or the one it equals holding one), ${sameAs.noCauseRead} with no cause read (in all stills: ${Object.entries(sameAs.holding).map(([kind, n]) => `${kind} in ${n}`).join(', ')})`);
  console.log(`walk: the walk's hand stood a list at the place its layout file asks in ${hand.brought} stills; in ${hand.absent} the file moves a list the page does not name; in ${hand.rested} it turned a list its file gives no figure back to its beginning`);
  console.log(`walk: the walk's keys stood the focus on the control its layout file names in ${focus.set} stills, the ring shown round it in each (${focus.stepped} stepped to by Tab or Shift+Tab, ${focus.byPage} the page's own where the file names no control the keys may come to); in ${focus.under} the file's focus names a thing that takes no press under the picture, as the file allows; after ${focus.left} the focus did not stand as before the keys`);
  console.log(`walk: ${pass ? 'PASS' : 'FAIL'}  ${stills} stills of ${new Set(results.flatMap((r) => r.stills.map((s) => s.screen))).size} of the ${counts.screens} composed screens in ${results.length} windows, ${failed} failed; record: ${recordFile}; every still on one page: ${pageFile}`);
  return pass ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/walk.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`walk: ${e.message ?? e}`);
    process.exit(1);
  });
}
