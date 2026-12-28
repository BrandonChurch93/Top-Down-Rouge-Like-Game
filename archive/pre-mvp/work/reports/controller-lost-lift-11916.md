# Controller lost: first free mouse travel after release

In desktop Face mode the player can click the field or Resume, release, then aim immediately. The click does not aim or steer. A fresh move beyond the dead zone now turns the knight even before the first live input reading.

## Reproduction and boundary

On `e778bbd2301b6302905beb644507db7da7fc092f`, 39 controls passed. In `tests/app/controller-lost-click-11901.test.ts` (preserved blob `6f6d8420a213e6e27dd1eafae374019369930b2c`), both travel-first cases failed at line 149: 640 and 715.191 CSS pixels exceeded 35.556, yet tick 33 to 34 took no bearing and recorded no input. Both read-first controls passed.

`src/app/game.ts:3543–3546` adds four lines. Previously the first live reading could replace the spent lift with the new position, measuring zero travel. For the matching mouse dismissal only, a finite, non-turning pointerup with no buttons left, a current picture, non-touch window, Face setting and live ride now calls `voice.liveAt(mouseClient)`. This sets the measuring origin without issuing a command. The existing spent-contact and strict distance rules still apply. No changes to pointer voice, steering, cut mechanics, plan, rides or data.

Afterward both travel-first cases recorded exactly one face input at tick 33 (side −1, x −996, y −90), with zero steer. Read-first remained silent until movement at tick 34. In `tests/app/controller-lost-lift-11916.test.ts:184–233`, all three buttons spent the drag, shifted lift and echo: 0.75 dead zones stayed silent, 1.25 aimed immediately or after the short move. Travel behind Pause stayed silent.

## Recorded checks

Plan values and full single-threaded no-emit type check passed. Five serial stock groups passed 128/128 across 12 files, no skips, todos or marked cases. Each SHA-256 covers byte-sorted UTF-8 rows of repository path, space, assertion full name and LF.

| Group | Passed | Case SHA-256 |
|---|---:|---|
| 11901, same cases before and after | 2/4 → 4/4 | `2dfd398cf142e6e11f368dc4033fd9f6855b9acb11a9ac9280c29e9063394b76` |
| 11916 | 7/7 | `8778974a6dad8a333d92b81354e3ac98a74dd051104908678baf31ec6dd0ebd5` |
| 11843, 11812, free mouse including Escape | 39/39 | `9ef41cc45843489f79537c44658c094d8d34668a766e4294315c004da83ee00f` |
| Pointer voice, mouse steer, face bearing | 52/52 | `f688ede3ff723896ff0d167eb7e68570025b3dc44bcddde10076bce0cb508e2b` |
| 11720, 11628, 11638, held key/thumb/click | 26/26 | `56921eb5450cf2b7e6ccfdc37547682de8f313ec6d114a66903919fdfc6b6759` |

These checks exercise page listeners and simulation, not a native browser or physical devices. They do not establish behavior for arbitrary synthetic events at different coordinates, live mixed-device timing or a cut already in flight.
