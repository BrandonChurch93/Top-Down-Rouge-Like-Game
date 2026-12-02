p='../lead/drafts/P2C-194-OPEN.md'; t=open(p).read()
i=t.index("Written at 3:37 AM MT"); j=t.index("\n",i)
t=t[:i]+"Written at 3:37 AM MT, Wed Dec 2 (clock read) and brought up to CLOCK (clock read), with `lead/mail/p193/NOTES.md` at NLINES lines (its last entry: your 5:03 AM MT mail to the gallery builder), `lead/mail/in/REF-CHAT-mail44-dec2-received-448am.txt` the newest mail of the reference chat and `lead/mail/p196/in_tool_459am.txt` the newest of a builder. `NOTES` below is `lead/mail/p193/NOTES.md`."+t[j:]
i=t.index("## Two places pull apart and no mail says which governs"); j=t.index("## Not placed under a letter")
t=t[:i]+"""## Two places pull apart and no mail says which governs (2 lines)

- (v) (9) against (v) (6) and (c) (28), the cure of the Store's known item 4 (a prompt's title smaller than its body). Your 2:57 AM MT mail (NOTES line 1643) and your list of 3:05 AM MT (NOTES line 1697, letter J) say `where one line does not hold it at its own size it takes two`. Your own line to the Store writer at 5:00 AM MT (NOTES line 2142) says `with the cure in words as ruled (a third line for the title)`. The library builder's `STAMP-24.md` says of J: `a third line is the way out there`. Two lines or a third line: the 5:00 AM line names the earlier ruling and gives other words. I did not choose: (v) (6) and (c) (28) keep the first, (v) (9) keeps the 5:00 AM words.
- (v) (9) against (v) (4), the Store's tail at an end stop. At 3:06 AM MT you took his figure of 43.5 and his build of 3:05 AM: `43.5 replaces 35` as (v) (4) has it. Your own line to the Store writer at 5:00 AM MT (NOTES line 2142) says `say that the tail of 35 clears it`, and in the same line `Your store.py of 3:05 AM MT stands`. I did not choose: (v) (4) keeps 43.5, (v) (9) keeps the 5:00 AM words.

Settled before: the line of 4:13 AM MT (what is withdrawn for the foot), by your 4:14 AM MT mail (NOTES line 2021); it is written into (b) (4).

"""+t[j:]
i=t.index("## One sentence left open on your word"); j=t.index("## Struck: the six lines")
t=t[:i]+"""## Left open in the draft, each on your word

- (a) (9), (ab), (ac)'s counts and stand-ins, and the head line: yours, after the writers' read. (a) (9) is still the bare head `Round 4, the last drawing round.`; the load and what you asked of the writers stand after it as (a) (10) and (a) (11), so that no number moved. Fold them into (9) if you want them there.
- (c) (32): the library builder's PROPOSALS at the end of `round7/layout_library_builder/STAMP-24.md` (twelve lines on items 1 to 15, seven on the additions). Your 4:53 AM MT mail says they are ruled in (c) after the writers' read. The point says they are not written yet.
- (i) (10) and (c) (32), G: the cure in words of the two line name's air under the tags' foot. Your own line says you rule it after your look at `hand_focus_first_card` on the iPad. Not written.
- Closed: (d) (13), ruling 2. The result of `check_lay --quick` on the live tree is written in (exit 0, 84 calls, 0 not as they should be, STATED by the tool builder, 4:55 AM), and (d) (14) holds the load.
- Not known at this minute, and so not in the draft: the ready lines of 5:50 AM MT, the snapshot, the farm's draw, `round 4 drawn`, `round 4 read`, whether the six cosmetic hands build and pass, whether the three writers' cures of the falls hold.

"""+t[j:]
a="## For your eye (no two places pull apart; nothing chosen)\n\n"
assert t.count(a)==1
t=t.replace(a,a+"""- After your 5:01 AM MT mail, new parts, none renumbered: (a) (10), (11); (b) (16); (c) (32), (33), (34); (d) (14); (f) (16); (g) (16), (17); one part of round 4's own lines at the end of each writer's point, (h) (6) to (aa) (7); (i) (11) the six cosmetic hands; (t) (7) the Stable ruling of 4:17 AM MT with (t) (8) the own lines; (ac) (4) the page by piece.
- The writers' own lines are written close to your words, the writer in the third person. Where a line repeats what an earlier part of the same point holds, I left the repeat in and did not check each repeat word for word against the earlier part; the two open lines above are what I found where they differ.
- (b) (16) and (c) (33): the 21 layouts stand as MEASURED by the library builder (his 4:40 AM mail) and the 15 rows as written by you from his count, as NOTES line 2079 has it. Your 5:01 AM MT mail, point 5, marks neither.
- (c) (32): the builder's mail says he counted `on the live pair only, not the round 4 pair`; your mail says `counted on the old text pair`. The point says the old text pair and not round 4's.
- (f) (13) says no layout names a `card.frame.cosmetic` frame, MEASURED by you in round 2's snapshot, and so agreed K21 with the reference chat. Round 4's six hands name all six ((i) (11), (c) (34)). No mail of yours to the reference chat says so yet; (f) (13) is left as it was.
- (g) (16): Errata 1 is given as STATED by the reference chat, with your fetch and your sentence that you have not read the errata against the report. The check of your records that cite section b of the kit report is owed at the closing pass and is not made by me.
- (ac) (4): the gallery builder's mail says 14 rows are drawn nowhere and one is not mapped (O2); your note says fifteen rows are drawn on no picture and lists them. Both stand in the part, each under its name.
- (t) (7): the Stable ruling says of itself only that the recommendation is taken. I wrote that it replaces the step of (t) (5), since (5) is where the step was taken at 3:06 AM MT, and (5) now ends on a pointer to (7).
- (a) (11): the bar of Nov 30 is named by a pointer to (a) (8) and not quoted a second time. NOTES line 2119 holds the quote with a curled apostrophe; (a) (8) keeps it as it stood.
- Not written into any point: your 4:57 AM MT sentence to the tool builder that one line of `dk/widgets.py` may change on your order (it is (c) (34)); the tool builder's two low lines of 4:59 AM (75 MB freed; the cutter's points 2 and 4 in scratch, about an hour); the Phase 24 lines of Mail 44, point 3 (Round 6 work, no kit part).
""")
open(p,'w').write(t)
