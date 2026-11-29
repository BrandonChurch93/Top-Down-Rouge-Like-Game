# Handoff from systems_planner to settings_writer (Nov 28, 2026, Mountain Time)

Lifted from game-plan/GAME-PLAN-systems.md sections 3, 5 and 12 before they were cut down to rules (LR77). The list, defaults and keys are yours now.

### Steering

| Input | How it works |
|---|---|
| Touch | A floating stick appears where the thumb lands in the lower 40% of the screen. Settings: floating or fixed stick, size, dead zone. |
| Keyboard | WASD or arrows, remappable. Option: hold the mouse button to ride toward the pointer. |
| Controller | Left stick, through the browser Gamepad API and the app. D-pad and A for menus, B for Back. Setting: stick dead zone, with a start value in `BALANCE.md`. |

- With no input he stands still. HIS (spine): he does not ride on by himself (D2).
- Facing is the last direction ridden; he keeps it while standing still. Forward weapons use it. Each run starts facing right, the way the knight is drawn (KN1-1), so the first forward attack goes where the player expects (D3).
- Option, off by default: on a computer or controller, the mouse or right stick sets the facing for forward weapons only. Everything else still aims itself. When the right stick is let go, facing follows the riding direction again. Mouse steering and mouse facing cannot both be on: turning one on turns the other off, so one mouse never has two jobs (D4).

- Keys: 1 to 3 pick; R Reroll, B Banish, H Hold, S Skip. Controller: D-pad and A. Controller B is Back and does nothing on the card screen; Escape does not close a hand (LR28; exact rules C6).

## 12. Settings and comfort

| Group | Settings |
|---|---|
| Sound | Master, Music, Effects, each its own slider; mute in background |
| Display | Health bar under the mount On or Off (On by default, LR10); Blood On or Off (On by default; Off turns sprays to dust with the same signal, D50); effect brightness for weapons, explosions and mutations; screen shake 0 to 100; flashing On, Reduced, Off; damage numbers Off, Big hits, All; off-screen arrows; text size 100, 125, 150; graphics quality; frame cap (D49) |
| Danger marks | Both ways of the marks are used, each with a job: the shape says where, the motion inside it says when (LR17, ENEMIES-behaviours.md). Colour-safe: every mark keeps its shape (FX6 lines, lanes, rings); a colour choice for red-green and blue-yellow sight; highlight enemy attacks |
| Controls | Stick floating or fixed, size, dead zone, sensitivity; key remapping; mouse steering or mouse facing, one at a time (D4); right-stick facing; controller vibration and button prompts; every menu can be walked with arrow keys, Tab or the D-pad, and Back is always Escape or B (D51) |
| Gameplay | Pause on focus loss, Quick Chests, card input delay |
| Language | Shown only in a build that ships more than one language. The game is built for translation from the first day; the browser build is in English; which other languages ship is decided with the store release (LR36, D53) |
| Save | Save status, Export code, Import code, Delete with two confirmations |

- Reduce motion is read from the device from the first frame.
- Every setting above is a named setting; defaults go in `BALANCE.md`.

