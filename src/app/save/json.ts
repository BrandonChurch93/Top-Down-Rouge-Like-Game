// The one way an account is written as text: its keys in order, nothing between the marks, letters as
// they are. The same text as json.dumps(obj, separators=(",", ":"), sort_keys=True, ensure_ascii=False)
// of game-plan/model/check_settings.py l.171, so the plan's sample account gives the plan's own code.

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** Whether a value is a plain object of JSON (not null, not a list). */
export function isObject(value: unknown): value is { [key: string]: Json } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The value as text, its keys sorted at every depth. */
export function canonical(value: Json): string {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (isObject(value)) {
    const keys = Object.keys(value).sort();
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonical(value[k]!)).join(',') + '}';
  }
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('A save holds no number that is not finite.');
  return JSON.stringify(value);
}

/** A text read as JSON; undefined when it is none. */
export function parseJson(text: string): Json | undefined {
  try {
    return JSON.parse(text) as Json;
  } catch {
    return undefined;
  }
}

/** A copy that shares nothing with the value. */
export function copy<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
