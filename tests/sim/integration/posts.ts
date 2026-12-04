// The bed's watch of a called guard's post (R73; the lead's order of Dec 3, 2026, 12:10 PM MT;
// src/sim/contract/types.ts, Enemy.post: "Written by the boss ... no other hand writes it"). Held on every
// ride: a post is written, changed and taken off inside a function of the module `boss` and nowhere else,
// and every post that stands at a tick's end is whole (postStrays of the contract). Printed in every ride.
// Nothing here mends a module, and no number of the game is typed here.
import { postStrays } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';

/** The one module that may write a post. */
export const POST_HAND = 'boss';
/** The name of the writer when no function of a module runs: the loop's own code between two calls. */
export const THE_LOOP = 'the loop';

/** What the watch keeps: each post as it stood at the last look, by its body's id, and the functions that run. */
export interface PostWatch {
  stood: Map<number, string>;
  running: string[];
  bodies: Set<number>;
  bent: Set<number>;
}

export function newPostWatch(): PostWatch {
  return { stood: new Map(), running: [], bodies: new Set(), bent: new Set() };
}

export interface PostFacts {
  /** The bodies that carried a post at any look. */
  bodies: number;
  /** The writes seen (a post set, changed or taken off a body still on the field), by the function that ran. */
  writes: Record<string, number>;
  /** The writes among them by a function of another module than the boss, or by the loop: each is a fault. */
  strangers: number;
  /** The bodies whose post broke its form at a tick's end: each is a fault. */
  bent: number;
}

export function newPostFacts(): PostFacts {
  return { bodies: 0, writes: {}, strangers: 0, bent: 0 };
}

/** The module of a function's name ("boss.move" gives "boss"); the loop's own name stays whole. */
function moduleOf(label: string): string {
  return label.split('.')[0]!;
}

/**
 * One look: what changed since the last one is the work of `by`, the function that ran between the two. A
 * body that left the field is no write (its post went with it); a body that came with a post is one.
 */
function look(state: State, watch: PostWatch, facts: PostFacts, by: string): string[] {
  const faults: string[] = [];
  // The quick way out: nothing stood and nothing stands.
  if (watch.stood.size === 0 && !state.enemies.some((e) => e.post !== undefined)) return faults;
  const now = new Map<number, string>();
  for (const e of state.enemies) {
    const was = watch.stood.get(e.id);
    const is = e.post === undefined ? undefined : JSON.stringify([e.post.x, e.post.y, e.post.face, e.post.clear, Object.is(e.post.face?.x, -0), Object.is(e.post.face?.y, -0)]);
    if (is !== undefined) {
      now.set(e.id, is);
      if (!watch.bodies.has(e.id)) {
        watch.bodies.add(e.id);
        facts.bodies += 1;
      }
    }
    if (was === is) continue;
    facts.writes[by] = (facts.writes[by] ?? 0) + 1;
    if (moduleOf(by) === POST_HAND) continue;
    facts.strangers += 1;
    const deed = was === undefined ? 'set' : is === undefined ? 'taken off' : 'changed';
    faults.push(`the post of body ${e.id} (${e.body}) was ${deed} in ${by}: only the module ${POST_HAND} writes Enemy.post`);
  }
  watch.stood = now;
  return faults;
}

/**
 * A function of a module begins, with `above` functions of modules running above it: what changed before it
 * is its caller's (or the loop's). A function that threw gave nothing back: its name is dropped here.
 */
export function postsBefore(state: State, watch: PostWatch, facts: PostFacts, label: string, above: number): string[] {
  watch.running.length = above < watch.running.length ? above : watch.running.length;
  const faults = look(state, watch, facts, watch.running[watch.running.length - 1] ?? THE_LOOP);
  watch.running.push(label);
  return faults;
}

/** A function of a module has given back: what changed since the last look is its own. */
export function postsAfter(state: State, watch: PostWatch, facts: PostFacts, label: string): string[] {
  const faults = look(state, watch, facts, label);
  watch.running.pop();
  return faults;
}

/** A tick's end: what changed since the last call gave back is the loop's own; every post that stands is whole. */
export function postFaults(state: State, watch: PostWatch, facts: PostFacts): string[] {
  const faults = look(state, watch, facts, THE_LOOP);
  for (const e of state.enemies) {
    if (e.post === undefined) continue;
    const strays = postStrays(e.post);
    if (strays.length === 0) continue;
    if (!watch.bent.has(e.id)) {
      watch.bent.add(e.id);
      facts.bent += 1;
    }
    faults.push(`the post of body ${e.id} (${e.body}) is not whole: ${strays.join(', ')}`);
  }
  return faults;
}

/** The line of every ride. */
export function postLine(facts: PostFacts): string {
  const by = Object.keys(facts.writes).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).map((k) => `${k} ${facts.writes[k]}`).join(', ');
  return `  the posts: bodies that carried one ${facts.bodies}; writes ${by === '' ? 'none' : by}; by another hand than ${POST_HAND} ${facts.strangers}; not whole ${facts.bent}`;
}
