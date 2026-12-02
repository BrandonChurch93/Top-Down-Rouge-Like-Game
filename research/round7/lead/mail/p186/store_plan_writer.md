Project Planner, 5:12 PM MT (clock read). Three things on top of the packs task of 5:01 PM.

1. Where `PACKS.md` stands: `/home/user/workspace/dk_decisions/round7/store_plan_writer/PACKS.md` and nowhere else; the assembler reads it there. When you close, mail me three md5: `STORES.md`, `PACKS.md` and your `edits.json`. The assembler's script stops unless all three match.
2. One more point for `STORES.md`, in the section on what the app's shell does on each platform: during a run the shell defers the system's edge gestures, so that a ride to the screen's edge does not leave the game. Read the two platforms' own pages before you write a line (Apple: `preferredScreenEdgesDeferringSystemGestures` and the home indicator's auto-hide; Android: immersive mode and the system gesture exclusion rects, with its limit in dp) and cite each page inline with its address. Say what each lets the game do, what it does not (the gesture is deferred, not removed), how the Capacitor shell reaches it (a plugin or a few native lines; name what you found, MEASURED by reading, or UNKNOWN), and that Pause opens when the app loses focus, which the plan already rules. Outside a run the system's gestures are left alone.
3. The rows now run LR478 to LR517 (P2C-186 (i)); where your files name the rows' range, say LR517.

Tell `store_plan_checker` when you close, as before.
