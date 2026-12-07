// ONE SCREEN FADING INTO THE NEXT, as one composed picture (game-plan/GAME-PLAN-settings.md l.98, Reduce Motion's
// row of the Chest reveal: "Replaces animated spin and zoom with a calm open-chest frame and a 0.20 s opacity
// fade straight into the chest summary"; kit/addenda/030-the-chests-show.md, rule 10: "The chest stands as the
// calm open-chest frame, which fades for `chest_reduce_motion_fade_s` into the next decision").
//
// WHAT IT IS. A pure function of two composed screens and a share: what both hold alike stands as it is; what
// the screen before alone holds is drawn at the share of its light that is left; what the next alone holds at
// the share that has come. Nothing moves: every item stands where its own screen laid it. It reads no clock and
// no setting, and no number of the game is in it: the share is its caller's (the app's count of the fade).
//
// HOW IT IS LAID. The next screen's items keep their places in the list, so its depths, its controls and its
// lists stand as composed. The items of the screen before that the next does not hold are laid after them, in
// their own order: a fading picture lies over the one that comes, as in a fade of two whole pictures. A depth
// of the screen before that the caller names is carried among them (a guest seated at it fades with them).
import type { Composed, Depth, Item } from './compose';

const WHOLE = 1;
const share01 = (share: number): number => Math.min(WHOLE, Math.max(0, share));

/**
 * The picture `share` of the way from `before` to `next` (0: before; 1: next, given back as it is).
 * `carry`: the names of depths of `before` to keep among its fading items, where `next` names none such.
 */
export function crossFade(before: Composed, next: Composed, share: number, carry: readonly string[] = []): Composed {
  const come = share01(share);
  if (come >= WHOLE) return next;
  // What both hold alike, counted: two alike in one screen answer two of the other, no more.
  const held = new Map<string, number>();
  const nextKeys = next.items.map((item) => JSON.stringify(item));
  for (const key of nextKeys) held.set(key, (held.get(key) ?? 0) + 1);
  const stays = new Map<string, number>();
  /** For each item of `before`, whether the next holds one like it. */
  const kept = before.items.map((item) => {
    const key = JSON.stringify(item);
    const left = held.get(key) ?? 0;
    if (left <= 0) return false;
    held.set(key, left - 1);
    stays.set(key, (stays.get(key) ?? 0) + 1);
    return true;
  });
  const lit = <T extends Item>(item: T, by: number): T => ({ ...item, alpha: item.alpha * by });
  const coming = next.items.map((item, i) => {
    const key = nextKeys[i]!;
    const left = stays.get(key) ?? 0;
    if (left > 0) { stays.set(key, left - 1); return item; }
    return lit(item, come);
  });
  const going = before.items.filter((_, i) => !kept[i]).map((item) => lit(item, WHOLE - come));
  /** Where an index of `before` stands among the fading items: after the next's own, by how many fading items lie before it. */
  const among = (at: number): number => next.items.length + kept.slice(0, at).filter((stay) => !stay).length;
  const named = new Set((next.depths ?? []).map((depth) => depth.name));
  const carried: Depth[] = (before.depths ?? [])
    .filter((depth) => carry.includes(depth.name) && !named.has(depth.name))
    .map((depth) => ({ ...depth, at: among(depth.at), from: among(depth.from), to: among(depth.to) }));
  const depths = [...(next.depths ?? []), ...carried];
  return { ...next, items: [...coming, ...going], ...(depths.length > 0 ? { depths } : {}) };
}
