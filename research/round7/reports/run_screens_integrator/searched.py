#!/usr/bin/env python3
"""What was searched for under each ruling, in the base copy of game-plan/SCREENS-run.md.

    python3 searched.py /tmp/run_screens_integrator/base > searched.txt

Plain words, no patterns: each term is looked for as written, letter case ignored.
Prints, per ruling, each term with the base lines that hold it. Stdlib only.
"""
import sys

TERMS = [
    ("LR334", ["LR-U5", "LR302", "px table", "superseded", "Composed size and place"]),
    ("LR335", ["levelups_waiting", "level-ups waiting", "+{n}", "run.card.queue", "{from} of {to}", "waiting", "queued", "pending"]),
    ("LR336", ["125%", "150%"]),
    ("LR337", ["key cap", "controller cap", "glyph", "keycap", "key hint", "Pause button"]),
    ("LR338", ["floating", "fixed", "touch stick", "joystick", "virtual stick", "thumb", "103 pt", "ring appears"]),
    ("LR339", ["324 L^2", "225 L^2", "View choice", "zoom pick", "Recommended", "Option B"]),
    ("LR340", ["first_chest", "first-chest", "three sentences", "Four `ui.caption`"]),
    ("LR341", ["Hold to ride", "run.teach.ride", "device last used", "active input", "active-device", "mouse"]),
    ("LR342", ["05:00", "first boss warning", "trace", "Layout fixture"]),
    ("LR343", ["land-rule", "land rule", "Borderland Keep"]),
    ("LR344", ["five kinds", "longest name", "longest boss name", "one layout", "boss kinds"]),
    ("LR345", ["banner.danger", "kind word", "kind label", "shortened", "LORD"]),
    ("LR346", ["got away", "run.boss.escaped", "escaped"]),
    ("LR347", ["no extra tile", "Guarded", "Level clear", "LR231"]),
    ("LR348", ["Giant", "plain level boss"]),
    ("LR349", ["pick_hold", "pick_banish", "pick step", "Held", "Back cancels", "Back does nothing"]),
    ("LR350", ["on focus/hover", "hover", "helper"]),
    ("LR351", ["key cap", "trailing end"]),
    ("LR352", ["+1 XP", "LR234"]),
    ("LR353", ["48 pt", "8 pt", "does not scroll", "never scroll"]),
    ("LR354", ["Banish confirm", "`Cancel`", "default focus", "focus on"]),
    ("LR355", ["Redraw (0)", "Redraw (1)", "redraw_dim", "Used this run", "Redraw"]),
    ("LR356", ["run.chest.gold", "run.chest.overflow", "war chest", "war_chest", "overflow"]),
    ("LR357", ["Quick Chests", "Quick", "skipped reveal"]),
    ("LR358", ["Skip", "tap anywhere", "LR144", "card_input_delay_s"]),
    ("LR359", ["card_input_delay_s", "0.35", "first card in focus", "Not now"]),
    ("LR360", ["2 to 3", "two or three", "ready change", "no cap", "Not now", "Barding"]),
    ("LR361", ["run.evolve.continue", "Continue`"]),
    ("LR362", ["Hits taken", "20015", "07:42"]),
    ("LR363", ["LR223", "Build", "Stats", "scroll"]),
    ("LR364", ["background", "rotation", "rotat", "interrupt"]),
    ("LR365", ["Save and leave", "Progress cannot be saved", "Retry save", "Storage"]),
    ("LR366", ["End the run", "Restart", "returns to Leave", "returns to Pause"]),
    ("LR367", ["Kept {amount} gold", "restart_kept", "Found banner", "last run"]),
    ("LR368", ["75 / 150", "0 / 150", "Revive"]),
    ("LR369", ["vignette", "local dim", "LR153", "FALLEN", "crimson", "fog", "tint"]),
    ("LR370", ["CONTROLLER LOST", "controller lost", "fresh press", "RESUME"]),
    ("LR371", ["Mount won", "is open.", "Weapon revealed", "Look won", "look_won"]),
    ("LR372", ["{achievement}", "achievement", "of {count}"]),
    ("LR373", ["Unopened chests", "1,310", "1,250"]),
    ("LR374", ["NEXT LEVEL", "CONTINUE", "run.victory.next", "run.victory.continue"]),
    ("LR375", ["Giant Boar Raider", "boss ring"]),
    ("LR376", ["age-rating", "age rating"]),
    ("LR377", ["scroll frame", "sample D", "six damage rows"]),
    ("rule PN (LR346, LR367)", ["How long it stays", "passing notice", "notice"]),
    ("rule DR (LR350, LR355)", ["dimmed", "says why", "reason"]),
    ("LR333 (3), (8), (10)", ["mark_paint_outset_L", "0.47 L", "0.15 L", "0.40 L", "0.60 L", "footprint", "sample point", "dodge", "LR333"]),
    ("LR467", ["Cantor", "bolt", "ground mark", "telegraph", "Ram lane", "projectile", "LA8", "MW1", "LR467"]),
    ("LR472 (1), (2)", ["LR472", "widest", "grows with", "locked", "padlock", "placeholder", "not judged"]),
    ("LR473", ["LR473", "preview", "wind-up", "family"]),
    ("LR474", ["LA7", "P8-B1", "LR474"]),
    # the lead's answer A17 of 6:40 PM MT (lead/integrate2/LEAD-ANSWERS.md), looked for after it came
    ("answer A17 point 2 (LR340, N6)", ["Four lightweight", "teaching captions", "four captions", "mouse button", "active-device"]),
    ("answer A17 point 3 (N6, LR90)", ["Mouse press", "mouse_control_mode", "steers the knight", "mouse"]),
    ("answer A17 point 4 (LR360)", ["2 to 3"]),
    ("answer A17 point 5 (LR354, N5)", ["full-width `Banish`", "Banish confirm", "stacked"]),
    ("answer A17 point 6 (LR370)", ["clicking `RESUME`", "tapping `RESUME`", "RESUME"]),
    ("answer A17 point 7 (LR371)", ["Weapon revealed on a lost run", "unlocks stick", "things-won", "things won"]),
    ("answer A17 points 8 and 9 (LR151)", ["LR151", "`LR26`", "Single `CONTINUE` button", "`DR-14`"]),
    ("answer A17 point 10 (LR339)", ["pick gameplay zoom", "lock gameplay zoom"]),
]


def ranges(xs):
    out, s, p = [], None, None
    for x in xs:
        if s is None:
            s = p = x
        elif x == p + 1:
            p = x
        else:
            out.append("%d" % s if s == p else "%d-%d" % (s, p))
            s = p = x
    if s is not None:
        out.append("%d" % s if s == p else "%d-%d" % (s, p))
    return ", ".join(out)


def main():
    root = sys.argv[1]
    lines = open(root + "/game-plan/SCREENS-run.md", encoding="utf-8").read().split("\n")
    low = [l.lower() for l in lines]
    print("searched.py: words looked for in the base game-plan/SCREENS-run.md (%d lines), letter case ignored" % (len(lines) - 1))
    for name, terms in TERMS:
        print()
        print(name)
        for t in terms:
            hits = [i + 1 for i, l in enumerate(low) if t.lower() in l]
            if not hits:
                print("  `%s`: no line" % t)
            elif len(hits) > 40:
                print("  `%s`: %d lines, first %s, last %d" % (t, len(hits), ranges(hits[:8]), hits[-1]))
            else:
                print("  `%s`: %d lines: %s" % (t, len(hits), ranges(hits)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
