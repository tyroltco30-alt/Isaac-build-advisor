# Mechanics and source register

Current coverage: 72 items. First batch checked October 19, 2026; second batch checked October 21, 2026; third and fourth batches checked November 2, 2026. Target: Repentance, excluding Repentance+.
The precise Repentance patch baseline remains to be selected before implementing patch-sensitive mechanics.

## First batch: five supported items

| ID | Item | Implemented stat effects | Explicit exclusions | Wiki source |
| --- | --- | --- | --- | --- |
| 50 | Steven | +1 regular damage modifier | No new attack simulation | [Steven (Item)](https://bindingofisaacrebirth.wiki.gg/wiki/Steven_%28Item%29) |
| 196 | Squeezy | +0.4 internal Tears | Two Soul Heart pickups and health changes | [Squeezy](https://bindingofisaacrebirth.wiki.gg/wiki/Squeezy) |
| 143 | Speed Ball | +0.3 Speed; +0.2 Shot Speed | Spun transformation tracking and bonuses | [Speed Ball](https://bindingofisaacrebirth.wiki.gg/wiki/Speed_Ball) |
| 183 | Tooth Picks | +0.7 internal Tears; +0.16 Shot Speed | Tear color | [Tooth Picks](https://bindingofisaacrebirth.wiki.gg/wiki/Tooth_Picks) |
| 632 | Evil Charm | +2 Luck | Status immunity simulation; Repentance+ protection additions | [Evil Charm](https://bindingofisaacrebirth.wiki.gg/wiki/Evil_Charm) |

Method: compare supplied item descriptions with indexed wiki.gg Effects sections and edition markers. This is documentary verification, not an in-game test. The wiki distinguishes Repentance+ additions for Evil Charm, including expanded fire/poison protections, cobweb slowdown immunity and temporary creep protection; those additions are not implemented.

## Shared calculations

Existing [damage formula](https://bindingofisaacrebirth.wiki.gg/wiki/Damage) and [fire-rate formula](https://bindingofisaacrebirth.wiki.gg/wiki/Tears?cfval=2) are retained. A regular damage modifier is added before the square root; it is not added directly to displayed Damage. Internal Tears is converted to attacks per second before display. Five items therefore add seven stat modifiers through existing shared formulas.

The existing 11 supported item rules were migrated without expanding their scope. Their historical sources remain in `src/data/stat-model.json` and the Lab 4 documentation. They were regression-tested, not individually re-researched in this milestone. Sacred Heart and Cricket's Head now use ordered multiply/add stages. This is a limited reusable stage system: multiplier exclusion groups, direct fire-rate additions, conditional triggers and copy-count rules are still future work.

## Data ownership and limitations

- `src/data/item-effects.json` is the curated registry used by the calculator. Add verified item effects there, with edition, source and coverage notes.
- Original item descriptions and the original nine additive allowlist entries remain untouched in `items.json` as imported reference data. Registry entries take precedence.
- Synthetic modifiers remain accepted by the engine for tests and backwards compatibility.
- Stable item-ID ordering makes floating-point summation deterministic. The engine recalculates from the character baseline; it does not mutate source records.
- Current support means stat coverage, not full item simulation. No health model, DPS model, synergy detector or recommendation system was added.
- Character mechanics, innate attack replacements, Eden ranges and Jacob/Esau shared-inventory assumptions retain the prototype's limitations.
- Starting equipment still uses the inherited name matching and baseline inclusion approach. Migration to stable equipment IDs is deferred.

## Numerical acceptance examples for Isaac

| Loadout | Damage | Tears/s | Speed | Shot Speed | Luck |
| --- | --- | --- | --- | --- | --- |
| Baseline | 3.50 | 2.73 | 1.00 | 1.00 | 0 |
| Steven | 5.19 | 2.73 | 1.00 | 1.00 | 0 |
| Squeezy | 3.50 | 3.12 | 1.00 | 1.00 | 0 |
| Tooth Picks | 3.50 | 3.45 | 1.00 | 1.16 | 0 |
| All five new items | 5.19 | 3.92 | 1.30 | 1.36 | 2 |

Values are rounded for display. Full-precision tests use a tolerance of 1e-9. Expected numerical fixtures were evaluated separately from the engine using the documented formulas; they are not direct observed game HUD measurements.

## Second batch — October 21, 2026

| ID | Item | Implemented | Explicit exclusions | Verification source |
| --- | --- | --- | --- | --- |
| 72 | Rosary | +0.5 internal Tears | Soul Hearts, Bible pool changes, Seraphim progress | [Rosary](https://bindingofisaacrebirth.wiki.gg/wiki/Rosary) |
| 381 | Eden's Blessing | +0.7 internal Tears | Next-run reward generation and persistence | [Eden's Blessing](https://bindingofisaacrebirth.wiki.gg/wiki/Eden%27s_Blessing) |
| 340 | Caffeine Pill | +0.3 Speed | Size changes, random pill and its effects | [Caffeine Pill](https://bindingofisaacrebirth.wiki.gg/wiki/Caffeine_Pill) |
| 590 | Mercurius | +0.4 Speed | Door behavior and special-room exceptions | [Mercurius](https://bindingofisaacrebirth.wiki.gg/wiki/Mercurius) |
| 343 | Latch Key | +1 Luck | Soul Heart and Key pickups | [Luck, Latch Key row](https://bindingofisaacrebirth.wiki.gg/wiki/Luck) |

Compared against supplied descriptions using indexed wiki.gg text. Direct Rosary, Mercurius and Latch Key requests returned HTTP 403; the accessible indexed Effects sections and Luck table supplied verification. Rosary's Tears bonus is explicitly marked Added in Repentance. Eden's Blessing has Repentance+ changes to next-run reward limits; those rewards are outside the model. No secondary mechanics were inferred as simulated.

For Isaac with only the second batch: Damage 3.50, Tears 4.05/s, Range 6.50, Speed 1.70, Shot Speed 1.00, Luck 1. Rosary alone gives 3.228284784041691 Tears/s; Eden's Blessing alone gives 3.445173216943037; together they give 4.054054054054054. These are formula-based fixtures, not in-game measurements.

Tests in `src/second-batch.test.js` check individual unchanged stats, combined effects, each item's removal, existing multipliers and caps, penalties after exceeding caps, Cain's starting Luck and Speed, save restoration, duplicate IDs and input order. No new item-specific calculation functions were necessary.

## Character state — October 30 implementation, November 2 acceptance

All 34 characters can track items. Estimates remain partial; enabling a character does not claim full simulation. `src/character-abilities.js` sanitizes saved manual state and owns Tainted Lazarus inventory transitions.

| Character | Implemented | Limits |
| --- | --- | --- |
| Eve | Manual Whore of Babylon: regular Damage +1.5, Speed +0.3, character multiplier 0.75 → 1 | User sets the actual in-game active state; health threshold not detected |
| Samson | Manual 0–6 hits: flat bonuses 0.5, 0.7, 0.9, 1.1, 1.3, 1.5; after Sacred Heart, before Cricket's Head | Reset manually per floor; Birthright cap excluded |
| Tainted Judas | Dash Speed +1, capped at 2; entered regular Damage bonus | Timers, decay, invulnerability and attack damage excluded |
| Tainted Samson | Berserk Speed +0.4 and flat Damage +3 | Tears marked Unmodeled during berserk; melee cadence unverified |
| Tainted Bethany | 75% of supported gains above base, excluding Luck | Direct fire-rate exceptions and wisps excluded; charge counter is a reminder |
| Tainted Lazarus | Selected-form stats and separate saved inventories | Flip/room triggers, shared quest effects and Birthright excluded |
| Tainted Eve / Apollyon | Saved clot / locust count | Counts do not alter calculated stats |
| Tainted Forgotten | Skeleton attack stats; Soul movement; inapplicable attributes N/A | Throwing, health and attack DPS excluded |

Sources checked October 30: [Whore of Babylon](https://bindingofisaacrebirth.wiki.gg/wiki/Whore_of_Babylon), [Samson](https://bindingofisaacrebirth.wiki.gg/wiki/Samson), [Damage](https://bindingofisaacrebirth.wiki.gg/wiki/Damage), [Dark Arts](https://bindingofisaacrebirth.wiki.gg/wiki/Dark_Arts), [Tainted Samson](https://bindingofisaacrebirth.wiki.gg/wiki/T-Samson), [Tainted Bethany](https://bindingofisaacrebirth.wiki.gg/wiki/T-Bethany), [Tainted Lazarus](https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Lazarus). Documentary checks, not direct game measurements.

Regression examples: Samson at six hits gives 9.50 Damage; Tainted Bethany with Pentagram gives approximately 4.77; dead Tainted Lazarus with Sacred Heart gives approximately 13.07 (binary floating-point display rounding). Original version-1 saves remain valid. Reset clears manual state and both Lazarus inventories. All 36 tests cover formulas, state sanitation, restoration and prior item rules.

## Third batch — November 2, 2026

Current numerical coverage is 26 items. Values below apply to Repentance, excluding Repentance+.

| ID | Item | Supported modifiers | Source and exclusions |
| --- | --- | --- | --- |
| 70 | Growth Hormones | +1 regular Damage, +0.2 Speed | [Effects](https://bindingofisaacrebirth.wiki.gg/wiki/Growth_Hormones); older +0.4 Speed excluded; Spun excluded |
| 165 | Cat-o-nine-tails | +1 regular Damage, +0.23 Shot Speed | [Boss pool row](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)); no attack DPS simulation |
| 255 | Screw | +0.5 internal Tears, +0.2 Shot Speed | [Items table row](https://bindingofisaacrebirth.wiki.gg/wiki/Item); regular Tears cap applies |
| 341 | Torn Photo | +0.7 internal Tears, +0.16 Shot Speed | [Effects](https://bindingofisaacrebirth.wiki.gg/wiki/Torn_Photo); regular Tears cap applies |
| 345 | Synthoil | +1 regular Damage, +2.5 Range | [Effects](https://bindingofisaacrebirth.wiki.gg/wiki/Synthoil); older range/falling-speed effects and Spun excluded |

Imported descriptions mix editions for Growth Hormones and Synthoil. Preserve those historical records and resolve the effects using the curated registry and visible effect notes. Indexed wiki Effects and edition markers supplied the checks; direct item-page fetches returned HTTP 403. This is documentary verification, not in-game measurement. Damage bonuses enter the square-root formula rather than adding directly to displayed Damage. Range is the attribute, not literal melee/beam reach.

Independent formula fixtures for Isaac with all five: Damage 7.506663706334525, Tears 4.054054054054054/s, Range 9, Speed 1.2, Shot Speed 1.59, Luck 0. Tests cover each item, combined/removal behavior, caps, duplicate/order independence, Eve/Samson manual state, Bethany suppression and Lazarus inventory restoration. Total test count: 40 passing. Registry changes reuse the existing engine; no new calculation branch is required.

## Pickup comparison — November 2, 2026

Compare uses the same calculator twice with identical character, active form and manual state: current collected items, then those items plus the candidate. It does not mutate or save an inventory. Already-owned and starting items cannot be added twice. A finite change is calculated before rounding, with tiny nonzero changes shown as less than 0.01. Random profiles retain before/after ranges and label the difference Varies. N/A, Unmodeled and Unverified stay distinct. Unsupported candidates show Unknown projected totals and Not modeled changes; they do not imply no effect. Existing unsupported items trigger a partial-comparison warning. All normal engine limits and shared Jacob/Esau assumptions remain visible.

No new item rules, sources or recommendations were added. src/item-comparison.test.js covers nonlinear gains, caps, nonmutation, duplicate/start ownership, unsupported candidates, random ranges, N/A roles, berserk cadence, paired profiles, selected Lazarus form and Bethany suppression. Total: 44 tests passing.

## Build insights — November 2, 2026

Insights reuse calculated totals and compare them with an empty collected inventory and default manual state for the same character/form. Thus selected manual effects contribute to the reported gains; starting equipment already in the baseline does not appear as a newly collected gain. Numeric changes are computed before rounding. Random starting profiles keep possible ranges; N/A attributes are omitted, and unmodeled cadence remains an explicit limitation. Gains and trade-offs describe attributes, not win probability, attack DPS, synergy strength or pickup recommendations. Stat caps can hide additional modifiers. Coverage counts collected modeled/unmodeled items and names up to three unmodeled items in the limitation details.

Three regression tests cover starting state, nonlinear changes, manual activation, unsupported inventory, random ranges, paired inventories, berserk cadence, Forgotten roles, Lazarus selected form, Bethany suppression and immutable data. Total: 47 passing tests. No new game rules or external service were introduced.


## Fourth batch — 25 items

See [Fourth-batch effects, sources and validation](FOURTH_BATCH.md). Current total: 51 supported item IDs, 52 passing tests. This batch adds permanent additive modifiers without changing the engine. Health, spawned pickups, status effects, transformations and conditional synergies are explicitly excluded from the item notes. Sausage remains deferred due to conflicting Shot Speed values.
