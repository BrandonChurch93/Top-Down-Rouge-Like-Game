# M12.16 · Mouse control in the store wording inventory

STATED — `game-plan/STORES.md` line 183 and section 16 require a store treatment for strings naming a mouse while keeping the showcase wording. In `game-plan/GAME-PLAN-settings.md` line 49, Mouse control is shown while a pointer is attached. Line 50 puts Hold click to steer under it and gives that row its reason when dimmed.

PICK — Match the whole word “mouse” regardless of case. Keep the existing word boundaries and every other term’s case: “Enter” names a key, “enter” need not, and the Brazen Eye-Wheel is not a mouse wheel. Keep `menu.settings.mouse_control_mode.label` and `menu.settings.needs_steer` with the pointer, like the Hold click label. The reason inherits the same visibility rule; neither string needs replacement text on touch.

MEASURED — In the source, `realWindow` in `src/app/game.ts` uses a fine primary pointer for the non-touch window. `src/ui/window-rule.ts` chooses the computer family there, and `settingsMoment` in `src/app/core.ts` selects the Controls layout. Of 33 Controls layout files, the same six computer files contain all three strings; no touch layout carries them. In `src/ui/binders/settings.ts`, `NEEDS` ties the reason to Hold click and the binder hides it when Mouse control is Steer.

MEASURED — The targeted Vitest file `tests/doorways/app-wordings.test.ts` ran with one worker and no file parallelism. Before the fix, four tests passed and three failed: both keys were absent from the scan, both inventory entries were missing, and uppercase and mixed-case matches were absent. After `node src/app/doorways/touch-wordings.mjs --write`, the same generator’s `--check` found the file current. All seven tests passed on a fresh cache. Of 822 strings, nine now have a store treatment, none open. The seven existing entries are unchanged.

What a player sees — No change. Only the offline inventory, its maker and tests changed. The full source scan found no other code reading the inventory. No showcase text, settings, game data or stored rides changed. This check did not run a browser or play a ride.
