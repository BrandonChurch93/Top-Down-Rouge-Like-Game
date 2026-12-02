"""Builds cue_list.md. Every quote is checked against its file and line at the repo's HEAD (read only)."""
import subprocess, sys
R='/home/user/workspace/tdr_r6/'; GP='game-plan/'
head=subprocess.check_output(['git','-C',R,'rev-parse','--short','HEAD']).decode().strip()
cache={}
def line(f,n):
    if f not in cache: cache[f]=open(R+f).read().split('\n')
    return cache[f][n-1]
BAD=[]; N=[0]
def row(f, ns, quote, cue, note):
    ns=ns if isinstance(ns,list) else [ns]
    for n in ns:
        if quote not in line(GP+f,n): BAD.append((f,n,quote))
    N[0]+=1
    q = f'`` {quote} ``' if '`' in quote else f'`{quote}`'
    if '|' in quote: BAD.append((f, ns, 'pipe in quote'))
    return f"| C{N[0]} | `game-plan/{f}` | {', '.join(str(n) for n in ns)} | {q} | {cue} | {note} |"
H="| No. | File | Line | Words on the line | Which cue | Note |\n|---|---|---|---|---|---|"
B='boss-cards/'
out=[]
out.append(f"""# Other harmless cues whose words give them a closed rim, a glow on the floor or a fill

For the lead, who rules on this list. Nothing here is edited. Drafter: rulings_drafter_strips, Nov 30, 2026.

How it was made. MEASURED: every line of the eight boss cards (`game-plan/boss-cards/LA1` to `LA8`) and the six `game-plan/ENEMIES-*.md` files was searched at commit `{head}` for rim, ring, glow, disc, halo, circle, outline and fill, in a sentence that also says neutral, harmless, non-damaging, no damage or never the danger colour. Every `Sees:` line of the eight cards was read whole. Every quote below was checked by script against its file and line.

What the list is not. It does not say any of these is wrong. LR-S23 lets a ring-shaped cue stand if it is broken into separated segments; where the words do not say broken, dashed or segments, the cue is listed. Whether each must change is the lead's to rule. Line numbers are those of commit `{head}`, before `apply.py`.

The three cues already ruled (the Horse-Thief shadow, the Marshal aura, the dig swirl) are not in sections A to D; what is left of them in files `apply.py` does not edit is in section F.

## A. A ring, rim, circle or outline that the words do not break

{H}""")
A=[
 (B+'LA1-borderland-keep.md',143,'Neutral pale ring, never the danger colour','W2 Rallying Roar, 0 to 6 L, the Warlord kit row','`game-plan/ENEMIES-bosses.md` line 500 says this ring is `pale, broken rim`; the card row does not say broken. It also grows from 0 to 6 L, see section D.'),
 (B+'LA7-gloaming-glade.md',160,'Neutral pale ring, never the danger colour','W2 Rallying Roar, same kit row','Same as C1.'),
 (B+'LA8-dawnreach-terrace.md',165,'Neutral pale ring, never the danger colour','W2 Rallying Roar, same kit row','Same as C1. The LA4, LA5 and LA6 rows already say `broken` (section E).'),
 (B+'LA6-ashen-citadel.md',127,'a neutral pale-gold command ring races from 0 to 6 L','W2 Rallying Roar on the Marshal','The same row also says `Neutral broken ring expanding 0 to 6 L (no damage)`; this sentence alone does not say broken.'),
 (B+'LA2-blackwood-weald.md',32,'each root hand sends a shoot along a neutral ring on the floor','Sentinel graft signature','A whole ring on the floor; not said broken.'),
 (B+'LA3-blighted-mire.md',27,'Landing ring FX6-7 with neutral sinkhole rim when legal','Sunken Bell Fall, B2','Line 32 of the same card says `a neutral dashed outline under the attack ring`; this row does not say dashed.'),
 (B+'LA3-blighted-mire.md',107,'Landing ring FX6-6, visible neutral mound outline','Mud Clot Drop, S2','A closed outline of the mound to come.'),
 (B+'LA3-blighted-mire.md',141,'has a neutral approach circle radius `bellcaptain.clapper.range_L` = 1.2 L','Bell-Captain clapper','A whole circle of 1.2 L radius; not said broken.'),
 (B+'LA5-frostpeak-pass.md',80,"a pale-cyan frost lock ring flashes cleanly around his mortar's feet (harmless to the rider)",'Mortarman box-in signature','A closed ring that flashes. Line 232 of the card lists it again as `Mortarman frost lock ring`.'),
 (B+'LA6-ashen-citadel.md',80,"a bright pale-gold crossfire rim flashes around the overlapping warden's feet during the tell",'Wardens crossfire, PR17-3','A closed loop. LR-S24 already sends PR17-3 to be read again under LR-S23. Line 231 lists it as `Crossfire pale-gold foot rim`.'),
 (B+'LA7-gloaming-glade.md',77,'a second arch shows 3 L behind her as a thin neutral silver outline','LA7 Marksman, Fall Back (M3)','An outline of a standing arch, not a floor mark; line 81 says the same. Listed because the word is outline.'),
 ('ENEMIES-elites.md',44,'bone-gold aura ring locks at 3.00 L','Shield-Wall Rally, Ironclad Captain','Line 47 of the file lists `reusable bone-gold aura ring and ally pennant overlay`. Line 637 of the same file says support elites use `neutral broken bone-gold/bone-green rings`; these two lines do not say broken.'),
 ('ENEMIES-rosters.md',85,'displays a non-danger brass-gold pulse ring around buffed allies','Warhorn Herald (LA1 regular)','Not said broken. `game-plan/ENEMIES-behaviours.md` lines 764 and 765 give the support auras as `broken neutral aura`.'),
 ('ENEMIES-rosters.md',317,'casts a warm sickly-amber aura ring around nearby allies','Swamp Hag (regular)','Same as C13.'),
 ('ENEMIES-rosters.md',549,'casts a crisp ice-blue non-danger rune ring around buffed allies','Runecarver (LA5 regular)','Same as C13.'),
 ('ENEMIES-rosters.md',669,'casts a warm ember-gold non-danger aura ring around allies','Banner of Ruin (regular)','Same as C13.'),
 ('ENEMIES-rosters.md',775,'casts a crisp silver-gold non-danger aura ring around nearby fae','Gloom Piper (regular)','Same as C13.'),
 ('ENEMIES-rosters.md',897,'projects a crisp geometric gold non-danger aura ring around nearby constructs','Standard of Dawn (LA8 regular)','Same as C13.'),
 ('ENEMIES-rosters.md',437,'shimmering sand rings spin around his boots (non-damaging summon cues)','Mirage Priest (LA4 regular)','Rings, not said broken. The summon cue of `game-plan/ENEMIES-behaviours.md` is `Neutral broken spawn circles`.'),
 ('ENEMIES-rosters.md',205,'projecting faint summoning root circles nearby (non-damaging summon cues)','Coven Hexer (regular)','Same as C19.'),
 ('ENEMIES-rosters.md',661,'casting faint summoning ash circles nearby (non-damaging summon cues)','Dread Herald (regular)','Same as C19.'),
 ('ENEMIES-behaviours.md',300,'S2 spills a low neutral ring','Dead Fuse, a Sapper killed before its live blast','A ring on the floor in a neutral colour; the line ends `Never leave red danger fill on this branch`.'),
 ('ENEMIES-behaviours.md',605,"War Banner's octagonal outline stays neutral and applies Rally only",'War Banner, under Geometric Formation (LA8)','A closed eight-sided outline. Line 426 has `Formation skins change the neutral outline only`.'),
 ('ENEMIES-lords.md',43,'keep a non-damaging outline until they expire','Pools during the safety after a shared revive','A danger pool kept as an outline while it cannot hurt.'),
 ('ENEMIES-lords.md',409,'A non-damaging future Arena ring of radius 6.25 L, concentric with the old 8 L rim, 2.00 s','The Winter Sovereign, F3 Glacier Draws In','The same line gives `Broad hollow brackets` and `no danger fill`. Line 412 ends `Only the new non-damaging rim remains`. A wall to come, drawn as a ring.'),
 ('ENEMIES-elites.md',445,'strike or ride through the outline to pop it harmlessly','Glamour Spear-Vault, Huntsman of the Glade, the pale copy','The copy is an outline of a body, not a floor mark. Listed because the word is outline.'),
]
for a in A: out.append(row(*a))
out.append(f"\n## B. Glow or light on the floor\n\n{H}")
Bs=[
 (B+'LA5-frostpeak-pass.md',28,'A pale-blue 120 deg blind-side arc (1.5 to 3.5 L off the bald left head\'s flank) glows softly whenever the rider rides inside it and fills over 1.5 s','Ettin blind-side signature','Glow and a fill at once, on a floor arc. The cue a player must find to earn the signature. Line 232 lists it as `Ettin 120 deg pale-blue blind-side arc`. Also in section C.'),
 (B+'LA5-frostpeak-pass.md',80,'glows bright cyan at its base','Mortarman spike clusters inside 3.0 L','The glow is at the foot of a solid thing, so it lies on the floor.'),
 (B+'LA4-scorched-wastes.md',157,'a thin, harmless glowing gold tether-ribbon','Sand Khan outriders, PR15-2','A ribbon is a thing; the word is glowing. Whether it lies on the floor: UNKNOWN from the card.'),
 (B+'LA6-ashen-citadel.md',28,'the overlapping section of the 2 L Landing ring flashes pale stone-grey','Behemoth cooled plate under Column Crush','A part of a danger ring that flashes in a harmless colour. Also in section C.'),
 (B+'LA7-gloaming-glade.md',81,'with a thread of silver light drawn between the two arches','LA7 Marksman, Fall Back, the open arch','A line of light between two standing arches, 3 L apart. Whether it lies on the floor: UNKNOWN from the card.'),
 (B+'LA8-dawnreach-terrace.md',198,'the branch it will take glints gold along its length (neutral, never the danger colour)','Chariot rails, PR21-4','The inlay is kept by LR-S24; this is the light that runs along 3.5 L of it. `game-plan/BALANCE-feel.md` section 6 calls it `single glint runs that branch`.'),
 (B+'LA2-blackwood-weald.md',59,'Their ends glow pale at lock','LA2 Marksman (M1), the hooked stakes','The glow is on two marked end points of M1 on the floor.'),
 (B+'LA6-ashen-citadel.md',231,'white-hot jammed groove glow','Arbalester M2, with PR17-2','The glow is on the weapon, not the floor (line 54: `iron flight groove glows dull orange`). Listed because the art row sets it beside the wedge.'),
]
for a in Bs: out.append(row(*a))
out.append(f"\n## C. A flat fill, or a mark that fills\n\n{H}")
Cs=[
 (B+'LA7-gloaming-glade.md',109,'a thin dotted plum-grey circle of radius `duchess.trample_L` = 0.6 L round it that fills over `duchess.bud_grow_s` = 2.0 s','Duchess bud, the growth mark','Dotted, so not closed, but it fills. Line 103 calls it `a neutral growth circle`.'),
 (B+'LA7-gloaming-glade.md',137,'its ring stays filled with a soft grey cloud','Death\'s-head dust cloud after Dust Ball','Line 132 says `drawn as drifting haze, not striped and not the danger colour`. A haze is a thing; it fills a danger ring\'s place for 3.0 s.'),
 (B+'LA4-scorched-wastes.md',70,"A soft, non-damaging dark shadow wedge appears behind the Archer's opposite shaded shoulder",'LA4 Marksman (the Archer), the mirror shot','A wedge of shadow on the floor. A cast shadow is allowed by LR-S23; a wedge is a danger shape (the Cone).'),
 (B+'LA6-ashen-citadel.md',54,'a faint neutral 20 deg heat-band wedge','Arbalester overheat, PR17-2','Already ruled in LR-S24 (heat shimmer and scorch flecks, no orange fill, no bright edge). The card says `faint` and `wedge`; no form words on the card.'),
 (B+'LA2-blackwood-weald.md',161,'use neutral contour rather than damage fill only on eligible signature link','Scatter Briar Seeds, R1','Line 167 says these are `neutral broken outlines`; the row says only `contour`.'),
]
for a in Cs: out.append(row(*a))
out.append(f"""
## D. Danger's own named shape, or a moving front, used for something harmless

Not one of the three searches, but the same fault: LR-S23 (1) keeps the moving front and the danger shapes for danger alone.

{H}""")
Ds=[
 ('ENEMIES-lords.md',119,'Two non-damaging 0.65 L radius Landing rings, 1.10 s','Castellan Vane, V6 To the Gate (the move of AT111-1, LR-S29)','A Landing ring is a danger mark by name. Line 121: `The rammers step out within their rings, no damage`.'),
 (B+'LA3-blighted-mire.md',135,'neutral band rolls out and living guards get pale rims','Bank-Turn Toll, W2 (the Rallying Roar on LA3)','A band that rolls out is a moving front in a harmless colour. So is every W2 ring `0 to 6 L` (C1 to C4 and section E). `game-plan/ENEMIES-bosses.md` line 1208 calls it `the neutral band passing guards`.'),
 (B+'LA2-blackwood-weald.md',140,"W2's neutral band traces living wolves and their attack order",'Wolfmother W2 signature','The same W2 band on LA2.'),
]
for a in Ds: out.append(row(*a))
out.append(f"""
## E. Read and found to agree already (no ruling asked)

MEASURED on the same search. These say broken, dashed or dotted, or are a thing and not a mark.

{H}""")
Es=[
 ('ENEMIES-bosses.md',500,'pale, broken rim, no danger colour','W2 Rallying Roar, the kit','The kit text. Lines 108 and 490 give entry marks as `dashed grey circle`.'),
 (B+'LA4-scorched-wastes.md',152,'Neutral pale broken-rim ring 0 to 6 L (never danger colour)','W2 on LA4','Broken.'),
 (B+'LA5-frostpeak-pass.md',127,'neutral broken ring 0 to 6 L','W2 on LA5','Broken. Line 159 has `a neutral broken release ring`.'),
 (B+'LA2-blackwood-weald.md',134,'Dashed neutral entry rings at kit points','Entry marks','Dashed. Line 167: `neutral broken outlines`.'),
 (B+'LA3-blighted-mire.md',85,'each a neutral broken rim','Ferryman pockets','Broken. Line 112: `A dashed neutral tasting rim`; line 32: `a neutral dashed outline`.'),
 (B+'LA1-borderland-keep.md',175,'a faint dust trail (neutral, not the danger colour)','Fox path preview','A trace of a thing.'),
 (B+'LA1-borderland-keep.md',148,'guards within 3 L of it glow at the rim','Banner guard share','The glow is on the guards\' bodies, not the floor. Same for `pale gold rim glow on the guards` on the W2 rows.'),
 (B+'LA8-dawnreach-terrace.md',141,'a thin neutral gold watch hand lies on the floor along the next diameter','PR20-6 watch hand','Ruled in LR-S24: one inlaid hand, no orb, no end glow.'),
 (B+'LA8-dawnreach-terrace.md',56,'a thin neutral gold line shows the way it would roll','Titan drum','A thin line, not a loop and not a fill.'),
 (B+'LA7-gloaming-glade.md',165,'a faint ivory arch of moth-silk threads glints between its feet','Herald stilts','Threads between two feet; a thing.'),
 (B+'LA3-blighted-mire.md',85,'A silver trench visibly connects two','Ferryman pockets','A trench is a floor feature.'),
 (B+'LA8-dawnreach-terrace.md',198,'the ring\'s floor shows the rails as gold inlay','PR21-4 rails','Inlay, kept by LR-S24.'),
 ('ENEMIES-behaviours.md',764,'broken neutral aura','Support auras','Broken; line 765 the same. Spawn cues on lines 335, 361, 372, 383 and 394 are `broken`; line 771 `Neutral broken amber circle`.'),
 ('ENEMIES-elites.md',637,'neutral broken bone-gold/bone-green rings (never red)','Support elites','Broken. Spawn circles on lines 75, 152, 207, 350, 416 and 473 are `neutral broken`.'),
]
for a in Es: out.append(row(*a))
# F: residue outside the files apply.py edits
def chk(f,n,q):
    if q not in line(f,n): BAD.append((f,n,q))
F=[('references/SHEETS-PLAN.md',1737,'stretching to 3.0 L with a silver rim'),
   ('references/SHEETS-PLAN.md',2047,'3.0 L Marshal banner aura ring'),
   ('game-plan/BALANCE-feel.md',None,'last 1.00 as disc; 1.00 D derived from disc along that axis')]
bf=open(R+'game-plan/BALANCE-feel.md').read().split('\n')
bfn=[i+1 for i,t in enumerate(bf) if F[2][2] in t]
chk(*F[0]); chk(*F[1])
if len(bfn)!=1: BAD.append(('BALANCE-feel',bfn))
sp=open(R+'references/SHEETS-PLAN.md').read().split('\n')
aur=[i+1 for i,t in enumerate(sp) if 'neutral aura ring' in t]
out.append(f"""
## F. The three ruled cues: words left in places `apply.py` does not change

- `references/SHEETS-PLAN.md` line 1737: `stretching to 3.0 L with a silver rim` (PR19-4's sheet words). Not edited: the lead's mail named the three cards and the section 6 rows only.
- `references/SHEETS-PLAN.md` line 2047: `3.0 L Marshal banner aura ring` (PR17-5's sheet words). Not edited, same reason.
- `references/SHEETS-PLAN.md` lines {', '.join(str(n) for n in aur)}: `neutral aura ring` (the shared support aura, FX9-5). The same cue as C12 to C18.
- `game-plan/BALANCE-feel.md` line {bfn[0] if bfn else '?'} (the PR19-4 row), kept as it is: `last 1.00 as disc; 1.00 D derived from disc along that axis`. This is how the 1.00 was derived, so it was left; the lead's mail said wording only and no number changes. If `disc` should go here too, the row needs the lead's words for how the 1.00 across is now derived.
- `game-plan/boss-cards/LA4-scorched-wastes.md`: the settings key `goldthief.burrow_ring_L` keeps its name (a key, not a picture word).

## Counts

- Section A: {len(A)} rows. Section B: {len(Bs)}. Section C: {len(Cs)}. Section D: {len(Ds)}. Asked of the lead: {len(A)+len(Bs)+len(Cs)+len(Ds)} rows.
- Section E: {len(Es)} rows, no ruling asked.
- UNKNOWN: how any of these looks in a picture. This list is from the words only; no picture was opened for it.
""")
if BAD: print('BAD',BAD); sys.exit(1)
open('cue_list.md','w').write('\n'.join(out))
print('ok', len(A),len(Bs),len(Cs),len(Ds),len(Es), 'aura lines',aur,'bf',bfn)
