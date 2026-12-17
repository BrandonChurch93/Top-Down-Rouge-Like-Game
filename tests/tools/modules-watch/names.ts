// What the cases of this folder and tests/tools/modules-watch.test.ts both name a module and a function by:
// its place among the keys, so that no name of the game is typed in either.

/** One module object as a bag of its own keys. */
export type Bag = Record<string, unknown>;

/** A module of a bag of modules, by its place among the bag's keys: its name there and the object. */
export function moduleAt(bag: object, place: number): { name: string; module: Bag } {
  const [name, module] = Object.entries(bag)[place]!;
  return { name, module: module as Bag };
}

/** The name of a module's function, by its place among the module's keys that hold a function. */
export function keyAt(module: Bag, place = 0): string {
  return Object.keys(module).filter((key) => typeof module[key] === 'function')[place]!;
}

/** A key no module holds: the function a case adds. */
export const NEW_KEY = 'aWatchOfTheCase';

/** The watch a case lays. */
export const watch = (): unknown => undefined;
