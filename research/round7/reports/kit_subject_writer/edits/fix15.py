# KIT-15 (Dec 2, 2026): the mends of kit_subject_writer. Ran once.
H='`research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`'
def rep(p,a,b):
    s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(a[:60],s.count(a)); open(p,'w',encoding='utf-8').write(s.replace(a,b))
P1='out/kit/01-BRIEF.md'; P2='work/02-body.md'
# Q (01 line 76)
rep(P1,'"I can use royalty, free music". Music he supplies is cleared (`kit/shared/HOUSE-RULES.md`, rule 16). The Builder asks once, in a status, which files he will supply, and carries on. The film',
 '"I can use royalty, free music". HIS, Dec 2, 2026, 2:03 PM MT ('+H+', message 3): "I\'ll be supplying royalty, free music that is completely allowed for this product". No music is generated and no credit goes to music. He picks the tracks himself, probably before the build chat starts (the same file, message 5). When he has answered, his files are named to the build by an addendum of Project Planner and stand in `sound.musicFiles`. Until then the plan\'s list stands: `game-plan/SOUND.md`, section 7, and `game-plan/sound/music.tsv`. The stingers are music and come with the tracks: supplied, or cut on the build machine from the head or the end of a track (`game-plan/SOUND.md`, 5.6). Music he supplies is cleared (`kit/shared/HOUSE-RULES.md`, rule 16). The first status tells him which places still have no file of his, from that list, and asks for them once; a place with no file is silent, the status says which, and music never holds a gate. The film')
# answer 11 (01 line 78)
rep(P1,'[11 labs = ElevenLabs]. The list of sounds and the proposed budget are `game-plan/SOUND.md`; the number is his to state. He states it',
 '[11 labs = ElevenLabs]. He wants a test first. HIS, Dec 2, 2026, 2:00 PM MT ('+H+', message 2): "Of course I\'d want to do a test first with a few tokens to get out some of the side effects to make sure they sound good before I approve the whole budget" [tokens = credits; side effects = sound effects]. The test is the first batch of `game-plan/SOUND.md`, and it too waits for his number. The list of sounds and the proposed budget are `game-plan/SOUND.md`, sections 3 and 9.5; the first status puts them to him plainly and asks for the number of the test (`kit/08-BUILD-ORDER.md`, Phase 0). The number is his to state. He states it')
# K (01 line 79)
rep(P1,'- Mix: deterministic offline mix from `cut/CUTLIST.json` at `not stated`, `not stated`, true peak under `not stated`. Every frame reads with sound off. This line is the film\'s: its sample rate, its loudness and its true peak are not stated by Brandon and are set in the film addendum.',
 '- Mix: deterministic offline mix from `cut/CUTLIST.json` at a sample rate, a loudness and a true peak that Brandon has not stated; the film addendum sets them. Every frame reads with sound off. This line is the film\'s.')
# C (01 lines 91 and 93)
rep(P1,'The address is `hosting.liveAddress` in `config/showcase.json`. The portfolio button',
 'The address is `hosting.liveAddress` in `config/showcase.json`; it is a Vercel project of Brandon\'s, in his words in `AGENTS.md`. The portfolio button')
rep(P1,'Its address is `hosting.publicReviewPage` in `config/showcase.json`.',
 'Its address is `hosting.publicReviewPage` in `config/showcase.json`. Where it is published is under Partner\'s audit (Dec 2, 2026); the kit keeps its source in `review/` and follows the house rule in force when the film is done.')
# K (02 lines 86, 88, 97, 119, 121)
rep(P2,'\nRemove this section for a film-only project.\n','\nDusk Knight is a game for the browser, so this whole section applies.\n')
rep(P2,'See `kit/shared/HOUSE-RULES.md`, Portfolio Live link (interactive 3D + film Live link goes to this interactive page; every film still has its public review page).',
 'See `kit/shared/HOUSE-RULES.md`, Portfolio Live link: for a game the portfolio\'s button reads `Play it`, and the film has its public review page (`kit/01-BRIEF.md`, Deliverables).')
rep(P2,'minimum touch target `set in the plan` (`game-plan/GAME-PLAN-settings.md`','minimum touch target a setting of the plan (`game-plan/GAME-PLAN-settings.md`')
rep(P2,'- Quality levels: auto-probe `none in the plan` frames, step down below `none in the plan`, because the plan has no automatic step down. The player',
 '- Quality levels: auto-probe and automatic step down are not in the plan, and Brandon has stated neither. The player')
rep(P2,'max total audio size `not stated`: Brandon states none and the plan gives sound no size of its own.',
 'Brandon states no largest size for the audio, and the plan gives sound no size of its own.')
# M (02 line 99)
rep(P2,'and config; no em dashes or exclamation points.','and config; no em dashes. STATED by Partner, Dec 2, 2026: no long dashes in copy written for him is his stored rule.')
# A (02 line 129): which hours rule 54 means for a unit of the game
rep(P2,'whose each one is: `PLAN.md`, `## Counts`).\n\n| Unit | Built in |',
 'whose each one is: `PLAN.md`, `## Counts`). The quality hours of rule 54 are, for the game\'s units, the game\'s share of the hours (`AGENTS.md`, The clock; `kit/08-BUILD-ORDER.md`).\n\n| Unit | Built in |')
# 01 line 8: where the quotes are copied from, now that two of them are of the afternoon of Dec 2, 2026
rep(P1,'each quote is copied from `PLAN.md` at commit `5cf695e2`. Words of a file',
 'each quote is copied from `PLAN.md` at commit `5cf695e2`, or, for his words of the afternoon of Dec 2, 2026, from '+H+', which the line then names. Words of a file')
rep(P1,'A reading of dictated words stands in square brackets after the quote, as `PLAN.md` gives it.','A reading of dictated words stands in square brackets after the quote, as `PLAN.md` or that file gives it.')
# 01 line 91: the heading of AGENTS.md that holds his words on the host (named by kit_rules_writer, 2:16 PM MT)
rep(P1,"in his words in `AGENTS.md`. The portfolio button","in his words in `AGENTS.md`, The live address. The portfolio button")
