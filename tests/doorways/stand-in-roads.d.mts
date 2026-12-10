export interface StandInRoad {
  readonly in: readonly (readonly [string | readonly string[], string])[];
  readonly ride: { readonly file: string; readonly route: string } | null;
  readonly stands: string | null;
  readonly out: readonly (readonly [string | readonly string[], string])[];
  readonly menu: string;
}
export function standInRoads(live: readonly string[]): StandInRoad[];
