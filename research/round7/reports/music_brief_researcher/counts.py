#!/usr/bin/env python3
# counts.py: every MEASURED number of MUSIC-RESEARCH.md and MUSIC-ADDITIONS.md comes from here.
# Inputs are typed from the pages named in sources.tsv (read Dec 2, 2026) and from Partner's version 2.
def s(t):
    m, sec = t.split(':'); return int(m) * 60 + int(sec)
def mmss(x):
    return f"{int(x)//60}:{int(x)%60:02d}"

print("== Survivor.io fan list: lengths from the time marks ==")
marks = ["0:00","0:32","1:04","1:36","3:00","4:04","5:24","6:38","7:40","8:42","10:02","11:06","12:26","13:36","15:18","15:52","16:40"]
names = ["Main Background","CG 01 BGM","LaoHuJi BeiJing BGM","Mission GoldMine BGM"] + [f"Mission{i}_BG" for i in range(1, 11)] + ["Boss Zhan BG","BossZhanBG_Final"]
sec = [s(marks[i+1]) - s(marks[i]) for i in range(len(marks)-1)]
for n, d in zip(names, sec): print(f"  {n}: {d} s")
mission = sec[4:14]
print("  entries:", len(names), "| mission min/max:", min(mission), max(mission), "| boss:", sec[14], sec[15])

print("== Dusk Knight: time on a land track (Partner's version 2: nine levels of 10 minutes, the tenth 15) ==")
land_min = 9 * 10 + 15
print("  minutes in one land:", land_min)
for L in ["2:00", "3:00", "4:00", "6:00", "8:00"]:
    print(f"  track {L}: plays {land_min*60/s(L):.1f} times in a land, {600/s(L):.1f} times in a 10 minute level")
print("  with a second track from level 6: first track", 5*10, "minutes, second", 4*10+15, "minutes;",
      f"at 3:00 that is {50*60/180:.1f} and {55*60/180:.1f} plays")

for L in ["2:00", "4:00", "6:00"]:
    print(f"  track {L}: plays {1800/s(L):.1f} times in 30 minutes of play")
print("== Other games: plays of the stage track in one run ==")
def plays(label, run_s, lo, hi):
    print(f"  {label}: run {mmss(run_s)}, tracks {lo} to {hi}: {run_s/s(hi):.1f} to {run_s/s(lo):.1f} plays")
plays("Vampire Survivors, 30:00 stage, disc 1 tracks 2 to 12", 1800, "2:13", "3:56")
plays("Halls of Torment, 30 minute run, six area tracks", 1800, "5:56", "8:05")
plays("Survivor.io, 15 minute chapter, ten mission tracks", 900, "1:02", "1:42")
plays("Survivor.io, 8 minute chapter, ten mission tracks", 480, "1:02", "1:42")

print("== Brotato: length of a full run from the wave lengths ==")
waves = [20 + 5*i for i in range(8)] + [60]*11 + [90]
print("  waves:", len(waves), "| total:", sum(waves), "s =", mmss(sum(waves)))

print("== Track counts ==")
counts = [("Halls of Torment, sold soundtrack", 17), ("Halls of Torment without the nine Bardsong files", 17-9),
          ("Brotato, stock tracks", 6), ("Brotato, with the five streamer-mode tracks", 6+5),
          ("Chronicon: Survivors, sold soundtrack", 13), ("Survivor.io, fan list entries", len(names)),
          ("Darkest Dungeon, deluxe soundtrack", 18), ("Dead Cells, first 25 rows of the wiki table (the 2017 album)", 25),
          ("Dead Cells, all rows of the wiki table", 49), ("Soulstone Survivors, sold soundtrack", 29),
          ("Hades, soundtrack", 30), ("Nuclear Throne", 36), ("Vampire Survivors, sold soundtrack", 134),
          ("Vampire Survivors, in the game per its wiki", 227)]
for n, c in counts: print(f"  {c:4d}  {n}")
print("== Dusk Knight sets ==")
print("  Partner's 13:", 1+8+2+2, "(1 menu, 8 lands, boss and lord, win and loss)")
print("  13 plus Partner's six extras:", 13 + 1 + 8 + 1 + 1 + 1 + 1)
print("  my order: 13, +1 Dawn Archon =", 14, ", +1 ending and credits as one piece =", 15,
      ", +1 second track for land 1 =", 16, ", +7 for the other lands =", 23, ", +2 world map and store =", 25)
print("== Area shape of the two nearest games, scaled ==")
print("  Halls of Torment: 6 areas -> 6 area + 1 lord + 1 camp =", 6+1+1, "; the same shape for 8 lands =", 8+1+1)
print("  Chronicon: Survivors: 6 areas -> 1 camp + 6 level + 6 boss =", 1+6+6, "; the same shape for 8 lands =", 1+8+8)
print("== Dead Cells area tracks in the first 25 rows ==")
dc = ["4:37","6:18","6:51","4:55","4:34","4:45","5:12","5:02","3:40","4:09","4:54","5:36","4:26","5:05"]
print("  count:", len(dc), "| min:", mmss(min(map(s, dc))), "| max:", mmss(max(map(s, dc))))
print("== Chronicon level tracks ==")
ch = ["3:02","5:49","4:19","4:53","5:04","3:29"]; chb = ["3:42","4:08","5:02","3:44","3:55","4:28"]
print("  level min/max:", mmss(min(map(s, ch))), mmss(max(map(s, ch))), "| boss min/max:", mmss(min(map(s, chb))), mmss(max(map(s, chb))))
print("== Pixabay searches run ==")
px = ["medieval","lute","war drums","medieval battle","dark forest","swamp","oud","nordic","anvil","dark waltz","procession","tavern",
      "medieval ambient","sad medieval","sacred","nordic folk","pagan","medieval tavern","peaceful medieval","medieval adventure",
      "solemn","majestic","cello","fairytale","blacksmith","drone","dark fantasy","homecoming","twilight","eerie harp","war march","viking"]
print("  searches:", len(px))
print("== Pointers ==")
ptr = {"1 Menu":"Rogue","3 Boss":"Tooth and Claw","5 Win":"The Bannered Mare","9 Scorched Wastes":"Desert","10 Frostpeak Pass":"From Past to Present",
       "11 Ashen Citadel":"Isengard theme","12 Gloaming Glade":"Danse macabre","World map":"Far Horizons"}
print("  filled:", len(ptr), "| of the 13 places:", sum(1 for k in ptr if k[0].isdigit()), "| left empty of the 13:", 13 - sum(1 for k in ptr if k[0].isdigit()))
