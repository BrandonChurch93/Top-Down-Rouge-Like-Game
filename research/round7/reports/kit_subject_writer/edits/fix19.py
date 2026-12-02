# KIT-19 (Dec 2, 2026): the route of his music files. 01 line 76. Ran once.
def rep(p,a,b):
    s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(a[:60],s.count(a)); open(p,'w',encoding='utf-8').write(s.replace(a,b))
rep('out/kit/01-BRIEF.md',
 "When he has answered, his files are named to the build by an addendum of Project Planner and stand in `sound.musicFiles`. Until then the plan's list stands: `game-plan/SOUND.md`, section 7, and `game-plan/sound/music.tsv`.",
 "The list of the places was put to him as the Music Plan, sent by Partner on Dec 2, 2026, at 2:30 PM MT (STATED by Partner; a PROPOSAL, the picks are his); its copy is `game-plan/sound/MUSIC-PLAN.md`. Before the build chat exists he gives the files to Project Planner, who lays them in the repo and names them in `sound.musicFiles`. From the start of the build chat on he gives them to the build chat, and the Builder takes each in by the rule of `kit/06-ASSETS.md`, Music and sounds. No addendum is needed for a music file. The places are the rows of `game-plan/SOUND.md`, section 7, and `game-plan/sound/music.tsv`.")
