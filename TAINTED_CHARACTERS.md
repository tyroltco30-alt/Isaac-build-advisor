# Tainted roster — November 2, 2026

## Release scope

The character selector now flips between 17 original and 17 tainted entries on the same URL. It selects the matching counterpart in either direction. Tainted entries provide starting-profile reference information, sources and original local portrait variants. All entries can start tracked runs. Supported item effects produce partial estimates, with character-specific limits shown beside the totals. This supersedes the October 30 reference-only release.

Original-character builds, saves and 51 supported item effects retain their established behavior. The original Lab 4 application and submission are untouched.

## Sources and verification

Research used indexed wiki.gg infoboxes, introductory paragraphs and edition-marked notes. Direct requests to some wiki pages returned HTTP 403; no runtime network dependency was introduced. These are documentary checks, not in-game validation. Sources and dates are also embedded in every tainted record.

| Profile | Character source | Important distinction |
| --- | --- | --- |
| Isaac | [Tainted Isaac](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Isaac) | Limited passive inventory and cycling choices; exact starting health remains explicitly unverified |
| Magdalene | [Tainted Magdalene](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Maggy) | Health leakage, contact attacks and pocket Yum Heart |
| Cain | [Tainted Cain](https://bindingofisaacrebirth.wiki.gg/wiki/The_Hoarder) | Pocket Bag of Crafting; no starting Lucky Foot |
| Judas | [Tainted Judas](https://bindingofisaacrebirth.wiki.gg/wiki/T-Judas) | 3.5 starting Damage; pocket Dark Arts and Black Heart health |
| ??? | [Tainted ???](https://bindingofisaacrebirth.wiki.gg/wiki/The_Soiled) | Poop charges and pocket Hold |
| Eve | [Tainted Eve](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Eve) | Internal Tears -0.5 with ×0.66 fire rate; Sumptorium and clots |
| Samson | [Tainted Samson](https://bindingofisaacrebirth.wiki.gg/wiki/T-Samson) | Innate berserk; no starting Berserk! collectible |
| Azazel | [Tainted Azazel](https://bindingofisaacrebirth.wiki.gg/wiki/T-Azazel) | No flight; thin beam and sneeze, not normal Azazel's attack |
| Lazarus | [Tainted Lazarus](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Lazarus) | Separate living and dead starting profiles and inventories |
| Eden | [Tainted Eden](https://bindingofisaacrebirth.wiki.gg/wiki/T-Eden) | Random ranges; no generated seed or inventory |
| Lost | [Tainted Lost](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Lost) | Holy Card rather than Holy Mantle; damage multiplier 1.3 |
| Lilith | [Tainted Lilith](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Lilith) | Innate familiar attack, not a starting Gello collectible |
| Keeper | [Tainted Keeper](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Keeper) | Two Coin Hearts, quadruple shot, low internal Tears, priced items |
| Apollyon | [Tainted Apollyon](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Apollyon) | Pocket Abyss and starting locust |
| Forgotten / Soul | [Tainted Forgotten](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Forgotten) | Skeleton cannot move; Soul cannot attack; exact initial shared health quantity remains unverified |
| Bethany | [Tainted Bethany](https://bindingofisaacrebirth.wiki.gg/wiki/T-Bethany) | Blood charges, Lemegeton and suppressed gains above base |
| Jacob | [Tainted Jacob](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Esau) | One playable character pursued by Dark Esau, rather than a second shared-inventory brother |

Common stat checks: [Characters](https://bindingofisaacrebirth.wiki.gg/wiki/Characters), [Damage](https://bindingofisaacrebirth.wiki.gg/wiki/Damage), [Fire rate](https://bindingofisaacrebirth.wiki.gg/wiki/Tears), [Speed](https://bindingofisaacrebirth.wiki.gg/wiki/Speed), [Luck](https://bindingofisaacrebirth.wiki.gg/wiki/Luck), and [Shot Speed](https://bindingofisaacrebirth.wiki.gg/wiki/Shot_Speed).

Tainted Cain uses the [Repentance v1.7.9b revision](https://bindingofisaacrebirth.wiki.gg/wiki/V1.7.9b), with 4.2 starting Damage and 4.5 Range. Luck remains 0 because he does not start with Lucky Foot. This is a documented patch choice for this profile, not a blanket claim that every mechanic has been pinned to a specific patch.

Repentance+ changes were excluded, including altered Flip charging, Abyss item-quality scaling and Eden reroll behavior. Health is not inferred from a missing icon. Unverified health text remains visible instead of guessing. The Soul's inapplicable attack attributes display N/A rather than zero.

## Maintenance and tests

- `scripts/update-tainted-data.mjs` is the maintained transcription used to generate `src/data/tainted-characters.json`. It calculates fire rates with the existing shared formula and never fetches from the network.
- `tainted-*` IDs and `originalId` are app keys, not game console IDs.
- `src/roster.js` maps counterparts without changing URL or saved run state.
- Five new automated tests cover 34 distinct app IDs, all counterpart round-trips, provenance and equipment references, unusual baselines, random/paired roles and restoration for all characters. Seven additional ability/state tests bring the total to 36 passing at the character milestone (40 after the third item batch).
- Build passed. Browser checks verified both flip directions, retained counterpart selection, several unusual tainted profiles and the original reference-only status. The November 2 browser checks additionally verified crafted-item tracking, independent Lazarus form inventories, manual ability controls, persistence and reset. Dedicated mobile-device and assistive-technology checks are still outstanding.

Next work: verify the two pending health fields and expand character and item rules in deliberate batches. Inventory caps, crafting recipes, rerolls, wisps and health systems remain unmodeled; Lazarus form ownership is tracked manually.


## Current character support

Tainted Cain accepts items crafted in game without generating recipes. Tainted Lazarus saves separate living/dead inventories and the selected form. Tainted Judas has manual dash and temporary damage controls. Tainted Samson has a manual berserk bonus with Tears marked Unmodeled while active. Tainted Bethany receives 75% of supported gains above base, excluding Luck. Clots, locusts and blood charges are saved reminder counts only. Tainted Forgotten keeps attack estimates on the skeleton and movement Speed on the Soul. Remaining character-specific limitations are visible in each run.
