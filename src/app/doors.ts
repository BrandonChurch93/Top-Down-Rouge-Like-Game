// The doorways of the app, made once at boot and handed to what uses them (game-plan/STORES.md section 4, the
// line "One doorway for the phone: Back, pause and resume, ..."; src/app/doorways/index.ts, K1's). This file
// is the handing: the phone's Back, pause and resume reach the app here, and the pack pages are told of the
// launch and of every return. With `packs` off the pages are null and nothing of them is asked.
import type { Doorways } from './doorways/index';

/** What the handing asks of the app. */
export interface DoorsHost {
  /** True on the Title, where Back has no route of the game's (game-plan/GAME-PLAN-exact-rules.md l.151). */
  onTitle(): boolean;
  /** Back by the route Escape takes (exact-rules l.147, I4: "Escape, controller B, the visible Back arrow and Android Back use the same route"). */
  back(): void;
  /** The app went behind another: what the hidden page does (STORES.md l.939: "The same, driven by the phone's pause and resume through the doorway"). */
  background(): void;
}

/** Hand the doorways to the app. The call returned ends the listening. */
export function wireDoorways(host: DoorsHost, doors: Doorways): () => void {
  const { phone, packPages } = doors;
  // At launch the pages read what the account owns; no press asks for it (src/app/doorways/pack-pages.ts, `launch`).
  if (packPages !== null) void packPages.launch();
  const stops = [
    // exact-rules l.151: "Stays on Title ... Store build on Android only: Back on Title hands to the system". The
    // browser's doorway answers no and the Title stays.
    phone.onBack(() => { if (host.onTitle()) void phone.backToSystem(); else host.back(); }),
    phone.onPause(() => host.background()),
    // At every return to the game, during a run too, the pages read what the account owns (game-plan/PACKS.md l.169).
    phone.onResume(() => { if (packPages !== null) void packPages.returned(); }),
  ];
  return () => { for (const stop of stops) stop(); };
}
