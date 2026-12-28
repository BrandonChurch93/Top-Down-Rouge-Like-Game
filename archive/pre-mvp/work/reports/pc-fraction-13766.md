# PC 125% keyboard Level Up

On `3222d457`, the first two keyboard hands could show duplicate New labels and omit the transfer to the HUD even though both picks were awarded. The opening badge and choice presenters excluded smaller 125% layouts whose backing canvas exactly matched the computer reference.

The fix reuses the existing badge, flight and reduced-motion presenters. For the added keyboard path, the screen must be non-touch, scale at least one half but below one, density above one, and scale times density exactly one backing pixel per design unit. The window, layout, safe area and block must match the full reference with no insets. The 150% dense path still requires half scale at 2×. Mouse and touch eligibility, input intent, game rules, stored data and replay are unchanged.

## Mounted-game evidence

The same six cases in `tests/app/pc-fraction-13766.test.ts` ran before and after the change. The test counts New labels against independently submitted card faces, checks each choice step and compares the landing with the seated HUD. It separately checks the Digit2 Blight and Digit1 Bell grants and recorded picks.

| Profile | Before | After |
| --- | --- | --- |
| 1280×720 at 1.5× and 960×540 at 2×, full motion | Duplicate New labels; 0/16 flight steps per pick | One New per eligible face; 16/16 steps per pick |
| 1280×720 at 1.5×, reduced motion | Duplicate New labels; 0/24 receiving rings per pick | Correct labels; stationary fade and 24/24 rings per pick |
| Corresponding three 1× controls | All passed | All passed |

Plan and TypeScript checks passed. Separate stock runs passed 6/6 regression cases, 54/54 adjacent cases in 10 files and 64/64 integrated cases in 23 files, with no skips or todos. These checks observe draw submissions and game state, not physical displays or rasterized pixels.
