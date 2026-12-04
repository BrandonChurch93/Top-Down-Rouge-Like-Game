// The tests of game-plan/PACKS.md section 12 that prove what holds across the pages: a run in flight, the
// fault of paid and not bought, restore, the dimmed controls, a pack's things elsewhere, the save, the
// list's limits and the sample list. Each carries the plan's name.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { bindDoor } from '../../src/packs/bind';
import { KEEP_KEY, memoryKeep, storageKeep } from '../../src/packs/keep';
import type { PackList } from '../../src/packs/list';
import { checkPackList, packListLimits, planSamples } from '../../src/packs/list-check.mjs';
import realList from '../../src/packs/pack-list.json';
import samples from '../../src/packs/sample-list.json';
import { createTestStore, sampleList } from '../../src/packs/test-adapter';
import { baseThings, listedThings, packThings, storeSells, wears } from '../../src/packs/things';
import { CONTROL, RESTORE_ANSWERS } from '../../src/packs/view';
import type { ListView, PageView } from '../../src/packs/view';
import catalogue from '../../src/data/catalogue.json';
import { KINDS, kindKey } from '../../src/packs/list';
import { words } from '../../src/ui/words';
import { A, B, HERE, LONG, SHAPES, TEXT_PCTS, allWords, carried, composedFor, controls, laid, launched, named, pack, phone, plain, toList, toPack } from './helpers';
import type { Phone } from './helpers';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

const ROOT = join(import.meta.dirname, '..', '..');
/** Let what was asked of the store come back as far as it can. */
const turn = (): Promise<void> => new Promise((done) => setTimeout(done));
const page = (p: Phone): PageView => p.pages.view() as PageView;
const list = (p: Phone): ListView => p.pages.view() as ListView;
const count = (calls: string[], call: string): number => calls.filter((c) => c === call || c.startsWith(`${call} `)).length;
const added = (id: string) => ({ key: 'menu.packs.added', vars: { pack: pack(id).name } });
const removed = (id: string) => ({ key: 'menu.packs.removed', vars: { pack: pack(id).name } });
const groups = (catalogue as unknown as { groups: Record<string, { order: string[] }> }).groups;
const ofGroup = (name: string): string[] => groups[`Store and Outfitter / ${name}`]!.order;

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== 'layouts') out.push(...sources(p)); } else if (/\.(ts|mjs|json|html)$/.test(name)) out.push(p);
  }
  return out;
}

describe('a run in flight, and the fault the baselines share', () => {
  it('packs_run_in_flight_keeps_its_owned_set: both ways', async () => {
    // First: a pack becomes owned while a run is in flight.
    const p = await launched();
    await toPack(p, A);
    p.store.next('pending');
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    p.pages.back();
    p.pages.back();
    const began = [...p.pages.runStarts()];
    expect(began).toEqual(pack(B).gives);
    p.store.approve(A);
    await turn();
    await p.pages.returned();
    expect(p.pages.owned.runThings()).toEqual(began); // the run goes on with what it began with
    expect(p.pages.takeNotices()).toEqual([]); // no notice over the run or over a pause
    expect(p.pages.screen()).toBeNull();
    for (const thing of pack(A).gives) expect(p.pages.ownedThings()).toContain(thing); // the menus hold the pack at once
    p.pages.runEnds();
    expect(p.pages.takeNotices()).toEqual([added(A)]); // on the first menu screen after the run
    expect(p.pages.takeNotices()).toEqual([]); // once
    expect(p.pages.runStarts()).toEqual([...pack(A).gives, ...pack(B).gives]); // the next run has the pack's things
    p.pages.runEnds();

    // Second: a pack is taken away while a run is in flight.
    const lion = pack(B).gives[1]!;
    const base = ofGroup('Armour')[0]!;
    const kept = [...p.pages.runStarts()];
    expect(wears(lion, base, sampleList, kept)).toBe(lion);
    p.store.refund(B);
    await p.pages.returned();
    expect(p.pages.owned.runThings()).toEqual(kept); // the run keeps what it began with to its end
    expect(wears(lion, base, sampleList, p.pages.owned.runThings()!)).toBe(lion);
    expect(p.pages.takeNotices()).toEqual([]);
    p.pages.runEnds();
    expect(p.pages.takeNotices()).toEqual([removed(B)]); // the notice of state 10 on the first menu screen after the run
    const next = p.pages.runStarts();
    expect(next).toEqual(pack(A).gives);
    expect(wears(lion, base, sampleList, next)).toBe(base); // the next run wears the base thing
  });

  it('packs_paid_is_never_shown_as_not_bought: paid, closed before the grant, Owned at the next launch with no press', async () => {
    const first = await launched();
    await toPack(first, A);
    first.store.next('paid');
    first.pages.act(CONTROL.buy);
    await turn();
    // The store's record holds the purchase as paid; the game is closed before any answer reached it.
    expect(first.store.record().owned).toContain(A);
    expect(first.pages.owned.owns(A)).toBe(false);
    expect(first.keep.read()?.owned).toEqual([B]);
    first.store.closeGame();

    const p = phone(first.store, first.keep);
    await p.pages.launch();
    expect(p.store.calls.slice(-3)).toEqual(['listen', 'owned', `finish ${A}`]); // no press: the launch's own read
    expect(p.pages.owned.owns(A)).toBe(true);
    for (const thing of pack(A).gives) expect(p.pages.ownedThings()).toContain(thing);
    expect(p.store.record().unfinished).toEqual([]);
    await toList(p);
    expect(list(p).cards.find((c) => c.pack.id === A)!.place).toEqual({ kind: 'owned' });
    await toPack(p, A);
    expect(page(p).action).toEqual({ kind: 'owned' });
    for (const shape of SHAPES) {
      const file = await laid(p, shape.family);
      expect(controls(file)[CONTROL.buy]).toBeUndefined();
      expect(named(file, 'price')).toBeNull();
      expect(allWords(file)).toContain(words('menu.packs.owned'));
    }
    // The price button is never shown for a pack the store's record holds as owned, whatever else stands.
    for (const script of [() => p.store.network(false), () => p.store.payments(false), () => p.store.products(false)]) {
      script();
      p.pages.act(CONTROL.tryAgain);
      await p.pages.returned();
      await p.pages.settled();
      expect(page(p).action).toEqual({ kind: 'owned' });
    }
  });
});

describe('restore (PACKS.md section 7)', () => {
  it('packs_restore_only_on_press: the restore call is made only by a press on one of the two controls', async () => {
    const p = await launched();
    await p.pages.returned();
    p.pages.runStarts();
    await p.pages.returned();
    p.pages.runEnds();
    await toPack(p, A);
    p.store.next('cancelled', 'failed', 'pending');
    for (let i = 0; i < 3; i++) { p.pages.act(CONTROL.buy); await p.pages.settled(); }
    p.pages.act(CONTROL.thing(pack(A).gives[2]!));
    p.pages.back();
    p.store.network(false);
    await toPack(p, LONG);
    p.pages.act(CONTROL.tryAgain);
    await p.pages.settled();
    p.store.network(true);
    p.pages.back();
    p.pages.restoreRow(HERE);
    p.pages.door(HERE);
    expect(count(p.store.calls, 'restore')).toBe(0);
    expect(p.pages.act(CONTROL.restore)).toBe(true); // the control at the list's foot
    await p.pages.settled();
    expect(count(p.store.calls, 'restore')).toBe(1);
    await p.pages.pressRestoreRow(HERE); // the Settings row
    expect(count(p.store.calls, 'restore')).toBe(2);
  });

  it('packs_restore_three_answers: each of the three answers shows in its case, at the list\'s foot and in the tooltip over the Settings row', async () => {
    const cases = [
      { key: 'menu.packs.restored', owned: [B], network: true, moment: 'restore_restored' },
      { key: 'menu.packs.restore_none', owned: [], network: true, moment: null },
      { key: 'menu.packs.restore_failed', owned: [B], network: false, moment: 'restore_failed' },
    ] as const;
    expect(cases.map((c) => c.key)).toEqual(RESTORE_ANSWERS);
    for (const c of cases) {
      const p = await launched({ prices: samples.store.prices, owned: [...c.owned] });
      await toList(p);
      expect(list(p).restoreAnswer).toBeNull();
      p.store.network(c.network);
      p.pages.act(CONTROL.restore);
      await p.pages.settled();
      expect(list(p).restoreAnswer).toBe(c.key);
      for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
        const file = await laid(p, shape.family, pct);
        // The answer stands as a line in the foot's row (at the larger Text sizes the failed answer has a row of its own): the composed line.
        const line = named(file, 'restore answer')!;
        expect(line.text_key, `${c.key} ${shape.family} ${pct}`).toBe(c.key);
        expect(line).toEqual(named(carried('packs', `restore_${c.key.split('.').pop()!.replace('restore_', '')}`, shape.family, pct), 'restore answer'));
        if (c.moment !== null) expect(plain(file)).toEqual(plain(carried('packs', c.moment, shape.family, pct)));
        expect(allWords(file)).toContain(words(c.key));
      }
      // It stays until the list is left or the button is pressed again.
      p.pages.act(CONTROL.card(A));
      p.pages.back();
      expect(list(p).restoreAnswer).toBe(c.key);
      p.pages.back();
      await toList(p);
      expect(list(p).restoreAnswer).toBeNull();
      // In Settings the answer stands in the tooltip over the row.
      expect(p.pages.restoreRow(HERE).answer).toBeNull();
      await p.pages.pressRestoreRow(HERE);
      expect(p.pages.restoreRow(HERE)).toEqual({ textKey: 'menu.settings.restore', dim: false, answer: c.key });
      p.pages.leftSettings();
      expect(p.pages.restoreRow(HERE).answer).toBeNull();
    }
    // The store not reached and a restore that failed stand together on the list: both are shown.
    const p = await launched();
    p.store.network(false);
    await toList(p);
    p.pages.act(CONTROL.restore);
    await p.pages.settled();
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      const shownWords = allWords(await laid(p, shape.family, pct));
      expect(shownWords).toContain(words('menu.packs.unreachable'));
      expect(shownWords).toContain(words('menu.packs.restore_failed'));
    }
  });

  it('packs_controls_dimmed_where_ruled: the Settings row while a restore runs, from Pause and in the second tab; the door in the second tab', async () => {
    const p = await launched();
    expect(p.pages.restoreRow(HERE).dim).toBe(false);
    // While a restore runs the row is dimmed and takes no second press.
    p.store.hold('restore');
    const running = p.pages.pressRestoreRow(HERE);
    await turn();
    expect(p.pages.restoreRow(HERE).dim).toBe(true);
    await p.pages.pressRestoreRow(HERE);
    expect(count(p.store.calls, 'restore')).toBe(1);
    // The list's own button takes none either while it runs.
    p.pages.open();
    expect(p.pages.act(CONTROL.restore)).toBe(false);
    for (const shape of SHAPES) {
      const file = await laid(p, shape.family);
      expect(controls(file)[CONTROL.restore]).toBe(false);
      expect(composedFor(file, shape).controls.find((c) => c.id === CONTROL.restore)?.enabled).toBe(false);
    }
    p.pages.back();
    p.store.release('restore');
    await running;
    expect(count(p.store.calls, 'restore')).toBe(1);
    expect(p.pages.restoreRow(HERE).dim).toBe(false);
    // From Pause, and in the read-only second tab: dimmed, and a press calls nothing.
    for (const where of [{ fromPause: true, secondTab: false }, { fromPause: false, secondTab: true }, { fromPause: true, secondTab: true }]) {
      expect(p.pages.restoreRow(where).dim).toBe(true);
      await p.pages.pressRestoreRow(where);
    }
    expect(count(p.store.calls, 'restore')).toBe(1);
    // The door is disabled in the read-only second tab, as the composed Main of that tab shows it.
    const door = p.pages.door({ fromPause: false, secondTab: true });
    expect(door.enabled).toBe(false);
    expect(p.pages.door(HERE).enabled).toBe(true);
    for (const shape of SHAPES) {
      const file = carried('main_menu', 'packs_second_tab', shape.family);
      expect(named(file, 'door PACKS')!.state).toBe('disabled');
      bindDoor(file.elements, door);
      expect(composedFor(file, shape).controls.find((c) => c.id === door.textKey)?.enabled).toBe(false);
      const plainMain = carried('main_menu', 'packs_saved', shape.family);
      bindDoor(plainMain.elements, door);
      expect(composedFor(plainMain, shape).controls.find((c) => c.id === door.textKey)?.enabled).toBe(false);
    }
  });
});

/** A list for the rules on things: one pack that gives the last thing of each kind of the catalogue, so that base things stand before it. */
const lastOf = (name: string): string => ofGroup(name).at(-1)!;
const KIND_GROUPS = ['Weapons', 'Armour', 'Dyes', 'Banners', 'Card Frames', 'Horse Cloth'];
const fixture: PackList = { packs: [{ id: 'fixture', appleId: 'fixture.pack', googleId: 'fixture.pack', name: 'Fixture pack', line: 'A pack of the tests.', picture: 'art/cache/LA1.webp', gives: KIND_GROUPS.map(lastOf), order: 1 }] };

describe('a pack\'s things elsewhere, and the save (PACKS.md sections 8 and 9)', () => {
  it('packs_things_only_on_pack_pages_until_owned: a thing of a pack that is not owned shows nowhere but on the pack pages, and the Store never sells it', async () => {
    const store = createTestStore({ prices: { fixture: '$0.00' }, owned: [] }, fixture);
    const p = phone(store, memoryKeep(), fixture);
    await p.pages.launch();
    expect(p.pages.ownedThings()).toEqual([]);
    expect(p.pages.runStarts()).toEqual([]); // never met inside a run
    p.pages.runEnds();
    for (const group of KIND_GROUPS) {
      const all = ofGroup(group);
      const thing = lastOf(group);
      // The Store, the Outfitter, the Loadout, the Stable and the Codex list a kind by this rule.
      expect(listedThings(all, fixture, p.pages.ownedThings())).toEqual(all.filter((t) => t !== thing));
      expect(storeSells(thing, fixture)).toBe(false);
      expect(storeSells(all[0]!, fixture)).toBe(true);
    }
    // On the pack's page every thing shows, with its name and its kind.
    await toPack(p, 'fixture');
    for (const shape of SHAPES) {
      const tiles = named(await laid(p, shape.family), 'contents')!.children!;
      expect(tiles.map((t) => t.control)).toEqual(fixture.packs[0]!.gives.map((t) => CONTROL.thing(t)));
      expect(tiles.map((t) => t.children!.find((c) => c.text_key !== undefined)!.text_key)).toEqual(fixture.packs[0]!.gives.map((t) => kindKey(t)));
    }
    // Owned: each thing stands with its kind, after the base things; the Store still never sells it.
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    for (const group of KIND_GROUPS) {
      const all = ofGroup(group);
      const listed = listedThings(all, fixture, p.pages.ownedThings());
      expect(listed.at(-1)).toBe(lastOf(group));
      expect([...listed].sort()).toEqual([...all].sort());
      expect(storeSells(lastOf(group), fixture)).toBe(false);
    }
  });

  it('packs_base_counts_ignore_pack_things: no count, total, achievement or lock of the base game changes with a pack owned or not', () => {
    for (const group of KIND_GROUPS) {
      const all = ofGroup(group);
      const base = baseThings(all, fixture);
      expect(base).toEqual(all.filter((t) => t !== lastOf(group)));
      expect(base).toHaveLength(all.length - 1);
      // What is counted takes no owned set at all: it is the same with the pack owned or not.
      expect(baseThings.length).toBe(2);
      for (const owned of [[], fixture.packs[0]!.gives]) expect(listedThings(all, fixture, owned).filter((t) => !packThings(fixture).has(t))).toEqual(base);
    }
    // With the real list, which holds no pack, every thing is a base thing.
    for (const group of KIND_GROUPS) expect(baseThings(ofGroup(group), realList)).toEqual(ofGroup(group));
  });

  it('packs_owned_is_not_in_the_save: neither the save nor the export code holds what is owned', async () => {
    // What is owned is written to one record of its own on the phone, under its own key, and nowhere else.
    const written: Record<string, string> = {};
    const storage = { getItem: (k: string) => written[k] ?? null, setItem: (k: string, v: string) => { written[k] = v; } };
    const p = phone(createTestStore(), storageKeep(storage));
    await p.pages.launch();
    await toPack(p, A);
    p.pages.act(CONTROL.buy);
    await p.pages.settled();
    expect(Object.keys(written)).toEqual([KEEP_KEY]);
    expect(JSON.parse(written[KEEP_KEY]!)).toEqual({ owned: [B, A], waiting: [] });
    // The module `packs` reaches the save nowhere: none of its files names the save's module, and the save's module names no pack.
    for (const file of sources(join(ROOT, 'src', 'packs'))) {
      expect(readFileSync(file, 'utf8'), relative(ROOT, file)).not.toMatch(/from '[^']*app\/(store|save)[^']*'/);
    }
    const save = readFileSync(join(ROOT, 'src', 'app', 'store.ts'), 'utf8');
    expect(save).not.toMatch(/packs|PurchaseService|doorways/);
    // The save and the export code, where they stand (src/app/save/, named by the save's agent, Dec 3, 2026, 1:52 AM MT):
    // no file of theirs names the packs, the purchases, the record of what is owned or a pack of either list.
    // (The save's own verb `pack`, which packs a record into its text, is no pack of the store; its
    // `purchases` are the things bought with gold in the game's own Store, GAME-PLAN-settings.md l.340.)
    const saveFolder = join(ROOT, 'src', 'app', 'save');
    const saveFiles = existsSync(saveFolder) ? sources(saveFolder) : [];
    expect(saveFiles.length).toBeGreaterThan(0);
    const ids = [...fixture.packs, ...createTestStore().list.packs].map((k) => k.id);
    for (const file of saveFiles) {
      const text = readFileSync(file, 'utf8');
      expect(text, relative(ROOT, file)).not.toMatch(/\bpacks\b|packs\/|pack-pages|PurchaseService/i);
      for (const word of [KEEP_KEY, ...ids]) expect(text.includes(word), `${relative(ROOT, file)} names ${word}`).toBe(false);
    }
  });

  it('packs_worn_thing_falls_back: a save that names a pack thing as worn wears the base thing where the pack is not owned, and keeps the choice', () => {
    const save = Object.freeze({ armour: lastOf('Armour'), banner: ofGroup('Banners')[1]! });
    const base = { armour: ofGroup('Armour')[0]!, banner: ofGroup('Banners')[0]! };
    const before = JSON.stringify(save);
    expect(wears(save.armour, base.armour, fixture, [])).toBe(base.armour); // not owned: the base thing
    expect(wears(save.armour, base.armour, fixture, fixture.packs[0]!.gives)).toBe(save.armour); // owned again: the choice
    expect(wears(save.banner, base.banner, fixture, [])).toBe(save.banner); // a base thing is worn as chosen
    expect(JSON.stringify(save)).toBe(before); // the save keeps the choice
  });
});

describe('the pack list and the sample list (PACKS.md section 10)', () => {
  const good = { id: 'p', appleId: 'dusk.pack_1', googleId: 'dusk.pack_1', name: 'A pack', line: 'One line.', picture: 'art/cache/LA1.webp', gives: [ofGroup('Weapons')[0]!], order: 1 };
  const faults = (change: Record<string, unknown>): string[] => checkPackList({ packs: [{ ...good, ...change }] });

  it('packs_list_file_limits: the build fails on a name outside its limits, a line over its limit, a product id outside a store\'s characters or a catalogue id that does not exist', async () => {
    const limits = packListLimits();
    expect(faults({})).toEqual([]);
    expect(faults({ name: 'x'.repeat(limits.nameMin) })).toEqual([]);
    expect(faults({ name: 'x'.repeat(limits.nameMax) })).toEqual([]);
    expect(faults({ line: 'x'.repeat(limits.lineMax) })).toEqual([]);
    expect(faults({ name: 'x'.repeat(limits.nameMin - 1) })).toHaveLength(1);
    expect(faults({ name: 'x'.repeat(limits.nameMax + 1) })).toHaveLength(1);
    expect(faults({ line: 'x'.repeat(limits.lineMax + 1) })).toHaveLength(1);
    for (const appleId of ['dusk pack', 'dusk/pack', 'dusk:pack', 'x'.repeat(limits.appleIdMax + 1)]) expect(faults({ appleId }), appleId).toHaveLength(1);
    expect(faults({ appleId: 'Dusk-Pack.1_a' })).toEqual([]);
    for (const googleId of ['Dusk.pack', 'dusk-pack', '_dusk', '.dusk', 'dusk pack']) expect(faults({ googleId }), googleId).toHaveLength(1);
    expect(faults({ googleId: '1dusk.pack_a' })).toEqual([]);
    expect(faults({ gives: ['no_such_thing'] })).toHaveLength(1);
    expect(faults({ gives: [] })).toHaveLength(1);
    // The two lists of the repo hold, and the sample list is the plan's own table.
    expect(checkPackList(realList)).toEqual([]);
    expect(checkPackList(samples)).toEqual([]);
    // The build stops on a list with a fault, before anything is made.
    const { checkedLists } = await import('../../src/packs/build/build.mjs');
    expect(() => checkedLists([{ name: 'a list of the test', list: { packs: [{ ...good, name: 'x' }] } }])).toThrow(/the name has/);
    expect(() => checkedLists()).not.toThrow();
  });

  it('packs_sample_list_only_with_test_adapter: no build with the store adapter holds the sample list', () => {
    // The samples are the plan's: three, named and worded as its table, with its price strings and its one owned sample.
    const plan = planSamples();
    expect(samples.packs.map((s) => [s.name, s.line])).toEqual(plan.map((s: { name: string; line: string }) => [s.name, s.line]));
    for (const [i, s] of plan.entries()) {
      const sample = samples.packs[i]!;
      expect(samples.store.owned.includes(sample.id)).toBe(s.owned);
      if (s.price !== null) expect((samples.store.prices as Record<string, string>)[sample.id]).toBe(s.price);
      expect(sample.sample).toBe(true);
    }
    const kinds = (id: string): string[] => pack(id).gives.map((t) => kindKey(t)!).sort();
    expect(kinds(A)).toEqual([...KINDS].sort()); // six things, one of each kind the Store sells
    expect(kinds(LONG)).toEqual([...KINDS, ...KINDS].sort()); // twelve things, two of each kind
    expect(pack(B).gives.length).toBeLessThan(pack(A).gives.length);
    // Only the test adapter loads the sample list, and only the proof build's entry loads the test adapter.
    const files = sources(join(ROOT, 'src'));
    const naming = (what: RegExp): string[] => files.filter((f) => what.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f)).sort();
    expect(naming(/from '[^']*sample-list\.json'/)).toEqual(['src/packs/test-adapter.ts']);
    expect(naming(/from '[^']*test-adapter'/)).toEqual(['src/packs/proof-entry.ts']);
    // The pack list of the store builds holds no sample.
    const text = readFileSync(join(ROOT, 'src', 'packs', 'pack-list.json'), 'utf8');
    for (const s of samples.packs) for (const word of [s.id, s.name, s.appleId]) expect(text).not.toContain(word);
    expect(realList.packs.some((p: { sample?: boolean }) => p.sample === true)).toBe(false);
    // On the proof build (`npm run packs` names its folder): the sample list is in it with the test adapter, and no plugin is.
    const dist = process.env.DK_PACKS_DIST;
    if (dist !== undefined && dist !== '') {
      const modules = JSON.parse(readFileSync(join(isAbsolute(dist) ? dist : join(ROOT, dist), 'modules.json'), 'utf8')) as { packs: string; inOutput: string[]; read: string[] };
      expect(modules.packs).toBe('on');
      for (const id of ['src/packs/sample-list.json', 'src/packs/test-adapter.ts', 'src/packs/proof-entry.ts', 'src/packs/pages.ts']) expect(modules.inOutput).toContain(id);
      expect(modules.read.filter((id) => /native-purchases|purchases-capacitor/.test(id))).toEqual([]);
      expect(modules.read).not.toContain('src/app/doorways/pack-pages.ts'); // the seam's empty half is not in a build with packs on
    }
  });
});
