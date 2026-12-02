import re,io
p='work/02-body.md'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n, (c,a[:70])
    s=s.replace(a,b)
rep("He flashes when hit, cannot be hurt for a short time after a hit, dies in a death moment, and rises again if a revive is owned. A thin health bar under the mount can be hidden by a setting.",
    "A hit flashes him with an outline pulse and a recoil on his picture alone; a hit never moves him, and after it he cannot be hurt for the time of the setting `safety_after_hit_s`. At no health he dies in a death moment, or rises again if a revive is owned. A thin health bar under the mount can be hidden by a setting.")
rep("A line shows on its own place of the mount (hooves, mane and tail, armour, hide, head, and a halo and wings above it), so that all six can show at once.",
    "Each line shows on its own place of the mount (hooves, mane, armour, hide, head, and a halo and wings above it), so that all six can show at once. Showing every line at once is a working pick.")
rep("A line rises a stage as the knight carries more of its element, and each stage adds a small power. The lines stack. On any mount the same places change.",
    "A line reaches its first stage when a weapon of its element is carried, its second when that weapon reaches a set rank, its third when the weapon evolves. A stage never goes back down in a run, and a new stage shows with a short glow. Each stage adds a small power. The lines stack.")
rep("Armour sets for the knight, dyes for the armour, and a cloth colour for the mount. Looks change nothing in the rules.",
    "Armour sets and dyes for the knight, a banner, a card frame and a cloth colour for the horse. They are looks: the plan ties no number of the knight to one.")
rep("Bought with gold or earned, worn from the Outfitter and the Loadout, seen in play and on every menu that shows the knight.",
    "Most are bought with gold; the prestige sets and the special dyes come from achievements. Worn from the Outfitter, which opens from the Loadout, and seen in play and on every menu that shows the knight.")
rep("and a short guard (the setting `card_input_delay_s`) keeps a held direction from picking a card by accident.",
    "and a short guard (the setting `card_input_delay_s`) passes before a card can be picked, so that a stray thumb picks nothing.")
rep("A lord changes phase in a set moment in which he cannot be hurt and nothing hurts the rider.",
    "A lord changes phase in a break (the setting `lord_phase_break_s`) in which he cannot be hit and is harmless, and every attack of the old phase is cancelled.")
rep("In a large crowd small bodies move by fewer parts (section 9 of that file).",
    "What a large crowd may drop is UNKNOWN until the build is measured: the plan sets no rule and allows no regular to drop its poses, and the poses of a warning and the mark are never dropped (section 9 of that file).")
rep("Ground marks lie under every body. ",
    "A mark lies on the ground; the order in which marks are drawn over each other is the setting `mark_draw_order` (`game-plan/GAME-PLAN-settings.md`, section 3). ")
rep("The player's effects never hide a danger mark, an enemy shot or a pickup. The HUD stays inside the safe box of the window and no control of it sits where the thumb steers (`game-plan/SCREENS-run.md`; the window rule LR515, `game-plan/rulings/LR515.md`).",
    "The setting that dims the player's own effects (`vfx_brightness_pct`) never dims a danger mark, an enemy shot in flight, a pickup or the knight. The HUD stays inside the safe box of the window (the window rule LR515, `game-plan/rulings/LR515.md`), and on the upright phone it stays clear of the lower zone where the thumb steers (`game-plan/SCREENS-run.md`, `## Screen 3: HUD on an upright phone (`UI18-2`)`).")
rep("nothing else in a run needs a second finger, and no HUD control sits in the thumb's zone.",
    "the player steers with one thumb, and the HUD of the upright phone stays clear of that zone.")
rep("minimum touch target `the size in game-plan/GAME-PLAN-settings.md, section 4, Touch controls (LR125)`, plus the window rule:",
    "minimum touch target `set in the plan` (`game-plan/GAME-PLAN-settings.md`, section 4, `### Touch controls`; LR125), plus the window rule:")
rep("phone size `1179x2556 upright and 2556x1179 sideways`, tablet size `2048x1536 (iPad)`,",
    "phone size `1179x2556` upright and `2556x1179` sideways, tablet size `2048x1536` (the iPad),")
rep("- Pickups: gems, coin, food and chests seen on every floor; the status icons no smaller than `status_icon_min_pt` and `hud_status_chip_pt`.",
    "- Pickups: gems in their three tiers, coin, food, the other pickups and chests, each seen on every floor and never dimmed by the setting that dims the player's effects (`game-plan/GAME-PLAN-systems.md`, section 3, `### Pickups`; `vfx_brightness_pct`).")
rep("The smallest sizes on both phones are `game-plan/BALANCE-feel.md`, section 2,",
    "The plan also sets floors for the status icons over an enemy and on the HUD (`status_icon_min_pt`, `hud_status_chip_pt`). The smallest sizes on both phones are `game-plan/BALANCE-feel.md`, section 2,")
rep("Pause (the button, Escape, the controller's button, Back on Android).",
    "Pause (the button on the HUD, or Back: Escape, B on a controller, the back gesture on Android).")
rep("The mount answers on the next step of the rules and reaches full speed by `rider_accel_s`.",
    "The mount turns on the next step of the rules and reaches full speed by `rider_accel_s`.")
rep("`UI11` (Pause and results), ", "`UI11` (Pause, Victory and Defeat), ")
rep("`UI5` and `UI10` (Main), `UI12` (World map), `UI6` (Loadout), `UI7` and `UI15` (Codex), `UI8` (Stable and Outfitter), `UI16` (Store),",
    "`UI5` and `UI10` (Title and Main), `UI12` (World map and Land view), `UI6` (Loadout), `UI7` and `UI15` (Codex), `UI8` (Stable and Outfitter), `UI11` (its third tile, Upgrades), `UI16` (Store),")
rep("`references/drafts/round-5/` and `references/drafts/round-6/` (the rest).",
    "`references/drafts/round-5/` (`EN28` to `EN94`, `PR7` to `PR21`, `SC7`, `SC8`, `AT1` to `AT92`), `references/drafts/round-6/` (the fixes: `EN95` to `EN146`, the later `AT` strips, `SC9`).")
rep("`WE1` to `WE5`, `WE-EV1` to `WE-EV10`, `WE-FU1` to `WE-FU4`, `PA1` to `PA4`, `FX1` to `FX15`. Folders:",
    "`WE1` to `WE5`, `WE-EV1` to `WE-EV10`, `WE-FU1` to `WE-FU4`, `PA1` to `PA4` (relics and pickups), `FX1` to `FX15`. Folders:")
# units table: plain prose cells
def unit_row(m):
    cells=m.group(0)
    return cells
lines=s.split('\n'); out=[]
inunits=False
for ln in lines:
    if ln.startswith('| Unit | Built in |'): inunits=True
    elif inunits and not ln.startswith('|'): inunits=False
    if inunits and ln.startswith('| `') :
        c=ln.split(' | ')
        # c0 unit, c1 phase, c2 covers, c3 keys, c4 views
        c[2]=c[2].strip('`')
        c[4]=c[4].rstrip(' |').strip('`')+' |'
        if c[3].startswith('`all of') or c[3].startswith('`set by'): c[3]=c[3].strip('`')
        ln=' | '.join(c)
    out.append(ln)
s='\n'.join(out)
s=s.replace('| all of config/showcase.json, keys |','| all of `config/showcase.json`, `keys` |')
open(p,'w',encoding='utf-8').write(s)
