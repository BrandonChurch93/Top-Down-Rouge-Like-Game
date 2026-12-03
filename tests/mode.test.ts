import { describe, expect, it } from 'vitest';
import config from 'virtual:showcase-config';
import { parseAddress } from '../src/app/mode';

describe('the mode switch', () => {
  it('knows the four modes of the config and no other', () => {
    expect([...config.modes].sort()).toEqual(['autopilot', 'capture', 'live', 'probe']);
    for (const m of config.modes) expect(parseAddress(`?mode=${m}`, config.modes).mode).toBe(m);
    expect(() => parseAddress('?mode=debug', config.modes)).toThrow(/no mode "debug"/);
  });
  it('opens live when no mode is given', () => {
    expect(parseAddress('', config.modes).mode).toBe('live');
  });
  it('ignores a part of the address it does not know', () => {
    expect(parseAddress('?mode=capture&window=wide&nonsense=1', config.modes)).toEqual({ mode: 'capture', window: 'wide', diagnostic: null });
  });
  it('gives live no window and no diagnostic view', () => {
    expect(parseAddress('?mode=live&window=wide&diagnostic=standins', config.modes)).toEqual({ mode: 'live', window: null, diagnostic: null });
  });
});
