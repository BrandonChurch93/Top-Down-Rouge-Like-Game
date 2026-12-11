// THE WAIT OF A BOSS'S CHEST, the one place of the figure (the lead's word of Dec 10, 2026, 9:53 AM MT: "The
// rules and the scene must read the figure from one place"). The rules may not read the scene's files
// (src/scenes/ stands on the rules, not under them), so the figure lives with the rules, here, and the scene
// reads it from here: `bossChestWaitTicks()` is the scene's deadFightLastKeyTicks() (src/scenes/level/
// bodies.ts of 13f722a8), the same sum on the same three names.
import { settingNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { ticksOf } from '../contract/index';

/**
 * The ticks of the world from the tick a boss dies to the first tick its chest is shown and may be touched:
 * the hitstop, the fall less one key, and the tick after, each in whole ticks (game-plan/ENEMIES-bosses.md
 * l.223: "A boss's death plays 0.12 s of hitstop (a tiny freeze) and a shockwave of dust, then the body
 * falls and fades in 1.0 s"; l.231: "after the 0.12 s hitstop the four keys take 0.25 s each of the 1.0 s
 * fall and fade"; at the tick the fade of the last key begins its picture is still whole, so the chest
 * comes the tick after). The data's three names; no number of the game is typed.
 *
 * With no argument: the data as read and the step of the build (what a scene or a test reads). The rules
 * give their own readers (Ctx.data.number, Ctx.ticks), so a run at another step counts its own ticks.
 */
export function bossChestWaitTicks(
  number: (name: SettingName) => number = settingNumber,
  ticks: (seconds: number) => number = ticksOf,
): number {
  return ticks(number('boss_death_hitstop_s'))
    + Math.max(0, ticks(number('boss_death_fall_s')) - ticks(number('boss_death_key_s'))) + 1;
}
