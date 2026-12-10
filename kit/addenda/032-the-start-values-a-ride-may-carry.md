# Addendum 032: the start values a ride may carry for the field's view

Dec 5, 2026, 1:34 PM MT. Written by the lead (the Builder, the build chat: addendum 026, point 2 (g)).

One topic: which start values of the field's view a ride's start may carry, and who may send one. Addendum 031, rule 13, lets a run's start carry a start value and lets the review copy offer four of them on its review door until Brandon has picked; it names the four in its prose and makes no setting of them. This addendum makes that list a setting, so that no value is typed in code, and says how a value carried is read. It changes no rule of addendum 031 and no value of the plan; nothing under `game-plan/` changes. It lands with step 1 of addendum 031 (the rule built, `field_zoom_start` at 1.00).

## The setting

It is new and is written in the form of the plan's own cards, a list by commas. The data reads it from its line here by a row of `pipeline/addenda.where.tsv`.

- `field_zoom_start_choices` = 0.67, 0.75, 0.83, 1.00

The values are shares of today's view, as in addendum 031: 1.00 shows what the game shows today (324 square L), 0.83 shows 225 square L (the Close view of `game-plan/BALANCE-feel.md`), 0.75 shows 182.25 square L (the lead's working pick for the start), 0.67 shows about 145 square L. The list is written from the closest to the widest and its last value is 1.00.

## The fact

- Brandon's words are quoted whole in addendum 031, `The fact`. His: a level starts closer and widens slowly. Which start value he wants is UNKNOWN; he has been shown the four on two sheets (the build chat's status of Dec 5, 2026, 1:22 PM MT) and has not picked.
- Addendum 031, rule 13: `A run's start may carry a start value for the field (the contract's line); a start that carries none takes the setting, and its hash says which. The game itself sends none. Until Brandon has picked, the review copy may offer 0.67, 0.75, 0.83 and 1.00 on its review door, and no store build holds that choice.`
- As built, STATED by the contract's builder in his mail of Dec 5, 2026, 1:27 PM MT (`agent/contract-t49` 5cf001b6, red first, 23 tests green, not yet a hand-in): the start's line is `RunStart.fieldZoomStart`; `fieldZoomStart(start, data)` gives the value the ride carried, else the setting `field_zoom_start`, else, where the data holds no such setting, `ZOOM_NONE`; a value carried that is no row of `field_zoom_start_choices` throws, and with no list in the data any value carried throws; a value not above 0 or over `ZOOM_NONE` throws; `fieldZoomChoices(data)` gives the list; tick 0 is made at that value. Both settings are read by name and guarded until this addendum is in the data.
- The review door. The review copy is the build made with `VITE_REVIEW_COPY=1`: its Title says that every loaded level is open. The store build is made without it, and a test holds the store build free of the door.

## The rules

1. One line of a start. A run's start may carry the field's start value (`RunStart.fieldZoomStart`). A start that carries none takes `field_zoom_start`.
2. Only a row of the list. A value carried is one of `field_zoom_start_choices`, compared as the data holds it. Any other value is refused where the start is made; it is never rounded, clamped or taken for the nearest.
3. Who sends one. The review copy alone, by one choice on its review door. The game itself sends none, and the store build holds neither the choice nor a way to send a value: the test that holds the store build free of the review door holds this as well.
4. What the choice does. While a value is chosen on the door, every level started in that copy carries it: a first start, a retry and the next level alike. The value 1.00 chosen is sent as 1.00. The door opens with no value chosen, and then no start carries one.
5. Where the choice is kept. With the door's own choices, in the review copy. It is no part of the account's record. A ride's own record keeps its start, so a ride resumed keeps the value its start carried, whatever the door says by then.
6. The record says which. A ride's start is part of its record, so a stored ride and a replay say whether a value was carried and which. A ride that carries none, on data whose `field_zoom_start` is 1.00, is tick for tick the ride of today; the contract's builder MEASURED that on 9,000 ticks.
7. Each value rides before it is offered. The door offers a value only where a test has ridden a whole level at it on each of the four judged windows and has held that the ride ends, that the field value never falls and that it ends at 1.00. The rider field builder's.
8. The words on the door. The door names the choice as the field's view at a level's start and shows the four values as hundredths with today's marked: 67, 75, 83, 100 (today). The words are the review copy's alone and are no row of the plan's text.
9. When Brandon has picked. Step 2 of addendum 031 sets `field_zoom_start` to his value by a later addendum, in a round that records the rides anew. That addendum also says whether the list and the door's choice stay in the review copy or go.

## What is UNKNOWN

- Which value Brandon picks, and whether he keeps the closer start at all.
- Whether every value of the list rides whole on every window today. STATED by the rider field builder on a probe of Dec 5, 2026, 1:22 PM MT (not a hand-in): with the start at 0.75, 11 of his test files are red and one never ends; whether that is the tests' laid view or the rules is not yet known. Rule 7 stands between that and the door.
- How the pictures read in the closer view. MEASURED by the sheets builder in scratch on Dec 5, 2026, 1:25 PM MT: the floor's and the walls' sources are 98.53 px a L, so at 0.75 the ground is shown 1.33 times enlarged on the iPad whatever the pack does; the knight and his horse can be cut for the closer view at about 1.4 megabytes. Not ruled here.
