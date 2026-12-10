export interface StandInRoad {
  readonly in: readonly (readonly [string | readonly string[], string])[];
  readonly fall: readonly string[] | null;
  readonly up: readonly (readonly [string, string])[];
  readonly stands: string | null;
  readonly out: readonly (readonly [string | readonly string[], string])[];
  readonly menu: string;
}
export function standInRoads(live: readonly string[]): StandInRoad[];
