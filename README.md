# Isaac Build Advisor

Showcase companion, updated December 2, 2026, built incrementally from Isaac Build Sandbox. A local React/Vite companion for intermediate **Binding of Isaac: Repentance** players. Select any original or tainted character, track items, and view estimated totals with explicit limits for unusual mechanics.

## Current functionality

- Paper file selection with an always-available blank file, explicit named saves, rename/delete, draft recovery and saved snapshot protection.
- Character unlock tracker: 12 boss/floor routes for each of 34 characters, Normal/Hard and Greed/Greedier marks, character/tainted requirements, and 10 conditional starting upgrades. Greed donations and three challenge completions are shared across builds. Earned starting upgrades automatically apply to the app's starting items, trinkets, pickups, effects and starting stats. Every character stays selectable regardless of tracker status; character-unlock requirements remain available in the tracker. Current/reopened builds use account progress without rewriting their collected inventory.

- Original 719 searchable item IDs and 17 original and 17 tainted character selections; all can start tracked runs.
- **221 items with numerical stat or attack support**. Per-item rules, sources and exclusions are recorded in src/data/item-effects.json.
- Reusable additive modifiers and ordered damage multiplier/flat-addition stages in `src/data/item-effects.json`.
- Recalculation from baseline on add/remove/reset; saved builds; supported-item filter.
- Clean run dashboard with compact inventory cards, expandable effects and character notes, a prominent total-stat panel, and a searchable archive that loads results in groups of 30.
- Compare any unowned item before adding it: current totals, projected totals and stat changes, with explicit unsupported-effect warnings. Preview uses the active character/form and manual state without changing the saved build.
- Build insights summarize modeled stat gains and trade-offs against the selected character/form baseline, with coverage and uncertainty notes.
- Coverage notes describing secondary effects that are not simulated.
- Redesigned character selection: parchment roster, original line portraits, clear starting profiles and expandable reference details. “Go to tainted list” flips the roster in place; the reverse button selects the matching original character. All characters support inventory tracking. Tainted Cain tracks crafted items manually; Tainted Lazarus has independent form inventories.

The public GitHub Pages build runs in the browser, with saved builds stored on the visitor’s device. The local pickup advisor flags selected character and build risks. Online AI advice is prepared for a separate Cloudflare service and hidden until enabled.

## Open the application

With Node.js installed, double-click **Isaac Build Advisor.cmd**. It serves the current production build at **http://127.0.0.1:4185/** and opens it in a browser. The hidden server remains running until stopped or Windows restarts. The separate port avoids the Lab 4 launcher's 4180 server.

For development, install dependencies with `npm.cmd ci` if needed, then run:

```text
npm.cmd run dev -- --port 5185 --strictPort
```

Development preview: **http://127.0.0.1:5185/**.

Validation and production rebuild:

```text
npm.cmd test
npm.cmd run build
```

Rebuild after source changes before using the offline launcher. Browser saves belong to each origin; the development and offline ports have separate runs. Named builds and the current working copy use `isaac-advisor-files-v1`; the old `isaac-advisor-v1` run is recovered as a draft when no new-format saves exist. Character progress uses `isaac-advisor-character-progress-v1`, independently of builds. All are browser-local; clearing site data removes them, and different browsers/devices do not sync.

## Sources, tests and project evidence

- [Mechanics and source register](MECHANICS.md): verified values, wiki sources, exclusions, numerical examples and remaining engine limitations.
- [Development log](DEVELOPMENT_LOG.md): AI-assisted changes, corrections, validation and remaining presentation requirements.
- [Character data](CHARACTER_DATA.md): inherited baseline research; inherited baselines, supplemented by the manual ability support described in the mechanics register.
- [Tainted roster](TAINTED_CHARACTERS.md): starting-profile sources, pending health verification, scope and validation.
- [Historical Lab 4 README](README_LAB4.md): inherited documentation, commands and results apply to the original prototype unless superseded here.

The original sandbox and Lab 4 submission remain outside this folder and were not edited. Original extracted documents and imported item descriptions are retained. `milestone-1-browser.png` and `batch-2-browser.png` record showcase browser checks; other copied preview images show the historical prototype.

## Verification limits

All 145 automated tests pass; the production Pages build passes. Representative live checks on the offline preview cover named save/refresh/reopen, saved-snapshot isolation, unsaved-change protection, character tracker navigation/persistence, difficulty propagation, cross-character D6, donation/challenge upgrades and independent tainted closet confirmation. The starting-loadout fix was checked live for Isaac D6 and reversible Lazarus starting Anemic/Range. Earlier public checks covered Proptosis, Mucormycosis and reset. Local batch 11 item browser acceptance is still pending. The new tracker has not had a narrow-screen, full keyboard-only or screen-reader acceptance pass. Numerical expectations are documented formula checks, not independent in-game measurements.

Manual state supports Eve, Samson, Tainted Judas and Tainted Samson. Tainted Bethany scales supported gains; saved reminder counters cover clots, locusts and blood charges. Health changes, most transformations and triggers, attack-specific DPS remain outside the model. Jacob and Esau have separate inventories with a selectable pickup recipient. Stat support does not mean full item simulation. Repentance+ additions are excluded.


November 2 browser checks covered crafted-item save/remove, Lazarus form inventories across refresh, Eve and Samson bonuses, Dark Arts, berserk, Bethany scaling/counter persistence and reset. A narrow-screen check confirmed no horizontal overflow. See NEXT_SESSION.md for the current checkpoint.

Third item batch: browser verified all five pickups, combined Isaac totals (7.51 Damage, 4.05 Tears/s, 9 Range, 1.20 Speed, 1.59 Shot Speed), refresh, Synthoil removal/re-add and 26 supported-filter results. Evidence: batch-3-browser.png. Edition conflicts in Growth Hormones and Synthoil are resolved in curated effect notes while imported source descriptions remain intact.

### Online pickup advice

The online version uses a Cloudflare Worker to serve the built app and call
Workers AI. The free Workers plan includes a daily Workers AI allowance.
Keep the deployment on the Free plan if you want requests to stop when the
allowance is used up.

Run from this folder after signing in to a Cloudflare account:

```powershell
npm.cmd run build
npx.cmd wrangler login
npx.cmd wrangler deploy
```

Open the URL printed by Wrangler. In a run, expand **Pickup advisor** in
the item catalog and select **Ask AI about these pickups**. Search narrows
the request to the first twelve matching unowned items. With no search,
the advisor uses a short default list. The online check sends the selected
character, active recipient or form, and tracked item IDs. Offline builds
still show the local pickup warnings.


## GitHub Pages publishing

The workflow in .github/workflows/deploy-pages.yml tests and publishes the
app whenever changes are pushed to the main branch. Select GitHub Actions
as the publishing source in the repository’s Settings → Pages.

The public build uses relative asset paths so it works from the repository’s
GitHub Pages address. To build the same version locally, run:

```text
npm run build:pages
```

Future updates use the same public address. After making changes, run
npm test, commit the changes, and push to main. The Actions tab shows the
publishing result.

The online AI button is hidden by default. Once an online service is
configured, VITE_ENABLE_ONLINE_ADVICE=true enables that interface at build
time. The current Cloudflare setup serves the app and API from one origin.

Saved builds can be exported individually from File selection as JSON and imported on another browser or device. Imports create a new saved file and preserve the working copy. Character unlock progress is separate; earned starting upgrades follow the receiving browser's tracker.
