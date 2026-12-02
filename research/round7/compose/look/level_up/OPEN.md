# Level up and Banish confirm: what is open

Level up layout writer, Tue Dec 1, 2026, 9:13 AM MT (read from the clock).

Ruled since 7:24 AM MT (P2C-104, 7:58 AM MT): PROPOSAL 1 taken as built (a pick step's caption stands in the
lesson plate's room on the phones); PROPOSAL 2 taken on both phones and built (`CAPTION_YIELDS = True`: a hand
settles by its arrival alone; a pick step draws its caption only where the hand holds it, the air closed to its
least first); S3, I11, T2 and U14 taken as built; T3 a look item.

Closed, Dec 1, 2026, 10:39 AM MT (read from the clock): nothing is open. The PROPOSAL below was taken by P2C-127 (a)
at 10:06 AM MT (the pick mark on the picture's corner on the two phones), and P2C-127 (c) accepts `level_up` and
`banish_confirm`. `RULES.md` in this folder holds every ruling that stands.

Was open (mailed to the lead at 8:43 AM MT; ruled by P2C-127 (a)):

1. PROPOSAL, built. On the two phones the pick step's icon (Hold's pin, Banish's mark) stands on the picture's
   lower right corner, as P2C-104 (c) rules for the iPad and the computer (I11); the key cap alone stands on the
   card's top edge. Why, MEASURED on the upright phone at 100%: with the icon on the edge a card with Weapon, New
   and Mutation grows on a press, so 49 of 604 hands had to stand otherwise than their arrival alone gives (12
   smaller pictures, 23 no strip, 7 both, 7 risen), which P2C-104 (a) does not allow. With the icon on the picture
   0 of 604 differ, and fewer hands pay: strips lost 57 (87), risen 5 (12), no caption in a pick step 84 (125).
   `MARK_ON_WELL` in `screens/level_up.py` switches it back per shape.

Answered: the seven questions of Nov 30 below (G2R-13 Part 2, PART2-CORRECTIONS-1 and -2, P2C-56, P2C-57, P2C-76).

---

# Level up and Banish confirm: questions G2R-13 Part 1 leaves open

Level up layout writer, Mon Nov 30, 2026, 10:23 PM MT (question 1 written again 10:25 PM MT). Only questions whose answer changes what I build. Sums marked `rough` are a model from Part 1's sizes and the kit's insets, not a built layout (UNKNOWN until the rebuild).

1. level_up, upright phone: the room (points 22, 28, 32, 36 together). Painting: the panel is 335 by 679 pt, its top at 127 pt, under HUD rows that end near 110 (the painting has no 60 pt top inset). Composed: the HUD's rows end at 164 pt (slots, gold and kills stand at y 112 to 164): under them the room is 646 pt; from y 112 it is 706. A model of `hand_standard` at Part 1's named sizes (word widths MEASURED in Vollkorn Bold; heights from the table, the kit's 14 pt card inset and 8 pt gaps; not a built layout) comes to about 885 pt: head 72, strip 100, cards 148 + 158 + 134 with their badges and gaps 486, tools with helper lines 187, rim and gaps 42. Why the cards are high: the kit frame takes 28 pt a card (painted 11); `Knight's Lance` is 145.6 pt at 21 and `Couched damage +10%` 149.5 at 14, and the card's inner width is 307, so the name takes two lines and one stat line wraps; Greatsword's two foot items are 364 pt on one line and stack. Every cure I can name: strip as one row of twelve, as painted on `UI58-3_m3 take 2` (60 pt); a thin card frame (51, and it lets Lance's stat lines stand whole, 15); the material pill at the painted 15 pt high (15); helper lines in `fine` at the painted pitch (14); painted gaps of 5.5 (15); the head at 60 (12): about 704. With the kit's frame as it is: about 770. I would: (a) lay the panel at the page's width (361, painted 335) with its top at y 112, over the HUD's slot rows, gold and kills, with level, health and clock above it: 706 pt; (b) take the cures in the order above; (c) until the thin frame is painted, lay the cards with a thin drawn rim as a STAND-IN (a line, not the kit's frame) if the library can give one; else the hand misses at 100% by about 64 pt and I report it rather than scroll. Why: the cards and the tools are the choice; the strip repeats the slots the HUD shows; gold and kills are not used on this screen.
2. level_up, sideways phone: the strip in the band. Painting: banner, then two rows of six with `Weapons` and `Relics` pills. Point 32 gives two rows of 36 pt slots (80 pt); point 37 gives one band for title, counter and strip. I would: one band about 40 pt high: the seal (36) at the word's left as in point 24's short form, the word in `display2`, the counter pill, the strip as one row of twelve at 26 to 30 pt, no label pills. Why: two rows cost about 46 pt more, and the three rows fit by 2.5 to 20 pt in my model before the larger name and pips.
3. level_up, iPad and computer: the head and the strip. Painting (`UI58-2_m1`, `UI58-1_m1`): a plate about 332 by 60 pt on the iPad with a 46 pt seal, the counter pill at its right end, and the strip in an iron panel of its own hung under the plate; cards and tools on the field. Part 1: point 20 gives the plate form (104 and 172 high, seals 80 and 97); point 21's small head names only the upright phone and a sideways prompt; point 32 says the strip has no panel of its own. I would: the small plate as painted (seal 46 and 64, word `display2`), the counter pill at its right, the strip in its own iron panel (`w.strip_panel`). Why: there is no Level up panel on these shapes for the strip to stand on, and the iPad box is 711 pt high: plate 104 with its seal, strip, cards 341, tools 64 with helper lines and gaps come to about 760 (rough).
4. level_up, every shape: the pick step's prompt (R16 (1)), never painted. `Choose a card to banish.` in the head's word place is about 330 pt at `display2` 32 (rough) in about 300 pt, more with the counter pill. I would: the prompt alone, mixed case, at the step that fits (two lines before it goes under the third step, point 8), with no counter pill while the step is open; seal and divider stay. Why: the counter cannot change while a pick is open, and the prompt is the one thing to read.
5. level_up, both phones: the tools' two ladders. Painting: icon, word about 23 pt, count, no cap, 150 pt wide. Point 14 steps the word (22, 18.7, 15.8, 13.4); G2R-10 steps the form ((i) cap between the rivets, (ii) cap in the seat, (iii) and (iv) no icons). I would, for all four tools of a shape and the same on touch and controller: cap to the seat first, then the word down to 0.72, and the icons off only after that. Why: the icon and the gold face say which tool it is; a 16 pt word is still over the floor.
6. level_up, every shape: the hand of two Supplies cards. Painting (`UI58` m4): two cards larger than a choice card, a large well, a name about twice the choice card's, the `Supplies` badge on the edge. The table has no larger card. I would: the two cards share the three cards' room, the well at 1.5 times, the name in `head`, the line in `body`. Why: painted so; at the choice card's size the hand leaves 88 pt gaps.
7. banish_confirm, every shape: the dim under the prompt. Painting: the prompt lies over the middle of the hand with no dim; the cards beside it read. Point 34 gives 60% behind a prompt over a menu and about 45% over play; this prompt lies over the Level up, which lies over play. I would: the prompt's own layer at the play strength (45%) over the hand, the prompt centred on the cards' block and as wide as it on the upright phone. Why: the player looks once more at the card being banished.
