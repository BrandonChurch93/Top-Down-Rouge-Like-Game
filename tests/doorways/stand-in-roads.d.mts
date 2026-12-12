export interface StandInRoad {
  readonly in: readonly (readonly [string | readonly string[], string])[];
  readonly fall: readonly string[] | null;
  readonly win: { readonly field: string; readonly word: string } | null;
  readonly aside: { readonly press: readonly [string, string]; readonly on: string; readonly back: readonly [string, string] } | null;
  readonly up: readonly (readonly [string, string])[];
  readonly stands: string | null;
  readonly out: readonly (readonly [string | readonly string[], string])[];
  readonly menu: string;
}
export function standInRoads(live: readonly string[]): StandInRoad[];
