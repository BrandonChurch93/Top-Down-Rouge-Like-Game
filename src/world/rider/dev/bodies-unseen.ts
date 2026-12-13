// THE BODIES' DEV PAGE WITH THE KNIGHT NOT DRAWN (my own order under rule 24, Dec 10, 2026). The bodies' builder's
// page (src/world/bodies/dev/dev.ts: the real rules ridden by the page's rider, the lords laid by the game's code)
// is read whole and not written: this page loads it as it stands, so `window.bodiesDev` is his, and adds one hand of
// my own, `window.riderUnseen`, that hides and shows the knight by ./unseen.ts. For the stills of a lord's every key
// (assets-src/body-la1-castellan-vane/every-key-stills.mjs --norider). No part of the built site.
import '../../bodies/dev/dev';
import { hide, show } from './unseen';

(window as unknown as { riderUnseen: { hide: typeof hide; show: typeof show } }).riderUnseen = { hide, show };
