// The count that plays (the lead's order of T21 LANDED, Dec 3, 2026, 2:08 AM MT: "the count that plays today
// of 18 weapons, 18 evolved forms, 6 fusions"): every weapon of the data at its first rank and in its evolved
// form, and every fusion, is carried alone over a field of still bodies and sends damage of its own id.
// The counts are read from the data; no number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { fusions, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { rideStraight, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

/**
 * The two numbers of this test, of the scene and not of the game: the field holds CELLS by CELLS still bodies
 * spread over the window, and SPOKES lines of still bodies out of the knight's place, CELLS * CELLS bodies to
 * half the window's height, so that a weapon that strikes at one distance or one bearing only (the Flail's
 * ball on its chain, the Maw's jaws on their ring) finds a body there.
 */
const CELLS = 9;
const SPOKES = 8;
const RANK_CAP = settingNumber('rank_cap');

/** A field of still bodies over the whole window, one of them at the knight's own place, and the spokes. */
function field(fx: WeaponFixture): void {
  const half = (CELLS - 1) / 2;
  const view = fx.state.view;
  for (let i = -half; i <= half; i++) {
    for (let j = -half; j <= half; j++) still(fx, (i * view.w) / CELLS, (j * view.h) / CELLS);
  }
  const step = view.h / (CELLS * CELLS) / (1 + 1);
  for (let k = 0; k < SPOKES; k++) {
    const a = (k * TURN) / SPOKES;
    for (let n = 1; n <= CELLS * CELLS; n++) still(fx, cos(a) * n * step, sin(a) * n * step);
  }
}

/**
 * Whether the weapon sends a blow of its own id within a checkpoint's time: with the knight standing, and, where that sends
 * none, with the knight riding straight and the field riding with him (a weapon of the trail or the charge).
 */
function plays(id: string, rank: number, form: Form): boolean {
  for (const each of [undefined, rideStraight]) {
    const fx = weaponFixture(id, rank, form);
    field(fx);
    const most = fx.ctx.ticks(settingNumber('run_checkpoint_s'));
    for (let t = 0; t < most; t++) {
      run(fx, 1, each);
      if (fx.hits.some((h) => h.weapon === id && h.amount > 0)) return true;
    }
  }
  return false;
}

/** A long count of the fixture takes seconds of the machine, not of the game: these tests' own time limit, in milliseconds. */
const LIMIT = 60_000;

describe('the count that plays', () => {
  const ids = Object.keys(weaponRows);
  const fused = Object.keys(fusions);

  it('every weapon of the data sends damage at its first rank', () => {
    expect(ids.filter((id) => !plays(id, 1, 'base'))).toEqual([]);
  }, LIMIT);

  it('every weapon of the data sends damage in its evolved form', () => {
    expect(ids.filter((id) => !plays(id, RANK_CAP, 'evolved'))).toEqual([]);
  }, LIMIT);

  it('every fusion of the data sends damage', () => {
    expect(fused.filter((id) => !plays(id, RANK_CAP, 'fusion'))).toEqual([]);
  }, LIMIT);

  it('the counts are the data\'s', () => {
    // Told to the log for the report: the counts are read, never typed.
    console.log(`PLAYS: ${ids.length} weapons, ${ids.length} evolved forms, ${fused.length} fusions`);
    expect(ids.length).toBeGreaterThan(0);
    expect(fused.length).toBeGreaterThan(0);
  });
});
