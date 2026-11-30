# Kit: lessons from the first takes

Written by root at 8:27 AM MT, Mon Nov 30 2026, for whoever writes or reads a take 1 order. Labels: MEASURED = read from the take files by root, unless another name is given; STATED = said by the one named; UNKNOWN = not known. None of this is a rule of Brandon's or of Project Planner's. Each line is root's working pick, open to Project Planner's ruling. The model order to copy is `r6/kit/briefs/LDA_K03A_t1.txt` (K03A take 1, which passes the cutter at revision 5).

## What the generator returns
1. It keeps about 1.573 megapixels and picks the frame itself. MEASURED with the default model: 16:9 gives 1672 x 941; 3:2 gives 1536 x 1024; one long slim plate on a 3:1 sheet gives 2172 x 724 (K13a take 1, K13b take 2, K03A take 1, K03C take 1). The model nano_banana_pro gives 2752 x 1536.
2. The aspect_ratio setting does not fix the frame. K03A take 1 was sent with aspect_ratio "16:9", a 2172 x 724 guide and the words "One wide 3:1 landscape picture, 2172 x 724 px", and came back 2172 x 724.
3. With a 1672 x 941 guide and more than one piece, the picture has come back 1602 x 981 four times of four (K30A take 2, K30B take 2, K09 take 2; K03B take 1 STATED by look_developer_b). Against the guide that is 0.958134 across and 1.042508 down.
4. On that 1602 x 981 return, a large plate comes back at the guide's width x 0.958 within 0.2%, and at 0.92 to 1.005 of the guide's height (K30A plates 196 -> 181 and 180, pill 200 -> 201; K09 take 2 204 -> 195, and 220 -> 210 twice).
5. Small pieces grow. K30B take 2 marks: width +8.6 to +15.7%, height +10.5 to +18%. K03B take 1 (STATED by look_developer_b): badge 240 x 240 -> 252 x 257, flourish 368 x 216 -> 420 x 241. A circle came back 2% taller than wide.
6. So on a 16:9 sheet: draw every plate's short side at 200 px or more on the guide (220 where there is room) to hold the 180 px floor of KIT-PARTS.md line 21, and leave at least 100 px of key between pieces and at the picture's edges.
7. One long plate alone on a 3:1 guide came back at the guide's box within 1 to 2 px (K03A take 1: guide 2077 x 217, returned 2078 x 215). So every long plate goes alone on its own 3:1 sheet. A 3:1 return can hold a plate about 2076 px long.
8. A portrait (9:16) guide came back 981 x 1602 when 941 x 1672 was asked (MEASURED by knight_builder_a on K03D take 1, portrait twin of 1602 x 981; piece cut 192 x 1055 r4 / 192 x 1054 r5 against 200 x 1100 asked).
9. A picture once came back with no key colour and a transparent ground (K30B take 2), although "opaque" was set. Say "opaque" and name the key colour twice in the words; if it still comes back transparent, it is the take: send it as it is.

## Handing in
10. Order of the pictures: the kit's style first (`Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png`), then at most one or two pictures that show the piece's look, the guide last. Say what each one controls and what to ignore in it.
11. The guide is made only with `r6/kit/tools/layout_guide.py` from a spec file in `r6/kit/guides/`, and its sha256 is written in the order. The guide's sentence, exactly as K03A had it: "The last picture is only a layout guide: the grey shape on it marks the piece, with its exact outline, size and place. Paint the piece so that it fills the grey shape exactly, edge to edge. Paint no grey shape, slab or outline of the guide itself. Everything magenta on the guide stays plain magenta." No take so far has shown guide grey.
12. Settings: the default model (model argument left out), background "opaque".
13. Red pieces go on a green #00FF00 key. Everything else goes on magenta #FF00FF.

## Words that worked
14. The opening of K03A: "Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. Match the dark iron metal, thin gold line and subtle metal style in the first clean reference; change nothing about the style. Light from the upper left."
15. Ends by geometry, not by name: "each end is only about N px long, and between the two ends runs one long plain middle about M px long". K03A's plain run came back 1,854 to 1,868 px.
16. Even metal, as K03A and K09 take 2 had it: "keep the whole face and every rim line smooth, flat-lit and completely even in brightness and colour from one rivet to the other, with only very fine subtle metallic grain. Leave zero shadow, zero vignetting and zero darker or brighter patch near the ends or around the rivets, and no coarse dimples, blotches, mottled facets, bright hotspots, gems, cracks, flecks, dents, sheen bands or any mark that could be found twice."
17. The edge: "Keep the outer metal rim crisp to its last edge row: no magenta in the metal and no soft halo into the key." The fringe that is left is the cutter's work (revision 5), not the painter's.
18. A pill is "a long bar whose two ends are exact half circles".
19. Every piece stands alone on the key with nothing behind it and nothing touching it.

## Words that did not work
20. "rivets" or "hammered" in the style sentence put rivets and dents on every piece. Keep them out of the style sentence. Name a rivet only where the reference shows one, by place and size. Chips, badges and pills get none.
21. A rivet's size and place are not held: K03A asked for 56 px across with its centre 70 px in and got 47 px at 81 px in, with a faint ring.
22. "no ring around either stud" did not hold in an edit (K03C take 1, STATED by look_developer_a: a dark ring about 6 px wide round each stud).
23. Exact guide fit does not hold for small pieces (line 5).

## A second look of the same outline
24. It is an edit in place of the first raw picture, never a second painting beside it. MEASURED: K13a take 3 kept its outline at IoU 0.9976; K03C take 1 at 0.9993 (STATED by look_developer_a), box moved by 1 px on one side.
25. The edit redraws the rim and the studs in detail even when told to change only the face (K03C take 1, STATED: median change 39 to 40 RGB levels on rim and studs, same shape). Say which parts change colour and which keep theirs, each by name.

## Never
26. A letter, numeral, symbol, heraldry or scratch that looks like writing; an icon; a pressed, disabled, locked or focused look; glow, rays, sparkles, dust; a cast shadow or floor outside a piece; tilt, curve, perspective, depth of field; a red heart vial (G21). The word "vial" goes in the words only when a picture handed in shows one (UI17-1 does).

## Blind reading
27. A reader reads in 768 px tiles at one picture pixel to one screen pixel, writes how it viewed, and opens Part 2 only after Part 1 is locked. A key never goes to a reader.

## Later takes (K02B, K21, K22, K23, K30A)
28. A 16:9 sheet comes back 1672 x 941, or one row short: MEASURED by knight_builder_a, K22 take 2 returned 1672 x 940 (and K23 take 1 returned 1670 x 941).
29. The band of a hollow border cannot be set by a number or by the guide: MEASURED on 720 px boxes, 48 px named gave 56 to 61 px ribs (63 to 65 px full-box depth) on K22 and K23 take 2, and 40 px named gave 54 to 58 px ribs (56 to 60 px full-box depth) on K21 take 1.
30. A narrow gold bar mottles: MEASURED by knight_builder_a on K02B take 1 (28 to 31 px tall bars), contiguous quiet runs were only 102 and 81 px at 8 dE against 422 px needed.
31. Corner ornaments creep along the rails past their square: MEASURED on K22, K23 and K21 (for example K23 take 2 brass extended 95 to 98 px against 64 px named, and K22 take 2 gold corner colour reached raw x161 and x710).
32. A border whose band is as deep as its corner cannot pass check 4: MEASURED in K22 and K23 take 1 (63 to 71 px bands on 64 px corners), because check 4 requires each plain rail run to be at least (spec plain edge / spec corner) times band depth (9.25 for a 592 px edge, 10 for a 600 px edge).
33. Upper-left light breaks the mirror of end caps on bevelled badges: MEASURED by knight_builder_a on K30A take 2, badge:iron failed check 5 at 15.263 dE (upper bevel left brighter by 15.264 L* median) and badge:gold at 12.985 dE (left brighter by 12.675 L* median) against 10 dE.
34. Wood named dark came back bright orange-brown: STATED by look_developer_a and MEASURED by knight_builder_a on K21 take 1, where frame_2 oak returned bright orange-brown with coarse grain and cracks and failed check 4 on all four rails (worst left 172/56 = 3.071 against 9.25).
