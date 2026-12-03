// The mode switch (kit/05-ARCHITECTURE.md, Modes). Set by ?mode=; the four of the config, no other.
// The address carries `mode` and, outside `live`, the names of a view and a window. A part of the
// address that is unknown is ignored. A mode that does not exist is a fault, said loudly.

export type Mode = 'live' | 'autopilot' | 'capture' | 'probe';

export interface Address {
  mode: Mode;
  /** A name in `windows` of the config. Never read in `live`. */
  window: string | null;
  /** A diagnostic view. Never read in `live`. */
  diagnostic: string | null;
}

export function parseAddress(search: string, modes: readonly string[]): Address {
  const params = new URLSearchParams(search);
  const asked = params.get('mode');
  // No mode given: `live`, what a visitor uses.
  const mode = asked === null || asked === '' ? 'live' : asked;
  if (!modes.includes(mode)) {
    throw new Error(`There is no mode "${mode}". The modes are: ${modes.join(', ')}.`);
  }
  const live = mode === 'live';
  return {
    mode: mode as Mode,
    window: live ? null : params.get('window'),
    diagnostic: live ? null : params.get('diagnostic'),
  };
}
