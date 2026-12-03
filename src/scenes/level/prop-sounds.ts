// The sounds of the drawn props: the cues of the sound's table that only the picture knows the moment of
// (src/data/sound.json, the cues whose `plays_when` names "the drawn prop": a banner that flaps, the stream
// under a bridge, a brazier). No event of the rules fires them, so the scene says when such a prop comes into
// view and, for a sound that loops, when it leaves (the sound owner's lines of Dec 3, 2026, 2:03 AM MT:
// `scene.propInView` and `scene.propOutOfView`, keyed by the prop).
//
// The scene draws none of these props itself: where they stand is asked once a tick, with the rules' view,
// of the painted world (src/world/index.ts, propsInView: the feeds of the painters that lay them, each
// answering only while its pack's textures stand). Where no pack with a feed stands, no signal is sent.
// Everything here moves in ticks of the rules: the same run gives the same signals at any picture rate, live
// or in a replay.
import { soundCues } from '../../data/index';
import type { State } from '../../sim/contract/index';
import { propsInView } from '../../world/index';

/** The two words the scene sends, as the sound's table of triggers names them. */
export const PROP_IN_VIEW = 'scene.propInView';
export const PROP_OUT_OF_VIEW = 'scene.propOutOfView';

/** One signal for the sound: the same two fields as the sound's own `Signal` (src/sound/triggers.ts). */
export interface PropSignal {
  trigger: typeof PROP_IN_VIEW | typeof PROP_OUT_OF_VIEW;
  key: string;
}

/** A prop with a sound, as the data names it. */
export interface SoundingProp {
  /** The word the signal carries: the cue's id, until the scene names its props (the sound owner's line). */
  key: string;
  /** True where its sound loops: the scene then also says when the prop leaves the view. */
  loops: boolean;
}

/** The words of a cue's `plays_when` that make it a drawn prop's, and the word of a loop in its `loop` field. */
const SAYS_DRAWN_PROP = 'the drawn prop';
const LOOP_WORD = 'loop';

let props: readonly SoundingProp[] | null = null;

/**
 * Every prop with a sound, in the order of the data: the cues whose `plays_when` names the drawn prop.
 * PICK (src/data/sound.json gives a looping prop's cue "While the rider is near the drawn prop; it fades with
 * the distance" and the others "While the drawn prop is in view"; the sound owner's lines carry one moment
 * for both, in view and out of it, and no distance): near is read as in view.
 */
export function soundingProps(): readonly SoundingProp[] {
  if (props) return props;
  const found: SoundingProp[] = [];
  for (const [id, cue] of Object.entries(soundCues)) {
    if (!String(cue['plays_when'] ?? '').includes(SAYS_DRAWN_PROP)) continue;
    found.push({ key: id, loops: cue['loop'] === LOOP_WORD });
  }
  if (found.length === 0) throw new Error(`No cue of src/data/sound.json says "${SAYS_DRAWN_PROP}" in its plays_when: the scene has no sounding prop to send`);
  props = found;
  return props;
}

/** One sounding prop as it stands on the ground: its key, its place and how far it reaches from it, in L. */
export interface PropPlace {
  key: string;
  x: number;
  y: number;
  /** Half its drawn size: the prop is in view while any of it is. 0 where none is given. */
  r?: number;
}

/** Where the sounding props near a view stand: asked once a tick with the rules' view. */
export type PropSource = (view: State['view']) => readonly PropPlace[];

let source: PropSource | null = null;

/**
 * A source that stands in the place of the painted world's feeds (a proof page, a test), or null for none:
 * the scene then asks src/world/ (propsInView), and sends no signal where that answers nothing.
 */
export function setPropSource(find: PropSource | null): void {
  source = find;
}

/**
 * The scene's memory of the sounding props in view. `tick` once for each tick of the rules; `take` hands the
 * signals since the last taking, in the order they arose, and keeps none.
 * PICK (src/data/sound.json, "in view, at gaps set by the build": the gap has no setting): a prop is said
 * once, on the tick it comes into view, and again each time it comes back; nothing is said at a gap.
 */
export class PropSounds {
  private inView = new Set<string>();
  private now = new Set<string>();
  private waiting: PropSignal[] = [];
  private loops: ReadonlySet<string> | null = null;

  reset(): void {
    this.inView.clear();
    this.now.clear();
    this.waiting = [];
  }

  tick(state: State): void {
    const v = state.view;
    const now = this.now;
    now.clear();
    const places = source ? source(v) : propsInView(v);
    if (places.length > 0) {
      const halfW = v.w / 2;
      const halfH = v.h / 2;
      for (const p of places) {
        const r = p.r ?? 0;
        if (Math.abs(p.x - v.x) > halfW + r || Math.abs(p.y - v.y) > halfH + r) continue;
        if (now.has(p.key)) continue;
        now.add(p.key);
        if (!this.inView.has(p.key)) this.waiting.push({ trigger: PROP_IN_VIEW, key: p.key });
      }
    }
    if (this.inView.size > 0) {
      this.loops ??= new Set(soundingProps().filter((p) => p.loops).map((p) => p.key));
      for (const key of this.inView) {
        if (!now.has(key) && this.loops.has(key)) this.waiting.push({ trigger: PROP_OUT_OF_VIEW, key });
      }
    }
    this.now = this.inView;
    this.inView = now;
  }

  take(): PropSignal[] {
    const out = this.waiting;
    this.waiting = [];
    return out;
  }
}
