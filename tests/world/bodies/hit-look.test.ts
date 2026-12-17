// The strength of the hit under Flashing `reduced` has a name of its own among the painter's look values (the
// manager's BUILD-49, 35, 4 (b); the lead's mail of Dec 4, 2026, 6:26 AM MT): the contact shadow never moves
// with the hit's tint, nor the tint with the shadow.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { settings } from '../../../src/data/index';
import * as plan from '../../../src/world/bodies/plan';
import { edgeAndShadow, reducedHitTint } from '../../../src/world/bodies/plan';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

/** The look values of the hit, as plan.ts names them: read where they stand, so this file builds before and after them. */
const look = (): { reducedAlpha: number } | undefined => (plan as unknown as { HIT_LOOK?: { reducedAlpha: number } }).HIT_LOOK;
/** The plan's own number of the shadow, in the data: moved here for one test and set back after it. */
const shadow = settings.contact_shadow_alpha_pct as { value: number };
const SHADOW_WAS = shadow.value;
const TINT_WAS = look()?.reducedAlpha;
/** The cap as it stood while on laid its shape whole: half of the whole form. Since the lead's fx192 of Dec 13, 2026 on lays its shape at HIT_LOOK.onAlpha of it; that the reduced one is no more than half of on's is held in hit-white.test.ts. */
const CAP = 1 / 2;

afterEach(() => {
  shadow.value = SHADOW_WAS;
  const l = look();
  if (l && TINT_WAS !== undefined) l.reducedAlpha = TINT_WAS;
});

describe('the reduced hit\'s strength: a look value of its own, apart from the contact shadow', () => {
  it('stands by its own name among the look values, a share above nothing and at most half of on\'s, and reducedHitTint gives it', () => {
    expect(look()).toBeDefined();
    expect(look()!.reducedAlpha).toBeGreaterThan(0);
    expect(look()!.reducedAlpha).toBeLessThanOrEqual(CAP);
    expect(reducedHitTint().alpha).toBe(look()!.reducedAlpha);
  });

  it('moving the shadow\'s number moves the shadow and not the hit\'s tint', () => {
    const tint = reducedHitTint().alpha, was = edgeAndShadow().shadowAlpha;
    shadow.value = SHADOW_WAS * 2;
    expect(edgeAndShadow().shadowAlpha).toBe(was * 2);
    expect(reducedHitTint().alpha).toBe(tint);
  });

  it('moving the hit\'s look value moves the hit\'s tint and not the shadow', () => {
    const l = look();
    expect(l).toBeDefined();
    const was = edgeAndShadow().shadowAlpha, tint = reducedHitTint().alpha;
    l!.reducedAlpha = tint / 2;
    expect(reducedHitTint().alpha).toBe(tint / 2);
    expect(edgeAndShadow().shadowAlpha).toBe(was);
  });

  it('reducedHitTint reads no line of the contact shadow', () => {
    const src = readFileSync(join(__dirname, '..', '..', '..', 'src', 'world', 'bodies', 'plan.ts'), 'utf8');
    const from = src.indexOf('export function reducedHitTint');
    expect(from).toBeGreaterThan(0);
    const body = src.slice(from, src.indexOf('\n}\n', from));
    expect(body).not.toMatch(/contact_shadow|edgeAndShadow|shadow/i);
    expect(body).toMatch(/HIT_LOOK\.reducedAlpha/);
  });
});
