## 13. Packs: the stores' side

The pack pages themselves are in `game-plan/PACKS.md`: the door, the list, a pack's page, the twelve states, restore, saves, the seam, the plugin, the tests and the words. This section holds the stores' side alone (P2C-184 o).

HIS, Dec 1, 2026, about 3:58 PM MT: "Let's go ahead and plan to add in those purchasable pages where users can actually buy packs so they're already built and ready again. We won't be including that in the showcase, but as soon as the showcase is approved, we need those there so we can start creating and adding that content".

What that changes and what it leaves (P2C-184 a, b):

- The pages and the machinery of a purchase are planned now and built with the game. They sit behind one build setting, `packs`, which is off in the showcase build and in every store version before the first pack. A build with it off holds no purchase code (section 4).
- No pack is designed here. What a pack holds, its name, its picture and its price wait for his brainstorm. HIS, Dec 1, 2026, about 10:29 AM MT: "after V one is finished and the showcase video has been approved in the Slack channel".
- Versions 1.0 and 1.1 take no money (S7). `packs` goes on in the store version that carries the first pack, whichever number it has.
- A pack does not turn ads off (HIS, section 1).

What the stores ask on the day he starts charging:

| What | App Store | Google Play |
|---|---|---|
| Agreement | The Paid Apps Agreement; without it the app can only be free ({{A:M01}}, {{A:M08}}). It must be active even to test a purchase in the sandbox: {{PQ:B3-14}} | A payments profile, which is the merchant account ({{G:M01}}, {{G:M02}}). A Console and a payments profile can be linked once only and never unlinked ({{G:A23}}) |
| Tax form | A US developer fills in a W-9, after the agreement ({{A:M02}}) | A W-9 inside the payments profile ({{G:M03}}) |
| Bank | Bank details, after the tax forms ({{A:M03}}) | In the payments profile ({{G:M11}}) |
| The kind of product | A pack bought once and kept is a Non-Consumable ({{A:G21}}) | A one-time product of the non-consumable kind ({{P:B4-01}}; {{P:B4-02}}). Its older name is in-app product ({{P:B4-03}}) |
| The store's own purchase system | Required to unlock content in the app ({{M:gl_311}}) | Required for digital goods ({{G:M04}}); in the US not while a court order stands ({{G:M08}}). Play Billing Library version 8 or later ({{G:M12}}); the newest is 9.1.0 ({{P:B4-30}}) |
| Restoring | Lasting purchases must be restorable ({{M:gl_311}}); Apple requires a restore button ({{D:K02}}); the store returns every such purchase the account owns ({{D:K03}}) | The billing code can list what the account owns ({{D:K14}}). A purchase not acknowledged within three days is refunded ({{D:K13}}). Whether Google asks for a restore control is UNKNOWN ({{P:B4-12}}) |
| The store's share | 15 percent in the Small Business Program, which must be applied for ({{A:M06}}, {{A:M07}}) | 10% service fee plus 5% billing fee on the first 1 million US dollars a year, where it has rolled out ({{G:M07}}) |
| Random items | Odds shown before purchase ({{A:G20}}) | Odds shown before purchase ({{G:M05}}) |
| Review | Purchases must be complete and visible to the reviewer ({{A:G22}}) | Support answers expected within three business days ({{H:PR09}}) |
| In the game | The pack pages and the two restore controls (`PACKS.md` sections 3 to 7) | The same |

The product of a pack in each console. The strings are the ones in the game's pack list (`PACKS.md` section 10), so a pack is typed once and entered twice.

| Field | App Store Connect | Play Console |
|---|---|---|
| The product | An In-App Purchase of the Non-Consumable type ({{A:G21}}) | A one-time product ({{P:B4-01}}) |
| A name for his own lists | The reference name, up to 64 characters ({{P:B3-03}}) | none read |
| Product id | Letters, numbers, hyphens, periods and underscores, up to 100 characters ({{P:B3-04}}). It cannot be edited afterwards ({{P:B3-10}}) | {{MPQ:g_pid}}. It cannot be changed or used again ({{P:B4-15}}) |
| Name shown to players | The display name, 2 to 30 characters ({{P:B3-05}}) | The title, up to 55 characters, 25 advised ({{P:B4-16}}) |
| Description | 45 characters at most ({{P:B3-06}}) | Up to 200 characters ({{P:B4-17}}) |
| Picture | A picture for review only (below) | A product icon: {{MPQ:g_icon}}. Its size is {{MPQ:g_icon_size}}, a 32-bit PNG of up to 1 MB, with no text, promotion or branding in it. Whether a product must have one is UNKNOWN (not said in the sentences read) |
| How many at once | not a setting of this type | The page offers {{MPQ:g_multi}} It stays off: a pack is bought once |
| Putting it on offer | With a version of the app (below) | {{MPQ:g_activate}} |
| How many products | Up to 10,000 for an app ({{P:B3-15}}) | 1,000 for an app by default ({{P:B4-18}}) |

Before the first product:

- Apple. The Paid Apps Agreement, the W-9 and the bank details come first, since the sandbox needs the agreement active (the table above). The proof in Xcode needs none of them: {{PQ:B5-01}}.
- Google. A payments profile, and a build that carries the billing library, published on a track: {{PQ:B4-22}}. So nothing of Google's side can be tried before the developer account of step 16 exists.
- Trying a purchase on Google: a licence tester can run a build that was never uploaded ({{P:B4-20}}). The package name must match an app set up in Play, and the account must be a licence tester ({{P:B4-21}}). His own publishing account always is one ({{P:B4-23}}). A tester pays with a test method ({{P:B4-32}}).

Review, on Apple:

- The first product goes in with a new version of the app: {{PQ:B3-02}}. In full: {{PQ:B3-01}}. That version is the one where `packs` goes on.
- A later pack still needs a new version of the game, because every file of the game ships in the app (section 4), so its things arrive with a build.
- Each product carries a picture for review: {{PQ:B3-07}}. Its size: {{PQ:B3-08}}. PROPOSAL: it is a capture of the pack's own page, taken from the build at one of the listing's sizes (section 9).
- Each product carries notes for review, up to 4000 characters ({{P:B3-09}}).
- The version's notes for review name the pack pages and say where the reviewer finds them. Apple: {{PQ:B1-02}}. And: {{PQ:B1-06}}. Purchases that are not obvious delay the review ({{P:B1-07}}).
- PROPOSAL for the version's notes, the words his to turn: `New in this version: the PACKS page, opened from the PACKS door on the main menu. Each pack is a Non-Consumable In-App Purchase. Restore is at the foot of the PACKS page and in Settings.`

Review, on Google: whether a later product needs a new build by Google's own rule is UNKNOWN ({{P:B4-19}}). The first one needs the published build named above.

Family Sharing (Apple). It lets a buyer share a Non-Consumable with up to five more family members, by a switch on each product ({{P:B3-11}}). {{PQ:B3-12}}. A family member may have to press restore to get the pack ({{P:B3-13}}). Whether it is on for a pack is his alone, at the first pack (P2C-184 n).

Refunds:

- Apple. A refunded or revoked product leaves the list of what is owned: {{PQ:B2-15}}. The transaction also carries the day of the refund ({{P:B2-16}}).
- Google. A refund of a one-time product reaches the developer through a tool made for a server ({{P:B4-25}}), and Google strongly advises a server of the developer's own ({{P:B4-31}}). This game has no server (section 4). Whether a refunded pack leaves what the phone is told it owns, with no server, is UNKNOWN ({{P:B4-26}}).
- What the game does with a refund is state 10 of `PACKS.md` section 6.

The privacy forms under each plugin (the forms are in section 9):

- With the first plugin, the one that talks to the two stores directly, nothing about a purchase goes to a third party (P2C-184 k). What that plugin puts on Apple's privacy label and on Google's Data safety form is UNKNOWN: its README does not speak of either ({{P:B6-31}}).
- With the stand-in, RevenueCat's plugin, both forms gain a line. For Apple's label: {{PQ:B6-15}}. For Google's form: {{PQ:B6-16}}.
- Both forms of section 9 are answered again for the version that carries the first pack, with the plugin that passed the proof.

Billing code on Google: old versions of the billing library are retired on fixed dates (section 14).

Settled by P2C-184 (l), where P2C-142 (g) had left them open: the Store's `BUY` and the Upgrades' Refund speak of gold and stay as they are. The price button of a pack carries the price alone. Whether the words buy and purchase may stand on the pack pages at all under California's law is a lawyer's question (`PACKS.md` section 13; section 15).

Still for his brainstorm:

- What a pack holds, its name, its picture and its price.
- Project Planner's starting line of this morning, his to change (P2C-146 h): "nothing paid sells gold, strength or a shortcut".

Known fault to test for: a Vampire Survivors player could not get packs back on a new phone with restore purchases ({{D:B22}}). The pack pages are tested against it by name (`PACKS.md` section 12).

Whether income from an ad network needs any Apple agreement is UNKNOWN ({{A:M04}}).
