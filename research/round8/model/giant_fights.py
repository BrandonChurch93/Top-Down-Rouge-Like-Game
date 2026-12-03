#!/usr/bin/env python3
"""Kill time of every giant fight of the eight lands, read from the balance model.

The cells table of the model samples six levels, and only two of them hold a giant
(land 1 level 1 and land 8 level 1). This script plays the 24 giant fights of
ENEMIES-bosses.md, section 5, as the expected rider and as the all-upgrades rider,
300 seeds a cell (the cells table's count), and prints each fight's median kill
time beside its band of BALANCE.md, section 1.

Run from this folder:
    python3 giant_fights.py corrected > giant_fights_corrected_output.txt
    python3 giant_fights.py plan > giant_fights_plan_output.txt
`corrected` plays balance_model_corrected.py (a giant at giant_hp_share).
`plan` plays game-plan/model/balance_model.py as it is (every giant at the full
Boss class); a third word may give another path to that file.

The campaign runs first, as in the model's main(), because it sets the expected
rider's ranks on every level. Fight times have no printed spread, so a reading
outside its band is not met as it reads (BALANCE.md, Targets met or not).
"""
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def mmss(sec):
    return f"{int(sec) // 60}:{int(sec) % 60:02d}"


def main():
    which = sys.argv[1] if len(sys.argv) > 1 else "corrected"
    corrected = load(os.path.join(HERE, "balance_model_corrected.py"), "balance_model_corrected")
    if which == "corrected":
        M = corrected
        title = "balance_model_corrected.py (a giant at giant_hp_share %s)" % corrected.S["GIANT_HP_SHARE"]
    elif which == "plan":
        path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "..", "..", "..", "game-plan", "model", "balance_model.py")
        M = load(path, "balance_model_plan")
        title = "game-plan/model/balance_model.py as it is (every giant at the full Boss class)"
    else:
        sys.exit("say corrected or plan")
    fights = corrected.GIANT_FIGHTS
    # the bands of BALANCE.md, section 1: (expected, all upgrades), by the fight's place in its level
    bands = {"middle": {"expected": (30, 70), "all": (20, 60)}, "last": {"expected": (25, 60), "all": (15, 45)}}
    print("Giant fights, MEASURED from", title + ", not from play.")
    print("300 seeds a cell; the kill time is the median over the runs that reached the fight; the campaign (40 seeds an attempt) ran first.")
    print("Bands (BALANCE.md, section 1): middle boss 30 to 70 s for the expected rider and 20 to 60 s for all upgrades; "
          "last boss of a level 25 to 60 s and 15 to 45 s.")
    print()
    M.campaign(n=40)
    print("| Land | Level | Clock time | Place | Rider | Ranks | Clear rate | Kill s | Band s | Reads |")
    print("|" + "---|" * 10)
    under = over = met = 0
    for land in range(1, 9):
        for (level, place) in fights[land]:
            boss_times, end_t, _ = M.schedule(level)
            times = list(boss_times) + [end_t]
            kind = "last" if place == len(boss_times) else "middle"
            for rn in ("expected", "all"):
                c = M.cell(land, level, rn)
                ranks = sum(M.rider(rn, land, level)["ranks"].values())
                k = c["boss"][place]
                lo, hi = bands[kind][rn]
                if k is None:
                    reads = "no run reached it"
                elif k < lo:
                    reads = f"not met as it reads ({lo - k:.0f} s under)"
                    under += 1
                elif k > hi:
                    reads = f"not met as it reads ({k - hi:.0f} s over)"
                    over += 1
                else:
                    reads = "met"
                    met += 1
                ks = "-" if k is None else f"{k:.0f}"
                print(f"| {land} | {level} | {mmss(times[place])} | {kind} | {rn} | {ranks} | {c['clear'] * 100:.0f}% | {ks} | {lo} to {hi} | {reads} |", flush=True)
    print()
    print(f"Rows met: {met}. Rows under their band: {under}. Rows over their band: {over}.")


if __name__ == "__main__":
    main()
