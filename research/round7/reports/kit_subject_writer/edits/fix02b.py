import re
p='work/02-body.md'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:80]); s=s.replace(a,b)
rep("Where this file and a plan file disagree on what a thing does, the plan file wins, and the rulings of `game-plan/LEAD-RULINGS.md` (written LR and a number) win over every plan file.",
    "Which file wins where two disagree is `kit/00-README.md`, Which file wins; this file does not restate it. A ruling is written LR and a number and stands in `game-plan/LEAD-RULINGS.md`.")
rep("(two phone pictures, one picture of both side by side, and `NOTE.md`)","(the Flat picture, the Tilted picture, the board of both, and `NOTE.md`)")
rep("is `research/round7/compose/list/` (`SCREENS-run.md`, `SCREENS-menus.md`, `screens_run.json`, `screens_menus.json`).",
    "is in `research/round7/compose/list/`: `research/round7/compose/list/SCREENS-run.md`, `research/round7/compose/list/SCREENS-menus.md`, `research/round7/compose/list/screens_run.json` and `research/round7/compose/list/screens_menus.json`.")
rep("max total audio size `not stated; the whole game's size is tracked as game-plan/STORES.md, section 4 says`.",
    "max total audio size `not stated`: Brandon states none and the plan gives sound no size of its own. The size of the whole build is tracked and has its line in `game-plan/STORES.md`, section 4.")
# ACE2 out (ruling APPROVED-1), MO1-1 to confirm
rep("| `The look in motion` | `ACE2` | The look of the two short videos he approved the look of: a still of the motion test. | It is a look reference, not a rule of the game. |",
    "| The look in motion | None by id. He approved the look of the videos and has named no still picture (`PLAN.md`, the end of the section of about 7:20 PM MT, Nov 27, 2026) | The look of the motion test clips, read by Project Planner as the look called ACE2 as seen in motion. Its record is `research/motion-test/README.md`; the still of that test is a working picture. The look itself is `kit/04-LOOK.md`. | It is a look, not a rule of the game. |")
rep("`UI17-1`, `ACE2` |","`UI17-1` |")
rep("| `MO1-1`, `MO7-1`,","| `MO1-1` (to confirm), `MO7-1`,")
rep("`KN1-1`; `MO1-1`, `MO7-1`,","`KN1-1`; `MO1-1` (to confirm), `MO7-1`,")
rep("| `KN1-1`, `MO1-1`, `LA1`,","| `KN1-1`, `MO1-1` (to confirm), `LA1`,")
rep("The column of approved references gives the ids of the pictures Brandon approved in his words;",
    "The column of approved references gives the ids of the pictures Brandon approved in his words (`MO1-1` is Project Planner's reading of his word for the horse and is marked to confirm; `PLAN.md`, the section of about 12:50 PM MT, Nov 28, 2026);")
# part names without code marks
lines=s.split('\n'); inparts=False; out=[]
for ln in lines:
    if ln.startswith('| Part or group |'): inparts=True
    elif inparts and not ln.startswith('|'): inparts=False
    if inparts and ln.startswith('| `'):
        ln=re.sub(r'^\| `([^`]+)` \|', r'| \1 |', ln)
    out.append(ln)
s='\n'.join(out)
# settled differences: eight
rep("six, each his alone, each also in `config/showcase.json`, `settled`.","eight, each his alone, each also in `config/showcase.json`, `settled`, which names the approved pictures each one touches.")
rep("""  6. Achievements, not Deeds. HIS (Nov 28, 2026, about 12:50 PM MT): "Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users."
""","""  6. Achievements, not Deeds. HIS (Nov 28, 2026, about 12:50 PM MT): "Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users."
  7. The mutations are renamed. The names come from the plan (`game-plan/GAME-PLAN-systems.md`, section 7) and never from a label on a picture. HIS (Nov 28, 2026, about 5:20 PM MT): "But we gotta rename those mutations. Everything is just something step and they don't all apply to the feet anymore."
  8. The effects of Round 3 are not the effects of the game. The finished views `SC1` to `SC6` still show them; the effects built are those of `FX4` and `FX5`. HIS (Nov 28, 2026, about 12:50 PM MT): "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better."
""")
rep("  4. Danger marks are filled. HIS","  4. Danger marks are filled. The finished views `SC1` to `SC6` still show the unfilled marks of Round 3. HIS")
rep("The effects he then approved are those of Round 4.","The effects he then approved are those of Round 4. Where an approved picture still shows a Round 3 effect, this is settled difference 8 above.")
open(p,'w',encoding='utf-8').write(s)
