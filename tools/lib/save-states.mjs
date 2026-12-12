// The five ruled faults of the save, judged from what a page shows (row O2898; the lead's tb180, tb182, tb194).
// tools/save-states.mjs rides the built page and hands a READING here; this file opens no page, calls no
// git and reads no file: it holds what each of the five asks, by the words of the plan, and says MET, FAULT
// or NOT READ for each. tests/tools/save-states.test.ts holds it.
//
// THE FIVE (named as the lead ruled them, Dec 10, 2026):
//   1a  a second tab reads only: the Settings' Save group shows the other-tab notice, not a saved mark
//   1b  the tab that lost the claim in a ride is told so on the Pause it is put on
//   2a  the store refused or full: the Settings' Save group says so and offers Retry save
//   2b  the cannot-save notice stays on every screen but live play
//   3a  the stored progress changed while the page could not save: Retry does not overwrite it, and the
//       page says or offers something a player can see
//
// PICK (tb194 (3), "Your picks inside each are yours"): 3a is judged by what MOVES. The plan asks to "offer
// export of temporary progress or return to the existing saved profile" (game-plan/GAME-PLAN-exact-rules.md
// l.131) and names no control for the return, so no name is asked here: the cell is MET when the Retry on the
// changed store lays a control of the save that the page did not lay before the press, or moves a shown
// line, with the store kept as the other tab wrote it. What moved is printed, so a reader judges the words.
// PICK (game-plan/GAME-PLAN-exact-rules.md l.129, "Other tabs show"): 1b asks only the showing. Whether RESUME may ride on at all on a tab that lost the claim is the
// lead's read: the ticks are printed and judged by no one here.

/** The keys of src/data/text.json whose words the reading looks for. No word of the game is typed in this file. */
export const TEXT_KEYS = Object.freeze({ otherTab: 'menu.save.other_tab', cannotSave: 'menu.save.cannot_save', savedOk: 'menu.settings.save_ok' });
/** The head line of the Settings' Save group: the rider knows by it that the group is open. */
export const GROUP_HEAD_KEY = 'menu.settings.save_status';

/** The words of TEXT_KEYS in a table of the game's text (src/data/text.json as parsed), each found under its key once. */
export function wordsOf(table) {
  const find = (key) => {
    const found = [];
    const walk = (o) => { if (o === null || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (k === key && typeof v === 'string') found.push(v); else walk(v); } };
    walk(table);
    if (found.length !== 1) throw new Error(`save-states: the text table holds ${key} ${found.length} times, not once`);
    return found[0];
  };
  return { ...Object.fromEntries(Object.entries(TEXT_KEYS).map(([name, key]) => [name, find(key)])), groupHead: find(GROUP_HEAD_KEY) };
}

/** The controls of the game the rider presses and the judge asks, by their names in the page. */
export const CONTROLS = Object.freeze({
  takeOver: 'menu.save.take_over', retry: 'menu.save.retry', exportCode: 'menu.save.export_btn', save: 'menu.save.',
  titleRide: 'menu.title.ride', titleMain: 'menu.title.main_menu', resultMain: 'run.result.main_menu', levelSelect: 'level_select',
  road: ['level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.ride_out'], settings: 'settings', groupSave: 'menu.settings.group_save',
  store: 'menu.main.store', resume: 'run.pause.resume', pause: 'pause',
});

/** The five, each with the plan's words that ask it (the test reads each quote in its file). */
export const SAVE_STATES = Object.freeze([
  { id: '1a', name: 'a tab that reads only: the notice in the Settings\' Save group', plan: 'game-plan/GAME-PLAN-settings.md', words: 'read-only notice' },
  { id: '1b', name: 'the tab that lost the claim in a ride is told on its Pause', plan: 'game-plan/GAME-PLAN-exact-rules.md', words: 'Losing the claim pauses the run' },
  { id: '2a', name: 'the store refused or full: the Settings\' Save group says so, with Retry save', plan: 'game-plan/GAME-PLAN-settings.md', words: 'with `Retry save`' },
  { id: '2b', name: 'the cannot-save notice on every screen but live play', plan: 'game-plan/GAME-PLAN-exact-rules.md', words: 'stays while the condition holds' },
  { id: '3a', name: 'the stored progress changed while the page could not save', plan: 'game-plan/GAME-PLAN-exact-rules.md', words: 'return to the existing saved profile' },
]);

/** The screens of 2b: where the notice is asked, and the one where it must not be. */
export const SCREENS_2B = Object.freeze({ asked: ['title', 'main', 'pause', 'victory', 'map', 'store', 'settings'], clear: ['live'] });

export const MET = 'MET', FAULT = 'FAULT', NOT_READ = 'NOT READ';

const shows = (look, word) => look.texts.some((t) => t.includes(word));
/** A control laid and live: the rider writes a dead one as `id(off)` or `id(shut)`. */
const offers = (look, id) => look.controls.includes(id);
const isLook = (look) => look !== null && typeof look === 'object' && Array.isArray(look.texts) && Array.isArray(look.controls);
const cell = (id, state, says) => ({ id, state, says });
const lacks = (id, what) => cell(id, NOT_READ, `${what} was not reached`);

/**
 * The five cells of a reading.
 * @param {any} r `{ words: { otherTab, cannotSave, savedOk }, tab: { settings, lost, resume: { live, pressed, tickBefore, tickAfter, pausedAfter, noticeAfter } }, refused: { title, live, pause, victory, main, map, store, settings }, full: { settings }, changed: { before, after, asWritten } }`;
 *   every screen is a look `{ laid, texts, controls }` or null where the rider did not reach it
 * @returns {{ id: string, state: string, says: string }[]}
 */
export function judge(r) {
  const w = r?.words ?? {};
  for (const k of Object.keys(TEXT_KEYS)) if (typeof w[k] !== 'string' || w[k].length === 0) throw new Error(`save-states: the reading holds no word for ${TEXT_KEYS[k]}`);
  const out = [];

  // 1a
  const s1 = r.tab?.settings ?? null;
  if (!isLook(s1)) out.push(lacks('1a', 'the Settings\' Save group of the second tab'));
  else {
    const notice = shows(s1, w.otherTab), mark = shows(s1, w.savedOk), take = offers(s1, CONTROLS.takeOver);
    out.push(cell('1a', notice && !mark ? MET : FAULT, `on ${s1.laid}: the notice ${notice ? 'shown' : 'NOT shown'}, the saved mark ${mark ? 'SHOWN' : 'not shown'}, Take over ${take ? 'offered there' : 'not offered there'}`));
  }

  // 1b
  const lost = r.tab?.lost ?? null;
  if (!isLook(lost)) out.push(lacks('1b', 'the old tab after the take over'));
  else {
    const notice = shows(lost, w.otherTab), take = offers(lost, CONTROLS.takeOver), res = r.tab.resume ?? null;
    const ride = res === null ? 'RESUME not pressed' : `RESUME ${res.live ? 'live' : 'dead or not laid'}, ${res.pressed ? 'pressed' : 'not pressed'}: tick ${res.tickBefore} then ${res.tickAfter}, ${res.pausedAfter ? 'paused' : 'riding'} after, the notice ${res.noticeAfter ? 'shown' : 'NOT shown'} after the press`;
    out.push(cell('1b', notice ? MET : FAULT, `on ${lost.laid}: the notice ${notice ? 'shown' : 'NOT shown'}, Take over ${take ? 'offered' : 'not offered'}; ${ride}`));
  }

  // 2a
  const places = [['refused', r.refused?.settings ?? null], ['full', r.full?.settings ?? null]];
  if (places.some(([, look]) => !isLook(look))) out.push(lacks('2a', `the Settings' Save group with the store ${places.filter(([, look]) => !isLook(look)).map(([n]) => n).join(' and ')}`));
  else {
    const read = places.map(([n, look]) => ({ n, laid: look.laid, says: shows(look, w.cannotSave), retry: offers(look, CONTROLS.retry), mark: shows(look, w.savedOk) }));
    out.push(cell('2a', read.every((p) => p.says && p.retry && !p.mark) ? MET : FAULT,
      read.map((p) => `${p.n} (${p.laid}): the words ${p.says ? 'shown' : 'NOT shown'}, Retry save ${p.retry ? 'offered' : 'NOT offered'}, the saved mark ${p.mark ? 'SHOWN' : 'not shown'}`).join('; ')));
  }

  // 2b
  const all = [...SCREENS_2B.asked, ...SCREENS_2B.clear];
  const missing = all.filter((n) => !isLook(r.refused?.[n] ?? null));
  if (missing.length > 0) out.push(lacks('2b', `with the store refused: ${missing.join(', ')}`));
  else {
    const without = SCREENS_2B.asked.filter((n) => !shows(r.refused[n], w.cannotSave));
    const over = SCREENS_2B.clear.filter((n) => shows(r.refused[n], w.cannotSave));
    out.push(cell('2b', without.length === 0 && over.length === 0 ? MET : FAULT,
      `the notice on ${SCREENS_2B.asked.filter((n) => !without.includes(n)).join(', ') || 'no screen'}; NOT on ${without.join(', ') || 'none of the asked'}; over live play: ${over.length > 0 ? 'SHOWN' : 'not shown'}`));
  }

  // 3a
  const c = r.changed ?? null;
  if (c === null || !isLook(c.before) || !isLook(c.after) || typeof c.asWritten !== 'boolean') out.push(lacks('3a', 'the Retry on the changed store'));
  else {
    const save = (look) => look.controls.filter((id) => id.startsWith(CONTROLS.save));
    const newOffers = save(c.after).filter((id) => !save(c.before).includes(id));
    const newLines = c.after.texts.filter((t) => !c.before.texts.includes(t));
    const goneLines = c.before.texts.filter((t) => !c.after.texts.includes(t));
    const moved = newOffers.length > 0 || newLines.length > 0 || goneLines.length > 0;
    out.push(cell('3a', c.asWritten && moved ? MET : FAULT,
      `after Retry the store is ${c.asWritten ? 'as the other tab wrote it' : 'NOT as the other tab wrote it'}; new controls of the save: ${newOffers.join(', ') || 'none'}; lines new on the page: ${newLines.length > 0 ? JSON.stringify(newLines) : 'none'}; lines gone: ${goneLines.length > 0 ? JSON.stringify(goneLines) : 'none'}`));
  }
  return out;
}

/** The lines the tool prints for a judged reading, and its last line. */
export function report(cells) {
  const lines = cells.map((c) => `save-states: ${c.id} ${c.state}: ${SAVE_STATES.find((s) => s.id === c.id).name}: ${c.says}`);
  const n = (state) => cells.filter((c) => c.state === state).length;
  const end = n(NOT_READ) > 0 ? `save-states: NOT READ: ${n(NOT_READ)} of ${cells.length} not reached; ${n(MET)} met, ${n(FAULT)} at fault`
    : n(FAULT) > 0 ? `save-states: FAULT: ${n(FAULT)} of ${cells.length} at fault (${cells.filter((c) => c.state === FAULT).map((c) => c.id).join(', ')}); ${n(MET)} met`
      : `save-states: MET: all ${cells.length}`;
  return { lines: [...lines, end], code: n(NOT_READ) > 0 ? 2 : n(FAULT) > 0 ? 1 : 0 };
}
