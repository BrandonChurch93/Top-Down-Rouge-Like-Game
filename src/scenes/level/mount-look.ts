// The mount's mutation in the knight's item (kit/REQUESTS.md R120: "The rider's item says the mount's
// mutation in its `look`"): a word a line the mount shows, `<line><stage>`, with spaces between; '' with
// none. The words are the knight's painter's own reading of the item (src/world/rider/index.ts, frostRank:
// "the item's `look` holds a word a line of the mount's mutation, `<line><stage>`, with spaces between; ''
// with none"), and a line's name is the rules' (src/sim/weapons/mutation.ts, lineOf: the element in small
// letters). The scene reads the build and keeps no stage of its own: the words follow the state's.
// PICK (R120 names the field and not the words; the knight's painter's pick is the only reader): its words.
// To undo: `of` gives ''.
// PICK (the painter's reading asks no order of the words): the lines in the order of their letters, so
// that one build says one look however it was gathered, and a painter named for a look is named for one.

/**
 * The look of a build's mutation, made again only when the build's lines or stages are other than the last
 * it was asked for: a picture that asks for the same build makes nothing.
 */
export class MountLook {
  private readonly names: string[] = [];
  private readonly stages: number[] = [];
  private look = '';

  /** The words of `mutation` (src/sim/contract/types.ts, Build.mutation: the stage by element). */
  of(mutation: Readonly<Record<string, number>>): string {
    let n = 0;
    let same = true;
    for (const element in mutation) {
      if (this.names[n] !== element || this.stages[n] !== mutation[element]) same = false;
      n++;
    }
    if (same && n === this.names.length) return this.look;
    this.names.length = 0;
    this.stages.length = 0;
    const words: string[] = [];
    for (const element in mutation) {
      const stage = mutation[element]!;
      this.names.push(element);
      this.stages.push(stage);
      // A line not shown says no word (a stage of none is the rules' "not shown", mutation.ts, stageOf).
      if (stage > 0) words.push(`${element.toLowerCase()}${stage}`);
    }
    this.look = words.sort().join(' ');
    return this.look;
  }
}
