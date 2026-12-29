// WHEN THE POINTER TELLS (kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-
// ride.md, rules 3, 4 and 5; the lead's cm298 and cm299 of Dec 17, 2026). The pointer of a mouse aims the
// forward weapons while Mouse control is Face (src/app/inputs/face.ts); this file holds, for one ride, whether
// it tells at a step and which reach from the knight it tells.
// Rule 3: silent at the start of each ride; it begins to tell when, in a live stretch of the field, it has
// moved further across the window than `mouse_steer_deadzone_L` is long there; a move under a screen does not
// count; once it has told it tells for the rest of the ride; where it leaves the window its last place holds.
// Rule 4: a touch that lands or a controller that is used silences it until it moves again, the move counted
// from the place where it lay then (cm298). The keys are not told to this file: they do not silence it.
// Rule 5: while it lies within `mouse_steer_deadzone_L` of the knight, the last direction told holds.
// No DOM and no clock here: the page tells it the facts of a step (src/app/game.ts `tellFace`). No number of
// the game is typed: the measure is handed in, the data's own.

/** What the page knows of the pointer at a step. */
export interface VoiceStep {
  /** A live stretch of the field: a ride with no pause, hand, chest or prompt over it. */
  live: boolean;
  /** The pointer's place in the window, in its own pixels; null: no mouse has spoken yet. */
  at: { x: number; y: number } | null;
  /** The pointer has left the window; `at` is its last place in it. */
  out: boolean;
  /** A touch landed since the step before. */
  touched: boolean;
  /** A controller is used at this step. */
  padUsed: boolean;
  /** `mouse_steer_deadzone_L` as long as it is in the window at this step, in the window's pixels. */
  deadPx: number;
}

/**
 * PICK (rule 4, "silent until it moves again"; cm298, "counted from the place where the pointer lay when ...
 * the controller was last used"): a controller silences at every step it is used, so a pointer moved while a
 * button or a stick is still held does not wake, and its move is counted from where it lay at the last such
 * step. To undo (it silences at the step its use begins, and a pointer moved under a held one wakes): false.
 */
const HELD_CONTROLLER_KEEPS_SILENCE = true;

export class PointerVoice {
  /** Whether it has told in this ride and was not silenced since. */
  private awake = false;
  /** The place where it lay, from which the move is counted; null: none known yet. */
  private from: { x: number; y: number } | null = null;
  /** A stretch that was not live went before this step. */
  private resumed = false;
  /** A controller was used at the step before. */
  private padWas = false;
  /** It told a place at the step last asked: `aim` keeps and tells a reach at such a step alone. */
  private tells = false;
  /** The last reach from the knight told in this ride (rule 5). */
  private told: { x: number; y: number } | null = null;

  /** Keyboard Restart or Ride Out may keep an already active pointer, never its old direction. */
  begin(keepActive = false): void {
    this.awake = keepActive && this.awake;
    this.from = null;
    this.resumed = false;
    this.padWas = false;
    this.tells = false;
    this.told = null;
  }

  /**
   * I5, O4519. A slide of the press that dismissed Controller lost belongs to that press.
   * Count the next move of a silent mouse from here. Do not wake it, silence an active
   * mouse, forget its reach, or take the place of the first step back on the field.
   */
  uncounted(at: { x: number; y: number }): void {
    if (!this.awake) this.from = at;
  }

  /** Only an unclaimed move on the live field, never a sampled or restored position.
   * A touch or pad read on this same step still takes precedence in step(). */
  firstMove(): void {
    if (this.from === null) this.awake = true;
  }

  /** The first live picture can precede the first live input step. Count from whichever comes first. */
  liveAt(at: VoiceStep['at']): void {
    if (!this.awake && (this.resumed || this.from === null)) this.from = at;
    this.resumed = false;
  }

  /**
   * The place in the window that tells at this step; null while it is silent or the field is not live.
   * PICK (rule 3, "has moved further across the window"; cm298, "counted from the place where the pointer
   * lay"): the straight distance from that place, not the length of the path. To undo: sum the moves.
   * A first sampled place is just an origin unless the page also saw a free live move.
   * PICK (rule 3, "A move of the pointer under a screen does not count"): for a pointer that has not told, the
   * live stretch that comes again begins at the place it lies then; the same for one silenced by rule 4 (floor
   * reader 5, Dec 17). To undo: keep the old place.
   * The place heard before the ride began (a move over a menu) is the place where it lay: the page hands the
   * last place it heard at the ride's first step, and `begin` forgets none of the page's.
   * PICK (rule 3, "it has moved further across the window ... Where it leaves the window, its last place
   * holds"; the rule names no pointer that leaves in the move that would wake it; floor reader 5's find of Dec
   * 17): the last place the page heard lies in the window, so a move past the measure to that place has been
   * made in it: it wakes, and that place holds. To undo (it wakes when it is back in the window): ask
   * `!f.out` in the line that wakes it.
   * PICK (rule 3, "than `mouse_steer_deadzone_L` is long there"; the window may change in a ride): the
   * measure is that of the step at hand, not of the step where it lay. To undo: keep `deadPx` beside `from`.
   */
  step(f: VoiceStep): { x: number; y: number } | null {
    const silenced = f.touched || (f.padUsed && (HELD_CONTROLLER_KEEPS_SILENCE || !this.padWas));
    this.padWas = f.padUsed;
    if (silenced) {
      this.awake = false;
      this.from = f.at;
    }
    if (!f.live) {
      this.resumed = true;
      this.tells = false;
      return null;
    }
    this.liveAt(f.at);
    // `f.out` is not asked here: see the PICK of the pointer that leaves, above.
    if (!this.awake && f.at !== null && this.from !== null && Math.hypot(f.at.x - this.from.x, f.at.y - this.from.y) > f.deadPx) this.awake = true;
    this.tells = this.awake && f.at !== null;
    return this.tells ? f.at : null;
  }

  /**
   * The reach from the knight that the pointer tells, both on the ground in L: its own while it lies beyond
   * the dead zone of him, else the last one told in this ride (rule 5).
   * PICK (rule 5 names no direction where none was told yet): none; the way forward is the rider's own until
   * the pointer lies beyond the dead zone once. To undo: return the reach as it lies.
   * A silence of rule 4 forgets no reach: a pointer that wakes again within the dead zone tells the last one
   * told in this ride (rule 5, "the last direction told holds").
   * A reach seen at a step where `step` told nothing is no reach told: it is not kept, and nothing is
   * answered, whoever asks (floor reader 5's find of Dec 17).
   */
  aim(pointer: { x: number; y: number }, mount: { x: number; y: number }, deadL: number): { x: number; y: number } | null {
    if (!this.tells) return null;
    const reach = { x: pointer.x - mount.x, y: pointer.y - mount.y };
    if (Math.hypot(reach.x, reach.y) > deadL) this.told = reach;
    return this.told;
  }

  /**
   * THE REACH AN AWAKE POINTER STANDS AT, ASKED AND NOT KEPT (row O4496; the lead's cm1013 and cm1019 of Dec
   * 18, 2026: "Only an already awake pointer still entitled to speak may use the latest position in the
   * choice"; "don't teach the dead-zone memory an uncommitted excursion under a menu"). For the page while the
   * cards of a taken hand fall, behind `step` of the same picture (a touch or a controller of that picture has
   * silenced it already): none unless it is awake and a place is known; its own reach while it lies beyond
   * the dead zone of the knight, else the last one told on the field (rule 5). It WRITES NO FIELD: it wakes
   * nothing, counts no move, keeps no reach, and `aim` answers after it as it did before it.
   */
  stands(pointer: { x: number; y: number } | null, mount: { x: number; y: number }, deadL: number): { x: number; y: number } | null {
    if (!this.awake || pointer === null) return null;
    const reach = { x: pointer.x - mount.x, y: pointer.y - mount.y };
    if (Math.hypot(reach.x, reach.y) > deadL) return reach;
    return this.told === null ? null : { x: this.told.x, y: this.told.y };
  }

  /**
   * A STEP OF THE WORLD WENT BY A REACH `stands` ANSWERED (rows O4502, O4495, O4496; rule 5: "the last
   * direction told holds"). `stands` keeps nothing, so a reach asked while the cards fell, or behind the step
   * that closed a hand or a chest, and then RIDDEN was forgotten: a pointer that lay within the dead zone at
   * the next step told the reach of before the screen, and the side went back to it. The page says here, behind
   * a step of the world whose rules hold the very side and bearing it told of that reach, and before it tells
   * anything else (src/app/game.ts `tellingUsed`; src/app/steer-rest.ts `RiddenTelling`): the reach is then
   * the last one told in this ride. The page keeps a reach nowhere else: on the field too it asks `stands`
   * and says here what a step used. A reach no step of the world took is never said here: an excursion under
   * a screen, or on the field in a picture that runs no step, teaches the memory nothing.
   * It writes the kept reach ALONE, and only for a pointer that is awake: it wakes nothing, counts no move,
   * silences nothing, and `step` answers after it as it did before it. A touch or a controller silences
   * behind it as before and forgets no reach (rule 4).
   */
  spent(reach: { x: number; y: number }): void {
    if (!this.awake) return;
    this.told = { x: reach.x, y: reach.y };
  }
}
