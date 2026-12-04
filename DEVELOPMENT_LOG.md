# AI-assisted development log

## October 19, 2026 — Milestone 1

### Authorized scope

User approved a separate showcase copy, verification and implementation of Steven, Squeezy, Speed Ball, Tooth Picks and Evil Charm, reusable calculation rules, tests and documentation. Target audience remains intermediate Repentance players tracking a run. No recommendation system or character redesign was requested for this milestone.

### Completed changes

- Copied the existing React/Vite app into `Showcase Project/isaac-build-advisor`. Excluded Lab 4 submissions, old production output, and internal work folders. Reused installed dependencies locally; no packages or services were added.
- Preserved the original sandbox and submission artifacts.
- Added a curated effects registry containing the original 11 and five newly sourced items (16 total).
- Replaced item-specific multiplier branches with ordered reusable damage operations while preserving their established behavior.
- Applied stable effect ordering to guarantee consistent arithmetic across pickup permutations.
- Renamed the showcase UI and gave it a separate browser storage key. Added explicit secondary-effect limitations for the five new items.
- Recorded sources and version exclusions in `MECHANICS.md` and the new registry entries.

### Corrections and unsuccessful approaches

1. AI initially entered incorrect expected Tears fixtures: 3.1624 for Squeezy, 3.5481 for Tooth Picks and 4.1593 for the two combined. Tests failed. Separate evaluation of the documented fractional-delay formula gave 3.1241203009513536, 3.445173216943037 and 3.9231452502290494. Corrected the test fixtures, leaving the formula unchanged. This was an AI-generated test-data error, not a user correction or an observed game discrepancy.
2. Strict permutation testing exposed a roughly 1e-15 floating-point difference caused by different addition orders. Rather than weaken the deterministic-output assertion, sorted effects by stable item ID before summing. Rotation, reversal and duplicate tests now pass.
3. Sandboxed Vite build and development startup failed with filesystem EPERM errors. Both succeeded when run with the required approved permissions; no application workaround or dependency change was needed.

### Validation

- Original 12 regression tests retained and passing (support-count expectation updated from 11 to 16).
- Seven additional tests pass: source/value metadata; individual totals; combined effects and removal; character and item multipliers; permutations/duplicates/input immutability; caps and a penalty after exceeding the Tears cap; and explicit coverage omissions.
- Total: **19 tests passed, 0 failed**.
- Production build: passed using Vite 7.3.7.
- Browser results are recorded below after manual verification.

### Responsibility and deliberately deferred work

Numerical support is labeled as stat coverage, with omitted secondary effects stated. Repentance+ Evil Charm changes were explicitly excluded. Health, transformation tracking, triggered effects, new character simulation, synergy detection, recommendations and public deployment remain deferred. This build is a local functioning artifact; it has not been published.

### Presentation evidence still needed

The user chose incremental reuse and accuracy-first scope. Do not characterize the AI's fixture correction as the user's own factual correction. A specific user-led mechanics correction, additional meaningful development milestones, public access and an outside review still need to be documented when they actually occur. Historical Sacred Heart evidence remains in the original Lab 4 materials.

### Browser acceptance results
Passed on the showcase development preview: search and add each of the five items; add button disabled for existing items; all-five totals Damage 5.19, Tears 3.92, Range 6.50, Speed 1.30, Shot Speed 1.36 and Luck 2.00; refresh restores all five; removing Squeezy reduces Tears to 3.45; reset restores Isaac's baseline; supported filter lists 16 items. Coverage notes were visible. Narrow-screen and keyboard-only tests were not repeated. Evidence: milestone-1-browser.png.

## October 21, 2026 — Second additive batch

User asked to continue. Implemented Rosary, Eden's Blessing, Caffeine Pill, Mercurius and Latch Key through registry data only, bringing stat coverage from 16 to 21. All retain explicit omitted-effect notes and dated Repentance sources. No calculator functions or dependencies were added. The UI support count now derives from supported catalog entries rather than a hard-coded number.

Verification: supplied descriptions matched indexed wiki.gg data. Rosary's +0.5 Tears is edition-marked as a Repentance addition. Direct page access returned 403 for some pages; indexed Effects sections and the wiki Luck table were used transparently. Next-run rewards, health, pills, size, door behavior and transformation progress remain deferred.

Validation: **24 tests passed, 0 failed** (19 previous plus 5 new grouped tests). Production build passed. The sandbox again blocked Vite file resolution; the approved build outside the sandbox succeeded. One initial mixed-item Tears fixture was incorrect (3.559168338855575); separate evaluation of T=0.5+0.7-0.4 using the documented equation yielded 3.5585981788251186. Corrected the fixture rather than changing working calculation code. This remains an AI correction, not a claimed user-led mechanics correction.

Browser: added each new item to an existing Isaac/Pentagram/Small Rock build. Duplicate Add buttons disabled correctly. Combined totals were Damage 6.45, Tears 4.33, Range 6.50, Speed 1.50, Shot Speed 1.00 and Luck 1.00. Refresh retained all seven items. Model notes displayed the derived count of 21. Screenshot: `batch-2-browser.png`. Removing the five additions returned to two items and the earlier totals (6.45 Damage, 2.92 Tears, 0.80 Speed, 0 Luck). The removal batch completed but its automation call timed out before returning output; a fresh browser read confirmed the final state. The user clarified that the current test build does not need to be restored or preserved for future checks.

Remaining: character-state expansion, multiplier groups, direct fire-rate effects, broader manual accessibility/responsive tests, in-game validation, outside review, recommendations and public deployment. Original Lab 4 app and submission were not modified.

## October 21, 2026 — Character selection redesign

User requested a cleaner character selection while retaining current information. Explicitly deferred tainted characters and their in-page roster flip until the next iteration.

Replaced the repeated generic-symbol grid with a parchment roster and original local SVG line portraits, a clear selected state, character profile sheet, and prominent Enter the basement action. These are simplified original illustrations, not official game sprites. Kept health, equipment, unlock conditions, special abilities, source links, notes, Eden ranges and both profiles for paired characters. Moved internal calculation detail behind disclosures without changing the numerical engine. Scoped visual styles to the selector so the run tracker retains its established layout. Added small-screen grid/stacking rules, visible keyboard focus and reduced-motion support. No external assets, dependencies or services added.

The selector is now `src/CharacterSelection.jsx`, taking roster and selected character props. This prepares a component boundary for a future normal/tainted roster switch; no tainted data, nonfunctional toggle or invented character information was added.

Validation: all 24 calculation/data tests pass. Browser checks confirmed selected state and profile updates for Cain, Eden, Forgotten/Soul, and Jacob/Esau; both paired profiles remain visible, Eden remains random, and entering a Cain run includes Lucky Foot once. Character change returns to the selector. Source information remains accessible through disclosures. Production build passed (sandbox file-resolution restriction required the existing approved build permission). Dedicated mobile-device and screen-reader testing remains outstanding; responsive rules and semantic controls are implemented, not claimed as fully validated. Screenshot: `character-selection-preview.png`.


User-led visual corrections: requested that The Forgotten look like a skeleton and ??? be blue. Replaced Forgotten's generic body with a skull, eye sockets, teeth, rib cage and bone limbs; gave ??? a blue head and body. Both roster cards and large portraits share these corrections. This is a concrete example of the user correcting AI-generated visual work using game knowledge.

## October 30, 2026 — Tainted roster flip

Continued the user's requested next step: switch to tainted characters without leaving the page. Added an in-place page-turn transition, reverse control, matching counterpart selection, 17 local tainted reference profiles and portrait variants. Retained blue ??? and the skeletal Forgotten. Tainted Jacob is drawn alone, and tainted Azazel has clipped wings rather than flight wings. Reduced-motion preferences disable the transition.

Factual verification used indexed wiki.gg starting stats and edition-marked notes; sources are recorded in TAINTED_CHARACTERS.md and the data. Tainted Cain follows the documented v1.7.9b damage/range change but has 0 Luck. Pocket items are documented separately from innate attacks; Gello-like Lilith attacks and Samson's rage were not invented as starting collectibles. Eden remains random; Lazarus has two profiles; Forgotten and Soul have separate applicable attributes. Two exact starting-health fields remain labeled unverified rather than guessed.

Responsibility/scope decision: this iteration adds the roster and starting-profile browser, not tainted build simulation. The UI says tracking/calculations are coming later and does not offer a start-run button for these reference profiles. A calculator guard prevents accidental application of standard rules, especially for Bethany's stat suppression, form-dependent inventories and rerolls. Original runs and saves retain their format and calculation support.

Validation: 29 automated tests passed (24 existing plus five new grouped checks); production build passed. Browser verified in-place flip, 17 tainted buttons, matching Cain selection on return, random Eden ranges, both Lazarus forms, separate Forgotten/Soul roles and the explicit pending-calculation message. Local preview initially failed to connect from the sandbox; restarting the preview with approved permissions made it accessible. No application workaround or package was added. Portraits are simplified original vector illustrations, not official sprites. Screenshot: tainted-roster-preview.png.

Remaining: two health verifications, tainted tracking and character rules, broader mobile/accessibility checks, outside review, in-game numerical validation, recommendations and public deployment. Lab 4 remains untouched.

## October 30, 2026 — Run dashboard cleanup

User requested a cleaner, more attractive main page after Enter the basement. Extracted that screen into `src/RunDashboard.jsx` with scoped styles in `src/run-dashboard.css`, retaining the existing calculation and persistence callbacks.

The page now has a character portrait/header, item count and coverage summary, explicit starting-health reference, compact inventory cards, a searchable archive and a visually prominent total-stat panel. Starting equipment and collected items are separate; fixed equipment cannot be removed. Original item descriptions, character rules, unlock conditions, numerical limitations and source notes remain accessible through disclosures. Inventory controls and first-pickup prompts focus the search field. The archive renders 30 results initially with Show more; search and filtering still cover the whole catalog. Counts distinguish collected-item stat coverage from full gameplay simulation. Health is labeled as starting reference rather than suggesting it updates during the run.

Validation: existing 29 automated tests passed; production build passed. No calculation rules, character data, dependencies or services changed. Browser checks confirmed entering a run, adding Sacred Heart (Isaac: 9.05 Damage, 1.97 Tears, 0.75 Shot Speed), adding Pentagram and The Belt, disabled duplicate Add buttons, adding/removing unsupported Spoon Bender with the partial-estimate warning, empty search and clearing filters, Show more (30 to 60), the supported filter (21 results), refresh persistence and reset to Isaac's baseline. A narrow viewport check showed stacked layout and equal document/content width (375px), with no horizontal overflow. Temporary viewport override was reset after the check. Mobile evidence: run-dashboard-mobile.png. Desktop evidence: run-dashboard-preview.png.

The first browser action batch stopped because it relied on an element absent from a changed snapshot; reading the current screen recovered the check. This was an automation selection issue, not an application failure. The build emits a non-fatal bundle-size advisory because the local catalog and profile data are included; no new runtime fetch or service was introduced to hide that advisory. Dedicated screen-reader testing remains outstanding. Lab 4 remains untouched.


## October 30–November 2, 2026 — All-character tracking and manual abilities

User requested every character be selectable even with incomplete mechanics, specifically accepting manual crafted-item tracking for Tainted Cain. Removed the tainted reference-only restriction, added visible per-character limitations and corrected tainted run portraits. This supersedes the earlier guarded release described above.

Implemented manual Eve/Bloody Lust/Dark Arts/berserk states, Tainted Bethany gain scaling, independent Tainted Lazarus form inventories, and saved clot/locust/blood-charge reminder counts. Berserk Tears remains explicitly Unmodeled because the attack cadence was not sufficiently verified. No crafting recipe generation, health simulation, automatic timers, recommendations or services were added. Existing save format remains compatible through optional sanitized fields.

November 2 browser acceptance: Tainted Cain crafted Pentagram saved through refresh and could be removed; Lazarus living Pentagram/dead Sacred Heart remained separate through switches and refresh (5.19/13.07 Damage). Eve activation gave 5.86 Damage and 1.53 Speed; Samson six hits gave 9.50 and persisted; Dark Arts bonus 1 gave 5.19 Damage with dash Speed capped at 2; berserk gave 6.50 Damage/1.40 Speed with Tears Unmodeled. Bethany Pentagram gave 4.77, blood charges persisted at 12, and reset restored six charges and base stats. Narrow viewport showed 375px content and viewport width without horizontal overflow. Updated stale coverage wording and project documentation. These are browser/formula checks, not in-game validation. Reminder-only clot/locust counters were not individually exercised in the browser; tests cover clot neutrality and state sanitization, not full UI acceptance.

Final verification: all 36 automated tests passed and the production build passed. The local catalog still causes Vite's nonfatal bundle-size advisory. Dedicated screen-reader and keyboard-only acceptance, pending health values, broader mechanics, outside review and public deployment remain outstanding. Original Lab 4 remains untouched.

## November 2, 2026 — Third stat-item batch

Continued with a small sourced coverage expansion: Growth Hormones, Cat-o-nine-tails, Screw, Torn Photo and Synthoil. Coverage rises from 21 to 26 items. Reused the curated modifier registry without changing the engine. Research identified mixed-version imported values: Repentance Growth Hormones has +0.2 Speed, and Synthoil has +2.5 Range without the older falling-speed effect. Kept imported descriptions intact, added visible edition-specific notes and provenance. Spun is explicitly unmodeled.

Added four grouped regression tests for edition values, independent formula fixtures, removals/caps, manual abilities, Bethany scaling and Lazarus inventory restoration. Initial verification found a stale 21-item count assertion and an incorrectly transcribed Tears fixture; corrected the count and expressed that fixture directly using the documented fractional-delay equation. All 40 tests then passed.

Browser acceptance: added each of the five to Isaac, confirmed total-stat changes and coverage labels, refreshed with all five retained, removed Synthoil (Range 9 to 6.5, Damage 7.51 to 6.45), re-added it, and checked the supported filter reports 26 results. Combined totals matched the formula fixtures. Evidence: batch-3-browser.png. No new dependencies, services or changes to original Lab 4. Production build checked at wrap-up.
Final third-batch production build passed. The existing nonfatal bundle-size advisory remains.

## November 2, 2026 — Preview a pickup before adding it

User selected item comparison. Added Compare beside catalog Add buttons, opening an inline panel with Current / With item / Change columns and a separate Add to build action. The panel uses existing estimates and current manual character/form state. Preview is transient, does not touch saved run state, and recomputes when build state changes. Owned items are disabled. Close restores search focus; Escape closes the panel. Semantic tables include row/column headers and captions, and positive/negative changes have signs as well as color.

Unsupported candidates show Unknown/Not modeled rather than false zero deltas. Existing unsupported inventory yields a partial warning. Random stats retain ranges, special roles retain N/A, and berserk Tears remains Unmodeled. Shared Jacob/Esau inventory and other character limits remain visible. No synergy ranking or new game mechanics were introduced.

Browser acceptance: previewed Sacred Heart against a six-stat Isaac build without changing inventory (Damage 7.51 → 18.27, Tears 4.05 → 3.56, Shot Speed 1.59 → 1.34), added from the panel and verified actual totals/refresh persistence. Spoon Bender displayed Unknown and Not modeled; closing left it unowned and returned focus to search. Small Rock preview showed positive Damage/Tears and negative Speed. Narrow screen table remained readable and viewport/content widths both measured 375px. Tab navigation reached the panel Add action. Four grouped comparison tests bring the total to 44 passing; production build passed, retaining the existing nonfatal bundle-size advisory. Full assistive-technology acceptance remains outstanding. Evidence: item-comparison-preview.png, item-comparison-mobile.png. Original Lab 4 untouched.

## November 2, 2026 — Build insights

User requested build insights after item comparison. Added a responsive three-card section above the main workspace: Stat gains, Trade-offs and What's accounted for. Explanations derive from existing calculator output against the character/form starting baseline, including selected manual effects. No fixed strength thresholds or unsupported synergy claims are inferred. Random profiles retain ranges; unusual roles and character limitations remain explicit. An expandable limits section names unmodeled inventory and describes excluded health, special-attack DPS and transformations.

Browser acceptance: existing inventory produced gains; reset returned the empty-state explanation; Sacred Heart plus Small Rock produced Damage +9.44 with Tears −0.43, Speed −0.20 and Shot Speed −0.25 relative to Isaac's start. Spoon Bender increased the unmodeled count and appeared by name in the limitation details. Refresh retained the build and regenerated the same insights. Responsive layout verified separately at wrap-up. Three grouped regression tests added; all 47 tests and production build passed. Original Lab 4 remains untouched. Insights are a deterministic stat summary, not an AI service or a complete build evaluator.

## November 2, 2026 — Larger item batch

User requested as large a batch as comfortable. Added 25 verified permanent additive rules, moving coverage from 26 to 51. Full item/source/exclusion register: FOURTH_BATCH.md. Kept complex conditional, direct-fire-rate and eye-specific mechanics out of this batch, and deferred Sausage because its item Effects and summary tables disagree on Shot Speed. Preserved historical imported descriptions; visible curated notes clarify Repentance values and omitted health, pickups, status effects and transformations.

Five grouped regressions cover all 25 individual effects and every batch removal, caps/penalties, manual characters, Bethany scaling, Lazarus selected form, persistence, comparison and insights. Corrected a mistaken Samson expected fixture to use nonlinear regular Damage plus flat Bloody Lust. All 52 tests passed; production build passed with the existing nonfatal size advisory. Browser exercised all 25 additions, combined totals, refresh, Binky/Blue Cap removals, Blue Cap comparison, insight updates and the 51-result supported filter. Screenshot: batch-4-browser.png. No new engine branches, dependencies, services or edits to original Lab 4.


## Pending GitHub update - November 30, 2026

User resumed local item integration. Do not push or publish until the user requests the later mass update. Published baseline: 155 supported items, commit c4edcc4cbf446e4490dd8ea49b7ff8940e0926a2. Current local coverage: 166.

Batch 6 (11 items): Experimental Treatment #240; Epiphora #368; Void #477; Potato Peeler #487; Death's List #530; Brittle Bones #549; Luna #589; Candy Heart #671; Redemption #673; Soul Locket #686; Keeper's Sack #716.

Added manual counters for actual earned rewards, signed Experimental Treatment outcomes, current Epiphora multiplier, Luna beams this floor, Potato Peeler uses/room effect, Redemption rewards, and qualifying Keeper's Sack spending. Curated Repentance sources and exclusions are recorded per item in src/data/item-effects.json. Rewards are entered by the player; no random outcomes or health costs are generated. Permanent earned rewards remain after removing their source, while Candy Heart and Soul Locket rewards clear on removal for Repentance. Rerolls and room/floor expiration require manual counter updates. Luna controls are available to the other brother/form when either inventory contains Luna. Brittle Bones initializes its pickup reward for Lost and Keeper variants. Shared brother Speed now includes retained raw rewards before the shared cap.

Validation: 89 tests passed, including five new grouped regressions for all eleven previews across the roster, numerical reward fixtures, removal/save/reset, floor/room/spending controls and recipient defaults. Production Pages build passed. No browser acceptance performed for this batch. No GitHub updates made.

Judgment correction: Death's List Range reward uses +0.5 rather than Void's +2.5. Regression fixtures use fractional baseline tear delay (30/11), not rounded 3 attacks/sec. Online AI remains disabled/deferred. Sausage #669 remains deferred because source Shot Speed values conflict.


### Batch 6 browser checks - November 30, 2026

Local app on port 5186: entered two Void Damage rewards and one fire-rate reward, removed Void and refreshed; earned controls retained counts and totals were Damage 5.50 / Tears 3.23. Reset cleared earned rewards. Candy Heart three Damage rewards showed 3.80 on Isaac; after removal on The Lost its controls disappeared and Damage returned to 3.50. The Lost picking up Brittle Bones initialized one reward and Tears 3.13; removing it retained that earned reward. These are representative browser checks, not exhaustive acceptance of all eleven controls or paired inventories. Local Vite session 94957 was started for these checks. No GitHub update.


### Next batch research started (not implemented)

Checked Repentance-specific IsaacGuru pages on November 30, 2026:
- Dataminer #481: https://isaacguru.com/wiki/isaac_repentance/c481 ; signed rewards are flat Damage 1, direct fire rate 0.5, Speed/Shot Speed 0.2, Luck 1, Range 2.5. Negative fire-rate underflow wraps to the game maximum; do not reuse Experimental Treatment's unknown-rate guard blindly. Establish exact ordering/removal rules before implementation.
- Consolation Prize #644: https://isaacguru.com/wiki/isaac_repentance/c644 ; awarded choices flat Damage 1, direct fire rate 0.5, Speed 0.2, Range 2.5. Lowest-stat selection and tie rules still need verification; avoid inferring from displayed values alone.
- False PHD #654: https://isaacguru.com/wiki/isaac_repentance/c654 ; Damage reward 0.6 per qualifying stat-down normal pill, 1.2 per horse pill; retroactive count includes pills before acquisition. Need damage-stage/removal verification and explicit note that pill penalties are separate/untracked.
- Blood Oath #569: https://isaacguru.com/wiki/isaac_repentance/c569 ; floor Damage 0.15 * fullHeartsLost^2 and Speed 0.1 * fullHeartsLost, half heart = 0.5. Main wiki Speed table conflicts about full versus half hearts, so use explicit item formula and cross-check before adding. Health, floor duration, damage stage, removal and invulnerability remain to verify.

These four are candidates only, not part of the 166 supported count. Seven more items still need selection for the next batch of eleven. Main wiki direct pages returned HTTP 403; focused search snippets were accessible, and the edition-specific IsaacGuru pages were readable. No implementation or public publication was made for these candidates yet.


### Batch 7 in progress - first 4 of 11 implemented locally

Added Consolation Prize #644, False PHD #654, Blood Oath #569 and Inner Child #688. Local numeric coverage is now 170 (published baseline remains 155). This is NOT a completed batch: seven more additions are required. Candidate Dataminer #481 remains deferred pending exact underflow/order behavior; do not claim it is implemented.

Consolation Prize uses manual actual-award counters and permanent retention; no lowest-stat guessing. False PHD uses separate normal/horse stat-down pill counts, regular Damage rewards and loss on removal. Its note explicitly excludes pill penalties; historical counts must be re-entered after reacquisition. Blood Oath uses full-heart equivalents (0.5 for half a heart), quadratic regular Damage and linear Speed; bonuses survive removal but expire manually on a new floor/special clearing transition. Inner Child counts completed revivals, retains Speed after consumption and does not grant unused-life bonuses. Source URLs and omissions are recorded in the registry. Also corrected batch 6 Redemption to retain earned Damage after removal, supported by the Tainted Isaac item interactions page (https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Isaac).

Validation: 94 tests passed; build:pages passed with the existing size advisory. Five grouped new regressions in src/run-rewards-batch.test.js cover numeric fixtures, flat-versus-regular Damage, removal/restore/reset, previews across all 34 characters and retained shared brother Speed. No browser check of these four new controls yet. No GitHub updates.

Additional candidates researched but NOT implemented: Mega Mush #625 (weapon override needs integration, x4 Damage before earned flat bonuses, -1.9 regular Tears and +2 Range); D8 #406 (four independent 0.5-2 multipliers with correct cap/order/persistence); Binge Eater #664 (retroactive food bonuses and temporary Damage, source discrepancy on Speed sign needs resolution); Stye #731 (right-eye effect needs per-eye presentation; source percentages differ 28 vs 28.6). Sources: https://isaacguru.com/wiki/isaac_repentance/c625 , /c406 , /c664 , /c731 and wiki.gg Damage ordering table. Do not add as blanket bonuses or claim complete support without resolving these behaviors. These plus Dataminer and two further candidates could complete the remaining seven; choose based on verified behavior rather than count alone.


### User scope change - reroll dice

The user explicitly said dice items that reroll inventory or stats can remain for show. Do not implement D8 or other inventory/stat-reroll dice as numeric rules. They stay searchable descriptions. No D8 implementation had been added. This replaces the earlier candidate plan for D8; the batch remains at four of eleven, 170 supported items. Continue with other items.


## November 30, 2026 - Batch 7 completed; publication requested

Completed the remaining seven: Chemical Peel #154, Blood Clot #254, Kidney Stone #440, Mega Mush #625, Binge Eater #664, C Section #678 and Stye #731. Together with Consolation Prize #644, False PHD #654, Blood Oath #569 and Inner Child #688, batch 7 contains eleven additions. Coverage is 177, up from the last published 155: batches 6 and 7 add 22 items in total. The user now explicitly requests publishing this completed batch and preparing a new-chat handoff; this supersedes the earlier local-only instruction for the current update.

Eye effects have separate projectile estimates in totals and comparison, leaving HUD attributes unchanged. Complex special attacks show a specific limitation instead of guessed eye bonuses. Kidney Stone has a decaying multiplier and charging toggle. Mega Mush applies its early Damage multiplier and overrides supported beam cadence; complex/melee interactions remain marked unmodeled. C Section estimates launches using rounded charge frames and a 15/s cap, with known beam override and Polyphemus cancellation; complex combinations remain unmodeled. Binge Eater derives food bonuses from held inventory (including prior foods), allows extra-copy counts and a manual fading Damage bonus, and preserves only the temporary bonus on removal.

Source judgment: wiki.gg's -0.03 Speed per food agrees with the Repentance patch notes; rejected the positive sign in the IsaacGuru summary. Used Stye x1.28 from wiki.gg instead of the conflicting rounded 28.6% summary. Kidney Stone's Repentance stone projectile is 10x Damage, rather than the older 5x description; the stat model tracks barrage rate, not stone DPS. Reroll dice remain description-only at the user's request; D8 was researched but never implemented.

Validation: all 99 tests passed; production Pages build passed. Browser exercised all eleven additions: separate left/right shot totals, Kidney Stone x6/charging, Mega Mush overriding Brimstone, Binge Eater with pre-owned Lunch, C Section launch rate, and all four reward counters. Observed on The Lost: combined eye shots 6.50 left / 4.48 right Damage while HUD stayed 3.50; x6 barrage 16.36 Tears; Mega Mush + Brimstone 14.00 Damage, 1.06 Tears, 8.50 Range; C Section 0.97 launches/s; Blood Oath 2.5 hearts gave 5.10 Damage and 1.25 Speed; Inner Child revival gave 1.20 Speed. These are formula and UI checks, not independent in-game measurements. Detailed rules, sources and exclusions remain in src/data/item-effects.json. Online AI remains disabled/deferred.


## December 1, 2026 - Batch 8 implemented locally; browser acceptance pending

Read NEXT_CHAT_PROMPT.txt, NEXT_SESSION.md, SESSION_MEMORY.md, PUBLICATION_STATUS.json and recent log entries before changes. User resumed the item-integration work. Batches 6/7 remain finished and published; no GitHub updates were made.

Additions (11): The Necronomicon #35, Tammy's Head #38, Shoop da Whoop! #49, Monstro's Tooth #86, Spider Butt #171, Blood Rights #186, Lost Contact #213, Magic Fingers #295, Isaac's Tears #323, Glass Cannon #352, Eraser #638. Local numeric coverage is 188; public coverage remains 177. All ten active items have separate attack estimates, not HUD stat increases. Lost Contact applies -0.15 Shot Speed. Updated coverage wording to include numeric active attacks rather than imply every supported item changes stats.

Source verification: read the edition-specific IsaacGuru /wiki/isaac_repentance/c<ID> descriptions for all eleven (Repentance 1.7.9b, not Repentance+). Tammy's Head additionally cross-checked against indexed wiki.gg Effects. Each registry entry includes date, source and exclusions. Necronomicon and Blood Rights deal 40 base room damage; held Missing Page 2 adds 40 (single catalog copy only). Spider Butt deals 10; Monstro stomp 120; Eraser 15 to bosses only. Magic Fingers uses 2 x HUD Damage + 10; Glass Cannon 10 x HUD Damage + 10; Tammy's Head Damage + 25 per tear; Isaac's Tears Damage + 5 per tear; Shoop 2 x Damage per laser tick. No all-projectile-hit total or DPS is fabricated. Blood Rights Repentance+ fire-rate gain is explicitly excluded.

New src/active-attacks.js and ActiveAttacks.jsx expose per-hit/per-enemy estimates in totals and both comparison sides. Damage-scaled attacks conservatively show Unmodeled for special weapons, eye effects and selected known damage-changing tear effects; Eden carries a random range. Fixed attacks do not scale with character Damage. Health costs, coin deductions, active slots, recharge, enemy defenses, erasures, Glass Cannon breakage/Anemic and most tear synergies remain unmodeled. Replace broken Glass Cannon manually. No new timers or manual state fields were introduced. Dice and online AI remain deferred.

Validation: 104 tests passed (99 existing plus five grouped regressions). New checks cover independent damage fixtures, nonlinear Damage multipliers, fixed room damage/Missing Page 2, Lost Contact floor, all eleven previews across all 34 characters, special attack uncertainty, Eden ranges, immutability, removal/save/reset and separate brother/form inventories. npm.cmd run build:pages passed with the existing nonfatal bundle-size advisory.

Browser acceptance NOT completed: old local server was stopped. Vite started on port 5186 (tool session 81568), but in-app browser attempts failed with connection refused/timed out. Direct host Invoke-WebRequest failed with a socket access permission error. This is an environment limitation, not a passed UI check. Complete browser validation before marking this batch finished. Test active attack disclosure and current/with-item comparison, pickup agreement, refresh/removal/reset, Lost Contact Shot Speed, numeric filter, and special-weapon fallback. Do not redo these additions or begin batch 9 until batch 8 acceptance is resolved.

Additional UI verification: Vite SSR loaded ActiveAttacks.jsx and React server rendering passed assertions for numeric 45.00 damage, Unmodeled fallback, per-projectile units, HUD separation wording and empty-state omission. This does not replace live browser control checks.


## December 1, 2026 - User clarified stat-first scope; batch 9 implemented locally

User requested continued batches of 11 or more, easiest first. Niche utility, rerolls, next-run/re-pick mechanics and items without relevant stat changes may remain cosmetic/description-only. Prioritize stat and projectile calculations, not expanding active-item simulations just to increase coverage. Existing Eden's Blessing already models its immediate Tears bonus; its next-run reward stays unmodeled. Retain existing batch 8 work. No GitHub update requested or made.

Batch 9 additions (11 passives): Sausage #669, The Peeper #155, Tough Love #150, Euthanasia #496, Large Zit #502, Holy Light #374, Backstabber #506, Varicose Veins #452, Flat Stone #540, Trisagion #533, Proptosis #261. Local numeric coverage: 199; public remains 177. No utility-only item was counted as numeric support.

Sausage has six regular bonuses. Resolved the previously deferred Shot Speed discrepancy using the project's wiki source of truth: indexed Sausage Effects and Shot Speed table agree on +0.16; rejected the +0.2 imported/IsaacGuru summaries and documented the discrepancy. No claim of independent in-game measurement. Proptosis applies +0.5 regular HUD Damage and separately estimates normal-tear damage as HUD Damage x 3 x (1 - selectedFrames/48), from frame 0 through 48 at 60 fps. Age is a manual snapshot; Range/effective travel and special weapon synergies are not simulated. Peeper models Repentance left-eye x1.35 only; familiar attacks are omitted, and overlapping eye-effect combinations are explicitly unmodeled.

New projectile-attacks.js / ProjectileAttacks.jsx show conditional per-hit values in totals and both comparison sides without changing HUD Damage: Tough Love tooth x3.2; Euthanasia boss/mini-boss needle x3 (no instant-kill simulation); Large Zit extra shot x2; Holy Light beam x3; Backstabber qualifying rear hit x2; Varicose ring tear +25; Flat Stone splash x0.25; Trisagion contact tick x0.33. Each has edition-specific sources and explicit exclusions. Trigger probabilities, enemy facing, bleeding, splash/beam hit counts, transformations and DPS remain outside the model. Combinations among these projectile effects, eye effects and replacement weapons show Unmodeled rather than guessed stacking. Existing eye and active panels also avoid stale numerical guesses when these effects are present. Insights explain why unchanged HUD stats can still accompany a useful projectile effect.

Research only, not implemented: Sanguine Bond #692 (+0.5 reward observed in both sources, but exact Damage stage and persistence need confirmation); Lazarus' Rags #332 requires revival/form lifecycle verification. Lead Pencil was researched but not added: its older double-damage burst bonus was removed in Repentance. Do not implement a 2x Lead Pencil bonus. Libra, Rock Bottom and complex weapon/charge rules remain later work. Cosmetic/description-only decisions must not inflate numeric coverage.

Validation: 111 automated tests pass (104 prior plus seven new grouped checks). New checks cover independent numeric fixtures, Sausage edition choice and Tainted Bethany scaling, Proptosis age endpoints/clamping/removal/reacquisition, Eden ranges, Peeper eye variants, explicit unknown combinations, all eleven previews across all 34 characters, immutable rules/state, save/restore/reset and recipient-specific brother/Lazarus inventories. One historical assertion still expected Sausage to be unsupported; removed that obsolete assertion after resolving its source choice. No engine formula was altered to satisfy it.

UI rendering: Vite SSR + React rendered all eleven pickup comparison panels, known Peeper/Tough Love/Trisagion values, Proptosis bounded control at frame 32, zero-damage totals at frame 48, unknown state and empty state. Initial render script used a default import for the named CurrentStats export; corrected the verification script and it passed. This was a check-script issue, not an app export failure. Live browser controls remain unverified.

Server follow-up requested by user: launched offline port 4185; subsequent launch reported EADDRINUSE. Started Vite in a persistent PTY on port 5187, tool session 21070; Vite reported ready. Use http://127.0.0.1:5187/ for live source changes. In-app browser still timed out on both 4185 and 5187. A Codex browser-panel open attempt also returned a tool error. These failures do not demonstrate an application load failure; they prevent browser acceptance here. Batch 8 and batch 9 remain implemented with live browser acceptance pending. The user's renewed continuation request authorized continued local implementation despite the inherited browser blocker. Do not claim either batch has passed live UI acceptance.

Final batch 9 verification: npm.cmd run build:pages passed after the final insights change; git diff --check passed with CR-at-EOL handling for the repository's existing line endings. The existing bundle-size advisory remains nonfatal. No GitHub changes were made.


## December 1, 2026 - Batch 10 and publication preparation

Recovered the disconnected workspace and confirmed that batch 10 source changes survived; the interrupted handoff update had not run. User now explicitly requested finishing and committing to GitHub, superseding the local-only instruction for this publication. No additional items started.

Batch 10 additions (11 passives): The Parasite #104, Tech.5 #244, Aquarius #308, Toxic Shock #350, Spear Of Destiny #400, Explosivo #401, Sinus Infection #459, Jacob's Ladder #494, Technology Zero #524, Mucormycosis #553, Revelation #643. Local numeric coverage is 210, up 33 from published 177 through batches 8-10. No utility-only/reroll item was counted as numeric support.

Verified Repentance-specific IsaacGuru Descriptions and relevant wiki edition markers/interactions. Rules: Parasite children have half parent damage, only when parent Damage exceeds 1; Tech.5 laser x1; Aquarius creep x0.66; Toxic Shock room-entry poison x2; Spear contact x2; Explosivo explosion Damage +60, flat bonus +110 with Mr. Mega; Sinus booger x1; Jacob's spark x0.5; Technology Zero connection x0.3; Mucormycosis fixed burst 5 and separate poison x1; Revelation laser x1 per tick. These are separate attack estimates, not HUD increases or full simulations. Sources/exclusions are recorded per item. Parasite half remaining Range is documented rather than guessed from full HUD Range. Trigger odds, hit totals, contact time, chains and DPS remain unmodeled. Source deferrals: Coal only approximate per-tile values verified; Sanguine Bond and Lazarus Rags lifecycle/persistence unresolved; Libra and Rock Bottom remain later work.

Extended conditional attack display for multiple components, fixed values with Eden, inactive Parasite below/at 1 Damage, and uncertain ranges crossing the split threshold. Explosivo now uses existing blast-risk advice. Six new grouped regressions cover values, thresholds, all eleven previews across 34 characters, immutable state/rules, removals, saves/reset and paired ownership. Last full run: 117 tests passed. Pages build passed. Server-rendered UI checks passed for eleven comparisons, inactive Parasite, separate spore burst/poison, Explosivo + Mr. Mega and Lost advice. Live browser acceptance remains pending due prior localhost connection timeouts; it is not claimed as passed. Final publication checks/results will be recorded at the end of this entry.

Created ITEM_IMPLEMENTATION_GOAL.md locally as a resumable checklist at user request; native Goal/background controls were unavailable. Say pause to stop new work and save a checkpoint. This file does not run unattended. Handoff/goal files remain local unless separately requested; app source, tests and public documentation are the publication scope.


## December 2, 2026 - Item integration paused by user

User explicitly paused item integration to discuss other features. Start no new items until they explicitly resume it. Current local batch 11 survives the disconnect: 221 supported items; last completed run had 123 passing tests and a successful Pages build on December 1. It is uncommitted and unpublished. Live browser acceptance was interrupted by transport disconnection and remains pending. README coverage and broader acceptance still need reconciliation when item work resumes. No GitHub update is authorized for this batch.

Batch 11 (11): The Common Cold #103, Scorpio #305, Serpent's Kiss #393, Ghost Pepper #495, Bird's Eye #616, Ocular Rift #606, Montezuma's Revenge #680, Athame #408, Finger! #467, 120 Volt #559, Twisted Pair #698. Rules and source links are in src/data/item-effects.json; six grouped regressions are in src/elemental-attacks.test.js. Ghost Pepper uses a 3x-6x interval, Bird's Eye separate 4x/3x/2x states, Montezuma separates HUD-scaled beam from fixed 6-damage corn. Twisted Pair applies .375, or .5 for Lilith variants; verified BFFS doubles Finger and Twisted Pair. No HUD bonuses, trigger/hit totals or DPS were fabricated. Unknown weapon/eye/proc combinations remain explicit.

Resume only on explicit request: inspect git status and surviving changes; do not redo batches 8-11. Finish batch 11 browser acceptance and checkpoint/README reconciliation before new items. Public checkpoint remains 210 items at 1b8ce782384e059de119cdfd73cfec0c40054398. Native Goal management tools were unavailable while recording this pause; do not claim the native scheduler was paused. The user pause takes priority over automatic continuations.



## December 2, 2026 - Saved-run file selection implemented locally

Item integration remains PAUSED. User selected multiple saved runs with a game-inspired file selection start screen. This feature is implemented locally and is uncommitted/unpublished; no new item integration occurred.

Files: src/App.jsx now contains app state/navigation; src/main.jsx is the boot entry. src/FileSelection.jsx and src/file-selection.css provide paper file cards, an always-present blank New file, saved character/item summaries, rename/delete controls, working-copy continuation and a save toolbar. src/saved-runs.js implements explicit saved snapshots, draft autosave, migration from isaac-advisor-v1 to isaac-advisor-files-v1, sanitization and storage failure reporting. The original legacy autosave is retained. Opening/starting another build warns before replacing an unsaved working copy. Saves include character, both inventories/forms, active recipient and manual ability/item state. Named snapshots update only on Save build; Save as new file preserves the original. Browser-local storage only, no cloud sync.

Validation: last full test run passed 131 tests (123 previous + eight saved-run groups). Pages build passed. Tests cover legacy recovery, snapshot independence, roster/manual settings, paired inventories, rename/delete behavior, damaged entries, storage failure and avoiding legacy resurrection. Live browser acceptance NOT completed: in-app localhost 5190 timed out; desktop browser control then stopped because it could not establish the current URL confidently. No bypass attempted. No live visual, keyboard, rename/delete or refresh flow is claimed passed. Last Vite preview reported ready at http://127.0.0.1:5190/ (session 43537); check availability before use.

Next feature work: verify blank start -> character -> inventory -> named save -> file screen -> refresh/open; confirm saved snapshot remains unchanged during draft edits, overwrite/Save as new, rename/cancel/delete, working-copy replacement warning, old-save recovery, paired/manual controls and narrow layout. Review focus behavior and final diff. README still describes older coverage/acceptance and requires reconciliation when appropriate. Item work stays paused; do not restart from the automatic item Goal. Goal controls are unavailable, so do not claim a native scheduler state change. Do not publish without a new user request.



## December 2 - Working preview and representative save acceptance

User supplied http://127.0.0.1:4185/; it successfully loads current source including file selection and 221 numeric items. Representative live checks passed: blank New File -> Isaac -> add Torn Photo -> Save build named Preview test build -> File select -> reload -> saved card persists -> open restores Torn Photo and Tears 3.45 / Shot Speed 1.16 -> remove item from draft without overwriting the saved card -> opening saved file warns about unsaved changes -> Continue without saving restores the saved inventory. End state is file select with New File always present and the sample saved file, working copy matching it. Screenshot: saved-files-preview.jpg. The sample remains in this browser's local storage; other browsers/origins have separate files.

This resolves the earlier localhost blocker for representative desktop save flows. Live rename/delete, Save as new, paired/manual inventory controls, narrow layout and full keyboard/screen-reader acceptance are still outstanding; automated save tests cover data behavior. 131 tests and Pages build last passed in the implementation turn. No source changes, tests rerun, item integration or GitHub publication in this verification turn. Item integration stays paused.

## December 2 - Character progress / unlock tracker

User requested boss/floor checklists for character unlocks, with general item unlocks excluded. They confirmed both playable characters and conditional starting upgrades for now, with an easy switch to starting upgrades only. Implemented locally in src/character-progress.js, src/CharacterProgress.jsx, src/character-progress.css and src/character-progress.test.js; App.jsx adds page navigation and a character-selection progress summary. Item integration remains PAUSED; no numeric rules or item registry entries were changed in this feature turn.

Twelve official completion routes for each of 34 characters, with floor/route labels and independent Normal/Hard or Greed/Greedier checkboxes. Hard includes Normal; removing Hard leaves Normal; removing Normal clears both. No inferred route clears. Character and tainted counterpart progress is separate. Playable requirements include explicit manual confirmation for health/coin/no-damage/no-death/quest conditions; qualifying boss clears derive simple unlock status. Home closet is separate from Beast victory. Repeated Heart wins and lifetime Greed donations are manually entered global counters; challenges #31/#32/#34 unlock relevant starting upgrades. Ten starting upgrades cover Isaac, Magdalene, Cain, Eve, Samson, Lazarus, Lost and Keeper, including Keeper's Repentance health upgrade. Only records earned status; never edits the game, locks the planner roster, equips rewards or changes saved build stats.

Storage: isaac-advisor-character-progress-v1, global within the browser origin, independent from saved builds/draft. Validates characters, mark levels, booleans and bounded counters; reports storage failures. General item-pool unlock tracking remains excluded. Sources/check date/edition are registered in character-progress.js. Verified edition-marked indexed wiki text, including Repentance Full Health pill instead of older Speed Up, 1,000th coin for Keeper, and innate Lost mantle; documentary checks, not in-game measurements.

Validation: all 139 tests passed; Pages build passed (existing nonfatal bundle-size advisory). Eight new groups cover difficulty implications/removal, 34-character isolation, cross-character upgrades, donation thresholds, challenge rewards, no-death/repeated-kill uncertainty, Home closet, sanitization and separate storage. Vite SSR rendered all 34 characters with showPlayableCharacters=false; completion/starting-upgrade sections remain and playable/closet sections disappear. TRACK_PLAYABLE_CHARACTERS in CharacterProgress.jsx controls the shipped default, making that requested future scope change straightforward.

Live at http://127.0.0.1:4185/: page navigation passed; Blue Baby Isaac Hard checked both difficulties, earned Isaac's D6 status, and survived refresh. Original Isaac marks remained separate. 879 donations earned Lost mantle (and lower donation rewards). Closet confirmation unlocked Tainted Lost without giving marks; Aprils Fool earned Magdalene's Full Health pill. Returning to existing Preview test build retained Torn Photo, 3.45 Tears and 1.16 Shot Speed, saved status unchanged. All synthetic progress toggles/counters were returned to their original empty values after checks. Screenshot character-progress-preview.jpg. Browser 4/tab 1 after reconnect; do not assume old browser 2 binding remains valid. Narrow viewport/full keyboard/screen-reader acceptance remains outstanding; do not equate desktop checks with those. No publication or commit authorized/performed.

## December 2 - Earned starting upgrades now apply to loadouts

User clarified the desired behavior: checking the requirement should actually give the character their starting upgrade in the app (Isaac's D6 was the reported case). They explicitly want the existing character-unlock tracker retained; choosing any character must stay unrestricted. Do not remove the playable/closet tracking panels or gate the roster.

Added src/starting-loadout.js, used by App.jsx for both character selection and all current/reopened build views. Account progress supplies earned starting actives (D6, Razor Blade, Wooden Nickel), trinkets (Paper Clip, Child's Heart, Store Key), Magdalene's Full Health pill, Lost's innate mantle and Keeper's third Coin Heart/starting coin. Lazarus gets Anemic and the starting Range baseline changes from 4.5 to 6.0 exactly once; the existing engine excludes starting item modifiers from additional pickups. No new registry items or general item unlocks were integrated. The item integration goal stays paused.

CharacterInfo, selection notes, tracker text and the run dashboard now distinguish applied upgrades, their requirements, starting trinkets and innate effects. Dynamic starting loadouts use the current global tracker settings for all builds; collected inventory and manual state remain in their existing snapshots. Unchecking a requirement reverses the derived starting upgrade. Original source profiles remain immutable; tainted counterparts do not inherit original-character equipment. Saved files/drafts are not rewritten by the loadout overlay. All 34 characters remain selectable regardless of recorded unlock status.

Validation: 145 tests passed (six new loadout regression groups) and final Pages build passed; existing bundle advisory remains nonfatal. Regressions cover D6 ownership/deduplication/no HUD bonus, all ten rewards, Keeper health, Lazarus exactly-once Range through comparison/reset, progress/save restoration, all-roster isolation and unrelated requirements. Live at 4185: user's already-earned D6 remained checked; Isaac selection shows The D6 and the existing build has #105 as fixed starting equipment. No need to reset the build. Temporary Backasswards toggle gave Lazarus starting Anemic and Range 6; clearing it restored 4.5. That test flag was restored to its original false value, and the user's D6 unlock and working inventory were preserved. Screenshot starting-d6-preview.jpg. Narrow/full accessibility acceptance remains pending. No commit or publication performed.

## December 2 - Publication validation

User requested publishing the current changes. Scope: saved-run file selection, character progress tracker with earned starting loadouts, prior local batch 11 (221 supported items), their tests and public documentation. Final pre-publication run: 145 tests passed, Pages build passed and diff whitespace check passed. Representative local browser checks are documented above. Remaining limitations include full narrow-screen/accessibility acceptance and broader batch 11 attack acceptance. General item integration stays paused; online AI stays deferred. Handoff files, screenshots, extracted sources and unrelated prototypes are excluded. Native git fetch failed DNS; the connected GitHub integration will publish the same reviewed tree with an expected-head lease. Deployment result is recorded in the local publication checkpoint.

## December 4 - Item search filters (local, unpublished)

Added Item type: Both / Active / Passive alongside Numeric effects only. All six combinations compose with text search, reset pagination, and Clear filters restores the defaults. Catalog type metadata follows the imported source explicit Passive Items heading before The Sad Onion (source paragraph 1209): 171 active, 548 passive. No calculation rules or supported item count changed. 153 tests pass; Pages build passes with existing bundle-size advisory. Local browser verified counts: Both 719/221 calculated, Active 171/27, Passive 548/194, plus zero-result search and Clear filters restoring 719. Existing D6 and build preserved. Preview at http://127.0.0.1:4185/. No commit or publication requested. Item integration stays paused.

## December 4 - Saved build export and import (local, unpublished)

Each saved file now has Export; File selection accepts exported JSON through Import build. Versioned single-build format includes name, character, collected inventories, active profile and sanitized manual ability state. Imports always append a new ID without replacing saves, active file or working copy; tracker progress remains local to recipient. Rejects invalid JSON/version/character/inventory/unknown items and files over 1 MB. 157 tests and Pages build pass, existing bundle advisory only. Browser imported Transfer check (2 items), preserved user working copy (5 items), persisted across reload; Export downloaded Transfer-check.json and actual JSON contents were verified. Sample saved file remains available in local UI. No commit/publication. Previous type filters still included; item integration stays paused.
