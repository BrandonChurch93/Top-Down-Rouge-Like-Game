import type { Kit } from '../ui/paint';
import type { Tally } from '../ui/press-taken';
import type { WorldBoot } from './world';

/** One meter per press, even when the phone turns. Record ready and failed
 * addresses, not a count that could subtract a different window's pictures. */
export function rideMeter(kit: Pick<Kit, 'tally'>, list: readonly string[], sizes: Readonly<Record<string, number>>) {
  const before = new Set<string>();
  kit.tally?.((address, arrived) => {
    if (arrived) before.add(address);
    return 0;
  }, list);

  return (land: ReturnType<WorldBoot['rideLoad']>, forms: Tally, barsReady: boolean): Tally[] => {
    const { askedBytes, comeBytes } = land;
    // The mark never recedes. Don't let cached forms claim most of the bar
    // before both pack lists have named the sheets still to come.
    if (!land.ready && (askedBytes === null || comeBytes === null || !land.asked)) return [];
    const bytes = askedBytes != null && comeBytes != null
      && Number.isSafeInteger(askedBytes) && Number.isSafeInteger(comeBytes)
      && askedBytes >= 0 && comeBytes >= 0 && comeBytes <= askedBytes;
    const pictures = kit.tally?.(address => before.has(address) ? 0 : bytes ? sizes[address] ?? 1 : 1, list)
      ?? { asked: 0, come: 0 };
    if (!bytes) return [land, pictures, forms, { asked: barsReady ? 0 : 1, come: 0 }];

    // A layout isn't a byte. Reserve the last percent for outstanding
    // decodes, bar imports and this window's layouts, not a fictitious timer.
    const asked = askedBytes + pictures.asked, come = comeBytes + pictures.come;
    const ready = land.ready && land.come === land.asked && forms.come === forms.asked && barsReady;
    if (!asked) return [{ asked: 1, come: ready ? 1 : 0 }];
    return [{ asked, come: ready ? come : Math.min(come, asked * 0.99) }];
  };
}
