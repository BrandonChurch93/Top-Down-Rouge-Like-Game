# Round 6: stronger boss forms, EN64 to EN77

STATED: The lead's approved Round 5 report returned 15 of 42 stronger forms. PROPOSAL: This package sends those 15 plus 12 additional follow-ons: 27 one-picture entries, 25 edits and two redraws. There are three rulings and two resolved plan gaps. It adds no game setting, catalogue row or text key.

## What goes back

- **Two redraws:** PROPOSAL: EN68-1 needs its dark-slate paint and full claw/leg edges back, with one readable tower brazier. EN76-1 needs the plain torso/stance and first dark marble column back, with a second matching shaft. Only the gripping limbs may move to carry it. In both cases a local accessory edit on the old stronger image would preserve the wrong base.
- **Nine direct edits of the old clean stronger sprite:** PROPOSAL: EN69-3 tow hitch with tail clearance; EN70-1 separate skull horns; EN70-3 two bores on the held mortar, none at the shoulder; EN74-2 rear mask and independent bowstrings; EN75-1 two opened hindwing eyes; EN75-3 separately hung second coffer; EN76-2 offset halo; EN76-3 belt censer; EN77-2 separated outer astrolabe hoop.
- **Four of the 15 are edits after a plain pick:** STATED: EN47-3 → EN67-1, EN50-2 → EN68-3, EN57-1 → EN73-2, and EN57-2 → EN73-3. PROPOSAL: Use the picked plain first, not the old stronger base; apply separated wing pair, larger angular boulder, twin-tailed banner or brow brazier respectively.
- **Twelve more edits after a plain pick:** PROPOSAL: Nine keep the old upgrade concept but lose the inherited base defect (copied owl, Hart, Roc or wyvern; dark Behemoth, Arbalester or Wyrm; old Boggart rest; old Chariot chest). Two must restore complete strings and one needs the open helm and lanterns properly mounted. The table lists those dependencies; none receives a new code here.
- **Golem and side-by-side previews:** STATED: EN52-3 Giant Sandstone Golem is a giant, not one of the role bosses in Group 6, so it has no stronger form. For gaps 142 and 143, put the plain body beside the stronger by code. EN40-3 changes for its independent chest fault, not to fill a showcase plate.

| Plain → stronger | Why the old stronger cannot stand (PROPOSAL; R5 art finding) |
|---|---|
| EN44-1 → EN64-2 | Added limb is visible, but one working string is missing; repair both tip-to-hand-to-tip paths from the corrected bow. |
| EN44-3 → EN65-1 | Same outline as the regular owl; keep only the stronger split face and ragged edges on the new pose. |
| EN45-2 → EN65-3 | Both bodies still resemble the regular stag; use the revised plain body and coat as the mount fit ruling, retaining the shrine. |
| EN48-1 → EN67-2 | Tricorn and lamps in the off hand; move the three caged lights to the one new boathook and keep the open helm. |
| EN50-3 → EN69-1 | Old crest works, but the outline beneath it is the regular roc; apply the fan crest to the corrected broad-chested bird. |
| EN53-2 → EN70-2 | The upper string reaches the draw point but the lower span is absent; keep the serration and carry the corrected string through to the lower tip. |
| EN54-1 → EN71-1 | Same bent swoop as the regular wyvern and snow-pale wings; reuse the new hover, membranes and slate-indigo body before adding icicles. |
| EN56-1 → EN72-1 | Crown and grates work, but the body still sinks into LA6; use the lightened plain and lock core and column scale separately. |
| EN56-2 → EN72-2 | Final double box reads, but dark body and weapon repeat the plain contrast problem; use the lightened plain and lock arbalest span separately. |
| EN56-3 → EN73-1 | Wing cracks and censer read; dark body and cramped wings repeat the plain fault. Use the picked body core and wingspan. |
| EN33-1 → EN74-1 | The double-stone rig reads, but the upright stance is superseded. Match the grounded foreknuckle with the flail carried low and behind. |
| EN40-3 → EN77-3 | The two horses read, but the cargo has the old lid figures. Reuse the plain iron-bound treasury chest with the lid ajar, no figures, poles or rings. |

## Measurements and QA

- **Evidence:** MEASURED: Entries name each final Round 5 JPEG and upright-phone Game Size plate. The first-pass corpus is `dk_decisions/stronger_forms_sweeper/` (`compare.py`, `pixel-differences.csv`, 14 comparison boards and 14 desktop boards). Masks subtract each matching same-land floor; compare after one integer body-centering shift, no feature warp. D is the body-union share covered by shape change outside the 2 px rim or CIELAB colour distance at least 15 in overlapping body pixels. S is just the shape term; G replaces colour distance with absolute L* difference at least 15. Round 5 desk crops were approximated by resizing the 194 px phone crop to 161 px, using the measured 178/148-scale ratio. For Round 6 final-proof renders use 80 and 96.4 px/L directly, with no independent box squeezing.
- **Why not one global threshold:** MEASURED: D/S/G at phone size are 9.8/4.0/7.0% for the kept EN67-3, 33.2/0.7/21.7% for EN75-1's unreadable eye treatment, and 75.4/27.5/63.9% for EN76-1's identity drift. These are readability statistics, not the danger-colour test.
- **Useful controls:** MEASURED: In the registered 194 px phone crops, bounding the changed bell EN66-1 at (126,70)-(178,131), shoulder lantern EN67-3 at (112,19)-(154,63), and top cap EN74-3 at (52,4)-(142,65) gave largest 8-connected G patches of 409, 536 and 1,125 px respectively. EN74-2's bun/mask region (62,2)-(106,56) gave 16 px, and EN76-3's belt region (77,90)-(118,140) gave 187 px despite both cues failing visually. Therefore the proposed 12-px phone floor only rejects tiny or absent changes. The independent part/count/gap and blind tests remain mandatory.
- **How to run:** PROPOSAL: Use cropped pass-ins, same land texture and selected anchor for both forms. Before inspecting diff output, mask just the named feature and its counterpart/gap. Run `python3 research/round6/tools/stronger_cue_check.py plain.png stronger.png floor.png cue_mask.png --phone` for the phone; use images rendered at the desktop scale on a second pass without `--phone`. It outputs whole and local cue scores and alpha margins. Make four shuffled pairs, one colour and one gray at each size, without HUD or labels; reviewer points to Dread and the upgrade on all four. Tick unchanged landmarks outside the edit, full attached parts and each entry's minimum openings at 148/178 scale. Separately check the clean source, where the 8 px margin in the entries applies before resampling. Script self-test passes.
- **Shared danger colour test:** STATED: GAME-PLAN-settings.md section 3 is the sole owner. Run `python3 research/round6/tools/danger_check.py <clean-cutout>` on the stronger body itself. Pass at most 0.10% of counted body pixels at CIELAB dE76 under 20 from either `#CD2449` or `#E63962`. For a danger source explicitly named in the card, use `--exclude x0,y0,x1,y1` and tick that the part is present. If the art fails, use `--recolour <out.png>` and re-test, not a generator call for colour alone. Use amber or iron for harmless boss fire.
- **Two as-drawn clean originals:** MEASURED, shared checker with no danger-source exclusions: `Rouge lite Game - Round 5 EN73-2 - Clean - 1024x1536.webp` scores 3,805 / 708,853 pixels (0.537%, fail); `Rouge lite Game - Round 5 EN75-1 - Clean - 1536x1024.webp` scores 0 / 502,556 (0.000%, pass). The Marshal's banner and crown are harmless rest props, and the Moth's eye-spots are not a card-named danger source. These are art-before-edit measurements, not Round 6 passes.
- **Rechecking the alternate takes:** STATED: Round 5 README identifies EN64-2 t2, EN67-1 t2 and EN72-2 t2 as strip pass-ins. PROPOSAL: Read final rendered tiles, not a superseded missing-limb or palette test. In the final EN64-2 the second limb is present but the second path is not; in final EN72-2 the doubled box is present and only inherited paint/scale needs a send-back.

## Pages opened and counter-case

- **Tier cues:** STATED: The [Vampire Survivors Wiki Giant Bat](https://vampire.survivors.wiki/w/Giant_Bat) lists Colossal at 1.5 times the primary variant. [Level Winner's Survivor.io guide](https://www.levelwinner.com/survivor-io-guide-tips-tricks-strategies-to-slay-hordes-of-zombies-and-save-the-city/) describes larger minibosses with a red aura. [Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) calls for shape, pattern, icon or text in addition to colour. PROPOSAL: The eyes, prop, weapon or silhouette do that here without moving a hitbox or borrowing red; the Dread name and added bar band back up the part.
- **Case against:** PROPOSAL: White twin columns are faster to spot on a mixed floor, and a moving halo or blinking eyes can rescue subtle still art. Keep the dark columns but separate their ends in grayscale; require the still cue before the motion pass. A generous local target also misses a small, legitimate cue on a partly hidden angle; use the selected rest turn and visible area, not a new forced pose or a full repaint to inflate the score.
- **Still unknown:** UNKNOWN: No Round 6 sprite has yet taken these tests. Engine readability amid guards, combat effects, camera zoom and mirrored poses has not been measured. The Hart coat itself is owned by the mount package. Plain selection is a dependency, not a statement that any individual Round 6 choice has already been made.

## Waits for his pick

STATED: No strip redraws or screen changes are in this package. The rows below use the current body-to-strip references in SHEETS-PLAN.md section 10. The stronger strips wait for the corresponding picked stronger body; the plain signatures wait for their plain body pick.

| Land | Stronger strips that wait | Plain signatures to check after the pick |
|---|---|---|
| LA2 | AT70-2, AT71-1, AT71-3 | AT30-2, AT31-1, AT31-3 |
| LA3 | AT73-1, AT73-2 | AT34-1, AT34-2 |
| LA4 | AT74-1, AT74-3, AT75-1, AT75-3 | AT36-3, AT37-1; AT38-3 belongs to the plain-only giant package |
| LA5 | AT76-1, AT76-2, AT76-3, AT77-1 | AT39-2, AT40-1 |
| LA6 | AT78-1, AT78-2, AT79-1, AT79-2, AT79-3 | AT42-1, AT42-2, AT43-1, AT43-2, AT43-3 |
| LA7 | AT80-1, AT80-2, AT81-1, AT81-3 | AT45-1; preserve the upright planted Stone key |
| LA8 | AT82-1, AT82-2, AT82-3, AT83-2, AT83-3 | AT49-3, with the chest rather than the old cargo |
