Showcase note (October 19, 2026): character records below are inherited from Lab 4. Current stat coverage is 21 items (updated October 21, 2026); historical verification below describes the original 11. See MECHANICS.md and DEVELOPMENT_LOG.md.

# Repentance character data

Checked October 18, 2026. The app uses local JSON only; no research fetch is performed at runtime. Original document notes remain available.

## Sources and interpretation

Research used the [Characters overview](https://bindingofisaacrebirth.wiki.gg/wiki/Characters), individual character pages below, [Fire rate](https://bindingofisaacrebirth.wiki.gg/wiki/Tears?cfval=2), [Damage](https://bindingofisaacrebirth.wiki.gg/wiki/Damage), [Luck](https://bindingofisaacrebirth.wiki.gg/wiki/Luck), [Range](https://bindingofisaacrebirth.wiki.gg/wiki/Range), and [Shot Speed](https://bindingofisaacrebirth.wiki.gg/wiki/Shot_Speed). Direct web fetches returned 403; indexed wiki text was read, with paired health icons checked in the live wiki infoboxes. Repentance annotations were used; Repentance+ changes were excluded.

Damage records effective starting damage, not the 3.5 internal base or the multiplier alone. Exact source-derived damage is retained (e.g. Judas 4.725), rather than claiming the game HUD rounds the same way as JavaScript. Fire rate is calculated from the wiki’s internal Tears modifier and character fire-rate multiplier, then displayed to two decimals with ≈. Range uses Repentance tiles, not old tear-height values. Cain’s Luck 1 includes Lucky Foot; it is not added twice. All default snapshots exclude conditional unlocks.

The selector retains these starting snapshots. The run panel now displays estimated current totals using the damage and fire-rate formulas, with 11 modeled items. Sacred Heart uses ×2.3 then +1 flat damage. See the current model and limitations in README.md. This remains a partial gameplay calculator.

## Recorded baselines

| Character / form | Damage | Tears ≈ attacks/s | Range | Speed | Shot Speed | Luck |
| --- | --- | --- | --- | --- | --- | --- |
| Isaac | 3.5 | 2.73 | 6.5 | 1 | 1 | 0 |
| Magdalene | 3.5 | 2.73 | 6.5 | 0.85 | 1 | 0 |
| Cain | 4.2 | 2.73 | 4.5 | 1.3 | 1 | 1 |
| Judas | 4.725 | 2.73 | 6.5 | 1 | 1 | 0 |
| ??? (Blue Baby) | 3.675 | 2.73 | 6.5 | 1.1 | 1 | 0 |
| Eve | 2.625 | 2.73 | 6.5 | 1.23 | 1 | 0 |
| Samson | 3.5 | 2.50 | 5 | 1.1 | 1.31 | 0 |
| Azazel | 5.25 | 0.86 | 4.5 | 1.25 | 1 | 0 |
| Lazarus | 3.5 | 2.73 | 4.5 | 1 | 1 | -1 |
| Eden | Random | Random | Random | Random | Random | Random |
| The Lost | 3.5 | 2.73 | 6.5 | 1 | 1 | 0 |
| Lilith | 3.5 | 2.73 | 6.5 | 1 | 1 | 0 |
| Keeper | 4.2 | 1.06 | 6.5 | 0.9 | 1 | -2 |
| Apollyon | 3.5 | 2.73 | 6.5 | 1 | 1 | 0 |
| The Forgotten | 5.25 | 1.36 | 6.5 | 1 | 1 | 0 |
| The Soul | 3.5 | 2.73 | 6.5 | 1.3 | 1 | 0 |
| Bethany | 3.5 | 2.73 | 6.5 | 1 | 1 | 0 |
| Jacob | 2.75 | 3.00 | 5 | 1 | 1.15 | 1 |
| Esau | 3.75 | 2.50 | 8 | 1 | 0.85 | -1 |

Eden’s stored ranges describe the randomized base before random starting items, not a generated final loadout. Root startingStats for paired entries references the first profile for compatibility; the UI renders both statProfiles instead of treating them as one character.

## Health, equipment and abilities

### Isaac

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Isaac)

Health: 3 filled Red Heart containers. Pickups: 1 Bomb. Fixed items: none.

No innate attack replacement.

Conditional (not equipped): The D6 — after defeating Isaac as ???.

### Magdalene

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Magdalene)

Health: 4 filled Red Heart containers. Pickups: None by default. Fixed items: Yum Heart.

Yum Heart provides healing when used.

Conditional (not equipped): Full Health pill — after completing Aprils Fool (Repentance).

### Cain

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Cain)

Health: 2 filled Red Heart containers. Pickups: 1 Key. Fixed items: Lucky Foot.

Only fires from his right eye. Lucky Foot improves pill outcomes.

Conditional (not equipped): Paper Clip trinket — after donating 68 coins to the Greed Donation Machine.

### Judas

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Judas)

Health: 1 filled Red Heart container. Pickups: 3 Coins. Fixed items: The Book of Belial.

The Book of Belial grants temporary damage when used; it is not active in this starting snapshot.

### ??? (Blue Baby)

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/%3F%3F%3F_(Character))

Health: 3 Soul Hearts. Pickups: None. Fixed items: The Poop.

Cannot gain Red Heart containers. Has an innate Lil Larva effect when destroying poop.

### Eve

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Eve)

Health: 2 filled Red Heart containers. Pickups: None. Fixed items: Whore of Babylon, Dead Bird.

Whore of Babylon activates at one remaining Red Heart; her damage multiplier then changes from 0.75 to 1.00. Low-health and damage triggers are not simulated.

Conditional (not equipped): Razor Blade — after donating 439 coins to the Greed Donation Machine.

### Samson

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Samson)

Health: 3 filled Red Heart containers. Pickups: None by default. Fixed items: Bloody Lust.

Bloody Lust raises damage after taking hits and resets on a new floor; starting snapshot has no hits.

Conditional (not equipped): Child’s Heart trinket — after completing Ultra Hard.

### Azazel

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Azazel)

Health: 3 Black Hearts. Pickups: 0 - The Fool. Fixed items: none.

Flight and innate short-range Brimstone. Damage is the stat per hit, not beam DPS; Range is the attribute, not actual beam reach. Tears describes charge frequency.

### Lazarus

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Lazarus)

Health: 3 filled Red Heart containers. Pickups: 1 unidentified pill. Fixed items: none.

Can revive as Lazarus Risen once per floor in Repentance. Revivals and death bonuses are not simulated.

Conditional (not equipped): Anemic — after completing Backasswards; adds +1.5 Range, so unlocked starting Range is 6.0 instead of 4.5.

### Eden

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Eden)

Health: Random Red Heart containers and Soul Hearts; seed-dependent. Pickups: 0–2 Bombs, 0–1 Key, 0–5 Coins; possible trinket, pill or card. Fixed items: random active and passive item.

Random active and passive item. Exact starting stats and health depend on the seed and starting items; this app does not generate an Eden seed.

### The Lost

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/The_Lost)

Health: No visible health; cannot gain health. Pickups: 1 Coin. Fixed items: Eternal D6.

Flight and spectral tears. The internal hidden half Soul Heart is not usable displayed health.

Conditional (not equipped): Innate Holy Mantle effect — after donating 879 coins to the Greed Donation Machine; not an inventory item in Repentance.

### Lilith

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Lilith)

Health: 1 filled Red Heart container and 2 Black Hearts. Pickups: None. Fixed items: Box of Friends, Incubus, Cambion Conception.

Permanently blindfolded; Incubus fires for her and uses 100% of her damage in Repentance. The stat table describes the copied attack, not direct player tears.

### Keeper

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Keeper)

Health: 2 Coin Hearts; 3 after defeating Hush as Keeper. Pickups: 1 Bomb; 1 Coin after defeating Hush as Keeper. Fixed items: none.

Innate triple shot; coins heal him. Health and equipment unlocks are listed as conditions rather than assumed.

Conditional (not equipped): Wooden Nickel — after defeating Isaac as Keeper. Store Key trinket — after defeating Satan as Keeper.

### Apollyon

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Apollyon)

Health: 2 filled Red Heart containers. Pickups: None. Fixed items: Void.

Starts with Void; absorption and its random rewards are not simulated.

### The Forgotten / The Soul

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/The_Forgotten)

Health: The Forgotten: 2 filled Bone Hearts; The Soul: 1 Soul Heart. Pickups: None for either form. Fixed items: none.

Bone club for The Forgotten; The Soul has flight and spectral tears. Club hit damage and reach differ from the displayed attributes; Shot Speed does not affect the club.

### Bethany

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Bethany)

Health: 3 filled Red Heart containers. Pickups: 4 soul charges. Fixed items: Book of Virtues.

Soul and Black Hearts become soul charges instead of health; charges can power her active item.

### Jacob and Esau

[Wiki character page](https://bindingofisaacrebirth.wiki.gg/wiki/Jacob_%26_Esau)

Health: Jacob: 3 filled Red Heart containers; Esau: 1 filled Red Heart container and 1 Soul Heart. Pickups: None for either brother. Fixed items: none.

Separate stats, items and health; movement and consumables are shared. This prototype retains one conceptual item tracker and does not assign pickups to a brother.

## Maintenance

`src/data/characters.json` is the runtime source of truth. `scripts/update-character-data.mjs` holds the maintained research transcription and deterministically regenerates the added fields without network access. It preserves the original document notes and item list. If changing values, update the transcription and JSON together.

## Historical verification of the starting-stat revision

- `npm.cmd test`: 8 passed, 0 failed.
- `npm.cmd run build`: Vite 7.3.7 production build passed (27 modules).
- Production preview on port 4173: Isaac → Magdalene → Cain changed starting stats and health immediately; Cain showed Damage 4.2, Luck 1 and fixed Lucky Foot. Eden showed random base ranges. Jacob and Esau showed separate readouts.
- Starting Cain, searching/adding Pentagram, disabled duplicate addition, refreshing the saved run, and removing Pentagram were verified. Starting values stayed intact while the item subtotal changed +1.00 → +0.00.
- Narrow-screen stat layout visually inspected; screenshot: `character-stats-preview.png`.
- Development run on port 5173 was not modified during testing. Data and assets are bundled locally; internet disconnection itself was not toggled.

## Current total-stat revision

The separate delta table has been removed. Totals recompute from the baseline on every add/remove. `src/data/stat-model.json` records Sacred Heart and Cricket's Head rules and sources; existing nine modifiers are reused through the formulas. All 12 tests pass, including order independence, removal, caps, missing effects, Eden ranges and starting-item deduplication.

Browser verification of total stats: Isaac + Sacred Heart displayed Damage 9.05, Tears 1.97, Shot Speed 0.75 and Range 6.50; removing Sacred Heart restored Damage 3.50, Tears 2.73 and Shot Speed 1.00. Duplicate addition was disabled. Adding Spoon Bender displayed the partial-estimate warning. Final production build passed with 28 modules and no import warnings. Screenshot: `total-stats-preview.png`.


