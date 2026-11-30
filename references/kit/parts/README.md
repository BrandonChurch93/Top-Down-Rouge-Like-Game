# Kit parts

Every cut piece of the Round 7 kit at its standing take: 86 pieces of 64 parts, indexed by the part ids in `../kit_parts.json`. Each piece has a status line in `kit_parts_status.json` (and the same rows in `kit_parts_status.tsv`). The measured slice values are in `kit_parts_measured.json` and `.tsv`.

For 13 pieces (K24 nodes and crest, K26) the filed file is the whole r5 cut (root's working pick 66); the file the As It Stands sheet showed is recorded in `shown_on_as_it_stands_sheet_from`.

## The three statuses

In Project Planner's words (KP42, KIT-RULINGS-2.md):

> Ruling: confirmed, with three bins and not two. Passed. Shown with a fault. Not yet judged. A count is not an approval, and only Brandon approves a look.

> Not yet judged: a row the stock cutter cannot score and no proved seat has read. It is never counted with the faults and never with the passes.

> Filing (KP15): `references/kit/parts/` takes every piece at its standing take, each with a status line in the parts data: `passed`, `fault` (the fault's words beside it), or `not judged`. Why: the screens must be composed from the whole kit, and a fault is best judged in its place on a screen. A composed screen prints under it every part it uses that is not `passed`. No screen is called final while it uses one.

Counts as filed: passed 39, fault 35, not judged 12. The As It Stands sheets of landing 19 show passed 36, fault 39, not judged 11: they were drawn from the Job 5 Recovery cuts for K24 and K26, and before the KG3 and KG19 proofs came in. Where a proof changed a word, `proof_words` and `proof_evidence` give it; `as_it_stands_word` keeps the sheet's word.

A status is not an approval. Only Brandon approves a look.

`bounded: true` marks a piece whose check 11 was read at the spec's named sizes (KG24); that read is kept apart from the stock row, and the status shown is the stock row's.

## Which rulings these words already carry

Applied (their proofs are in): KG3 (stray islands), KG19 (mirrored ends), KG8 (names by the painter's order), KG24 (a bounded read is kept apart). Not yet applied to these words: KG22 (dark chroma floor: the cutter's two proofs pass; its blind card is being read), KG11 (read at the named sizes only, so bounded), KG13, KG15, KG2 (the cutter's proof disagrees with the ruling's figure), KG9, KG14 and KG18, KG23 and KG26 (the halo card is being scored; the pips' words are not yet changed), and KP42's rule for frames (no laid frame has had its blind read of a real lay, and no laid frame is filed as passed; frame.ready is a fixed piece, scaled whole, with no made join, and is filed as passed). So these counts will move again; each change will come as a new revision of the two status files.

## File names

Pick 67: the parts folder's file names follow KIT-PARTS.md line 364 (`<part id>.<piece>.<ext>`) and not the house form, because the compose tool reads a part by that name; each piece's house-named source file and its sha256 are in the status data (`source`, `sha256`).

`<part id>.<piece>.<ext>`, after the spec's example `dk_compose/parts/tab.selected.webp` (KIT-PARTS.md line 364). Where the cutter's size matcher swapped names, the piece is bound by the painter's stated order (KG8); the source file is listed in `source`.

## Sources (sha256)

- `r6/kit/status/tools/AS-IT-STANDS.tsv`: `276111c2f7a611c2d3c3f2fba9277be351c2609b94b463b9a66bd30871830e73`
- `game/references/kit/kit_parts.json (version 3.2)`: `5b5624256aa89f664bca30c634319d3e392982f99859668370cf9b70ec602933`
- `game/references/kit/KIT-PARTS.md`: `d30eaef634107fd47536181a6a6fbf96e7f1e057f19d62b27a67442b06658e09`
- `r6/pp/in/repo_21397e6/KIT-RULINGS-2.md (KP42)`: `c51bc1ec0a290882916572a66a6d945098895d531965c586d41d8ce3800311a5`
- `r6/kit/KIT-TRACKER.md`: `54bd3d042022e07d4441f38685407b76a0c456df4187b08a977f0783e5a517b2`
