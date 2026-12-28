import { expect, it } from 'vitest';
import { named } from '../../../src/ui/bind';
import { show, viewOf } from '../../../src/ui/binders/codex_bestiary';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { needOf, widths } from '../../../src/ui/own-words';
import { nameOf } from '../../../src/ui/words';
import { fileOf, said, showing } from './screens3_helpers';

it('shows a Runner escape behind the lock, then keeps it beside the first real kill', async () => {
  await widths();
  const id = 'enemy_la1_fox_plunder_rider';
  const account = emptyKept();
  account.records.escaped = { [id]: 2 };
  function entry() {
    const view = { ...viewOf(account), opened: id };
    const file = fileOf('codex_bestiary', 'entry', 'upright_phone');
    show(file.elements, view, file);
    const line = named(file.elements, 'slain')!;
    expect(needOf(line, file)!.height).toBeLessThanOrEqual(line.box![3]!);
    return { view, tally: said(line), page: [...showing(file.elements)].map(said).join(' '),
      lore: named(file.elements, 'lore'), line };
  }
  const locked = entry();
  expect(locked.view.met).toEqual([]);
  expect(locked.tally).toBe('ESCAPED 2');
  expect(locked.page.toUpperCase()).not.toContain(nameOf(id).toUpperCase());
  expect(locked.lore).toBeNull();
  account.records.bestiary = { [id]: 1 };
  const earned = entry();
  expect(earned.view.met).toEqual([id]);
  expect(earned.tally).toMatch(/^SLAIN 1 .*ESCAPED 2$/);
  expect(earned.line.box![1]! + earned.line.box![3]!).toBeLessThanOrEqual(earned.lore!.box![1]!);
});
