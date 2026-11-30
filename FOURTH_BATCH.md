# Fourth item batch — November 2, 2026

Added 25 permanent stat rules, increasing numerical coverage from 26 to 51 items. The target remains Repentance, excluding Repentance+. Regular Damage bonuses enter the square-root formula; Tears bonuses are internal modifiers converted to attacks/second with the regular cap. Range is the attribute in tiles, not literal melee or beam reach.

Verification used imported descriptions cross-checked with indexed wiki.gg Effects sections and named table rows, including edition markers. These are documentary checks, not observed in-game measurements. Mixed-version imported descriptions remain intact; curated notes identify the applied values and omissions. Health-only items were not labeled numerically supported merely to increase the count.

Sausage remains unmodeled: its indexed item Effects section says +0.16 Shot Speed, while the imported description and summary tables say +0.2. Resolve this against a pinned game version before adding it. Direct-fire-rate additions, eye-specific attacks, new multipliers and conditional effects were deliberately kept outside this additive batch.

All 52 tests passed. New coverage checks each item and the combined batch against independent six-stat fixtures, every single-item removal, uncapped modifier recomputation, Shot Speed penalties, Damage stages, Samson state, Bethany suppression, Lazarus selected-form stats, save restoration, comparison and insights. An initial Samson fixture incorrectly treated two regular Damage upgrades as a displayed total of seven before Bloody Lust; corrected it to the documented square-root formula plus six flat Damage. No engine change was needed.

Browser checks added all 25 items to Isaac and confirmed all were modeled. With the full batch: Damage 8.60, Tears 5.00/s, Range 39.75, Speed 2.00, Shot Speed 1.32, Luck 2.00. Refresh retained all items. Removing Binky retained the Tears cap; removing Blue Cap increased Shot Speed to 1.48. The supported-only filter showed 51 results. Blue Cap comparison showed +Tears and −0.16 Shot Speed, with health explicitly excluded. Insights regenerated throughout. Evidence: batch-4-browser.png. Final browser test inventory contains the batch except Binky and Blue Cap.

The maintained transcription is scripts/update-fourth-batch.mjs. It validates catalog IDs/names before updating only this batch's registry entries. Imported item records, original Lab 4, dependencies and services remain unchanged. The build passes with the existing nonfatal catalog bundle-size advisory.

## Rules and source register

| ID | Item | Stat modifiers | Source | Omitted effects and edition notes |
| --- | --- | --- | --- | --- |
| 7 | Blood of the Martyr | +1 Damage | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Blood_of_the_Martyr) | Tear color and the Book of Belial / Devil card multiplier synergy are not simulated. |
| 14 | Roid Rage | +0.3 Speed; +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)) | Repentance values replace older Speed/Range/falling-speed effects. Spun transformation is not simulated. |
| 29 | Mom's Underwear | +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Range) | Repentance Range in tiles. Blue Fly spawns, Mom transformation and older falling-speed effects are not simulated. |
| 30 | Mom's Heels | +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Range) | Repentance Range in tiles. Contact damage, Mom transformation and older falling-speed effects are not simulated. |
| 31 | Mom's Lipstick | +3.75 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Range) | Repentance Range in tiles. Heart spawns, Mom transformation and older falling-speed effects are not simulated. |
| 71 | Mini Mush | +0.3 Speed; +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Range) | Repentance modifiers replace older negative Range/falling-speed effects. Size, hitbox and Fun Guy transformation are not simulated. |
| 79 | The Mark | +1 Damage; +0.2 Speed | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/The_Mark) | Black Heart health and Leviathan transformation are not simulated. |
| 80 | The Pact | +0.5 Damage; +0.7 Tears | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Item_Tags_devil) | Black Hearts and Leviathan transformation are not simulated. |
| 101 | The Halo | +0.3 Damage; +0.2 Tears; +1.5 Range; +0.3 Speed | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/The_Halo) | Repentance Range is +1.5 tiles. Health, healing, Seraphim and older falling-speed effects are not simulated. |
| 110 | Mom's Contacts | +1.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Range) | Repentance Range is +1.5 tiles. Petrifying tears, status chance and Mom transformation are not simulated. |
| 138 | Stigmata | +0.3 Damage | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Item) | Health and healing are not simulated. |
| 176 | Stem Cells | +0.16 Shot Speed | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)) | Health and healing are not simulated. |
| 189 | SMB Super Fan | +0.3 Damage; +0.2 Tears; +0.2 Speed; +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/SMB_Super_Fan) | Repentance Range is +2.5 tiles. Health, full healing and older falling-speed effects are not simulated. |
| 193 | MEAT! | +0.3 Damage | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Meat) | Health and healing are not simulated. |
| 194 | Magic 8 Ball | +0.16 Shot Speed | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)) | Random card generation and Planetarium chance are not simulated. |
| 197 | Jesus Juice | +0.5 Damage; +1.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Jesus_Juice) | Repentance Range is +1.5 tiles; older falling-speed effects are not applied. |
| 253 | Magic Scab | +1 Luck | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)) | Health and healing are not simulated. |
| 339 | Safety Pin | +2.5 Range; +0.16 Shot Speed | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)) | Repentance Range is +2.5 tiles. Black Heart health and older falling-speed effects are not simulated. |
| 342 | Blue Cap | +0.7 Tears; -0.16 Shot Speed | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_Pool) | Shot Speed penalty included. Health, healing and Fun Guy transformation are not simulated. |
| 355 | Mom's Pearls | +2.5 Range; +1 Luck | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Range) | Repentance Range is +2.5 tiles. Soul Heart health, Mom transformation and older falling-speed effects are not simulated. |
| 370 | Mr. Dolly | +0.7 Tears; +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Crane_Game_(Item_Pool)) | Repentance Range is +2.5 tiles. Random Heart pickups, health and older falling-speed effects are not simulated. |
| 438 | Binky | +0.75 Tears | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Binky) | Soul Heart health, size, hitbox and voice changes are not simulated. |
| 455 | Dad's Lost Coin | +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)) | Repentance Range is +2.5 tiles. The dropped Lucky Penny is not collected automatically and gives no modeled Luck bonus. Older falling-speed effects are not applied. |
| 547 | Divorce Papers | +0.7 Tears | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Boss_(Item_Pool)) | Bone Heart health and the spawned Mysterious Paper trinket are not simulated. |
| 659 | Tropicamide | +2.5 Range | [Wiki reference](https://bindingofisaacrebirth.wiki.gg/wiki/Range) | Range in tiles included; tear size and attack-specific reach/DPS are not simulated. |
