p='work/02-body.md'; s=open(p,encoding='utf-8').read()
R=[
("A medieval fantasy realm of eight lands, painted","A medieval fantasy realm of several lands, painted"),
("The tenth level of a land ends with","The last level of a land ends with"),
("A level has one of three map shapes: an open field","A level has one of these map shapes: an open field"),
("Nine mounts: the horse he starts on and one given by each land's lord.","The horse he starts on and one mount given by each land's lord."),
("The eighth lord's mount, the Gryphon,","The last lord's mount, the Gryphon,"),
("Six lines, one for each element, of three stages each.","One line for each element, each rising by stages."),
("so that all six can show at once","so that all can show at once"),
("Eight lands, each with its own floor, props, light and palette:","The lands, each with its own floor, props, light and palette:"),
("Highdawn Terrace. Ten levels on each. |","Highdawn Terrace. Each land has its levels. |"),
("The ten levels of a land differ by","The levels of a land differ by"),
("Ten kinds on each land, each a body of one of twelve behaviours","The kinds of each land, each a body of one of the plan's behaviours"),
("Two named elites on each land,","Named elites on each land,"),
("On each land three giants and six bosses, one boss of each of six roles.","On each land giants and bosses, one boss of each of the plan's roles."),
("who ends its tenth level:","who ends its last level:"),
("The eighth lord's defeat leads","The last lord's defeat leads"),
("Eighteen weapons across six elements, each with one evolved form, and six fusions of two weapons.","The weapons, spread across the elements, each with one evolved form, and the fusions, each of two weapons."),
("Eight weapons are found along the way","Some weapons are found along the way"),
("Twelve relics that change","Relics that change"),
("its floor and props, 10 regular enemies, 2 named elites, 3 giants, 6 bosses, its lord, its 10 levels.","its floor and props, its regular enemies, named elites, giants and bosses, its lord, its levels.",2),
("The knight, the nine mounts, the six mutation lines of three stages, the armour looks and dyes","The knight, the mounts, the mutation lines and their stages, the armour looks and dyes",2),
("The 18 weapons, their evolved forms, the 6 fusions, the 12 relics, pickups, statuses and every effect","The weapons, their evolved forms, the fusions, the relics, pickups, statuses and every effect",2),
("Boss fights, the six roles, the giants,","Boss fights, the roles, the giants,"),
("rank by rank, and the six fusions:","rank by rank, and the fusions:"),
("After the eighth lord:","After the last lord:"),
("and two rows of slots for","and rows of slots for"),
("the layout is one of four families (upright phone, sideways phone, iPad, computer)","the layout is one of the families of the window rule (upright phone, sideways phone, iPad, computer)"),
("the three palettes of `danger_mark_palette`","the palettes of `danger_mark_palette`"),
("gems in their three tiers,","gems in their tiers,"),
("The counts in the column What it covers are the plan's (`PLAN.md`, `## Counts`).","The column What it covers types no count: the counts are the plan's (`game-plan/README.md`, `## The plan in brief`; whose each one is: `PLAN.md`, `## Counts`)."),
("He named the two; the game has eight lands (`PLAN.md`, `## Counts`).","He named the two; the count of lands is in `PLAN.md`, `## Counts`."),
("The counts in this file (lands, levels, enemies, weapons, mounts) are the plan's counts; whose each one is stands in `PLAN.md`, `## Counts`.","It types no count of the game either: the counts (lands, levels, enemies, weapons, mounts) are in `game-plan/README.md`, `## The plan in brief`, and whose each one is stands in `PLAN.md`, `## Counts`."),
]
for r in R:
    a,b=r[0],r[1]; n=r[2] if len(r)>2 else 1
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
