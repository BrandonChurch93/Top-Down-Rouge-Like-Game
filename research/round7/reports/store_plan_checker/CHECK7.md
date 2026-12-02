# CHECK7: P2C-176 (b) and (e) in STORES.md

Written by store_plan_checker, Dec 1, 2026, 3:39 PM MT (clock read).

## The copy checked, which the assembler lays

`store_plan_writer/STORES.md`, 856 lines, md5 deae2dbcf9271e7a2cc390ad0f29387c (my `snap9/`, copied 3:38 PM MT).
Beside it: `edits.json` md5 07d62ecc10af6338a3cbcfa9d70b6f53, unchanged, check exit 0 (25 edits over 11 files); `claims_used.tsv` md5 78d2999a08970115a54e2fa35816f585, 496 lines.

## Ugly first

Nothing in the plan file.

One thing beside it, small: `claims_used.tsv` changed with this build (the writer says so). I read its three rows on the transfer page (107, 114, 115) and they agree with line 255. I did not read the rest of that file again.

## Proof that nothing changed but marks and line 255 (MEASURED by me, script `marks2.py` in my folder)

- Before: md5 b329c1bc34d0105d501df25efc71a1eb, 856 lines (the copy of CHECK6; the writer's `work/STORES.before176.md` has the same md5). After: md5 deae2dbcf9271e7a2cc390ad0f29387c, 856 lines.
- Line 255 set aside in both, every straight and curved quotation mark and every backtick taken out: both files give md5 7185e548ed6fe9e981bb7811bf0debf2. Equal.
- Line 255 left in: the stripped files differ in that one line and no other (before 1422c894ac3ada7c05e210bc87ee9637, after 1dceea3722826dc1c88c08424ab9e9c5).
- Raw, character by character, outside line 255: two lines changed, 140 and 699. Line 140 gained 4 backticks, line 699 gained 8. Nothing else was put in or taken out, and no space.
- Code spans, read as a run of backticks closed by a run of the same length (P2C-176 (c)), outside line 255: 242 spans before, all of one backtick; 242 after, 239 of one and 3 of two. No run is left unclosed in either file. The three spans of two backticks are the three strings of P2C-176 (b): Android's sentence on the `installRelease` task (line 140) and Apple's two sentences on `UISceneSizeRestrictions` (line 699). Each keeps its inner code marks. None begins or ends with a backtick, so none needs a space inside.
- Quotation marks: the same 11 strings as in CHECK6 (script `quotes2.py`, spans read by run length), each his word for word, none with words left out.

## Line 255 against the page (STATED, the page fetched by me at 3:38 PM MT, no stored copy; compared by script, spaces alone evened)

[Google, Transfer apps to a different developer account](https://support.google.com/googleplay/android-developer/answer/6230247?hl=en): all six sentences of line 255 stand on the page word for word, the two of P2C-176 (e) among them, whole:

- `After the transfer is complete, if you want to close your original account, support can refund the registration fee for the original account.`
- `After approval, support reviews and responds to transfer requests within two business days.`

The page does not hold the word personal (0 times), so the line's UNKNOWN stands.
The first sentence of the line, on the kind of account, stands word for word on [Google's page for accounts created before September 2023](https://support.google.com/googleplay/android-developer/answer/14177239?hl=en), fetched by me at 3:38 PM MT.
The change inside line 255: my two cut quotes are replaced by the two whole sentences, labelled as read by the lead (P2C-176); the label of my two other sentences (CHECK5) moved in front of them. Nothing else in the line changed.

## Writing

No long dash, no machine path, neither forbidden word in STORES.md (MEASURED by me, text search).

## Not checked

`READING.md` (the writer says it has a new top section). The rest of `claims_used.tsv`.
