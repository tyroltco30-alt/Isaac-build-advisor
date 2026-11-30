// Maintained transcription of wiki.gg Repentance research, checked 2026-10-18.
// Run with node scripts/update-character-data.mjs; no network access is used.
import fs from 'node:fs';
const file = new URL('../src/data/characters.json', import.meta.url);
const characters = JSON.parse(fs.readFileSync(file, 'utf8'));
const wiki = 'https://bindingofisaacrebirth.wiki.gg/wiki/';
const stats = (damage=3.5, tears=0, range=6.5, speed=1, shotSpeed=1, luck=0, fireMultiplier=1) => ({
  Damage: damage, Tears: fireRate(tears, fireMultiplier), Range: range, Speed: speed, 'Shot Speed': shotSpeed, Luck: luck,
});
function fireRate(t, p=1) {
  const delay = t >= 0 ? 16 - 6 * Math.sqrt(t*1.3+1) : t > -.77 ? 16 - 6*Math.sqrt(t*1.3+1) - 6*t : 16 - 6*t;
  return Number((30/(delay+1)*p).toFixed(6));
}
const rows = [
  ['Isaac', stats(), '3 filled Red Heart containers', '1 Bomb', 'No innate attack replacement.', {conditional:['The D6 — after defeating Isaac as ???.']}],
  ['Magdalene', stats(3.5,0,6.5,.85), '4 filled Red Heart containers', 'None by default', 'Yum Heart provides healing when used.', {conditional:['Full Health pill — after completing Aprils Fool (Repentance).']}],
  ['Cain', stats(4.2,0,4.5,1.3,1,1), '2 filled Red Heart containers', '1 Key', 'Only fires from his right eye. Lucky Foot improves pill outcomes.', {multiplier:1.2,conditional:['Paper Clip trinket — after donating 68 coins to the Greed Donation Machine.'],note:'Luck is 0 internally, +1 from the starting Lucky Foot; the starting 1 already includes it.'}],
  ['Judas', stats(4.725), '1 filled Red Heart container', '3 Coins', 'The Book of Belial grants temporary damage when used; it is not active in this starting snapshot.', {multiplier:1.35}],
  ['%3F%3F%3F_(Character)', stats(3.675,0,6.5,1.1), '3 Soul Hearts', 'None', 'Cannot gain Red Heart containers. Has an innate Lil Larva effect when destroying poop.', {multiplier:1.05}],
  ['Eve', stats(2.625,0,6.5,1.23), '2 filled Red Heart containers', 'None', 'Whore of Babylon activates at one remaining Red Heart; her damage multiplier then changes from 0.75 to 1.00. Use the manual Whore of Babylon control when the effect is active; health transitions are not automated.', {multiplier:.75,conditional:['Razor Blade — after donating 439 coins to the Greed Donation Machine.']}],
  ['Samson', stats(3.5,-.1,5,1.1,1.31), '3 filled Red Heart containers', 'None by default', 'Bloody Lust raises damage after taking hits and resets on a new floor; starting snapshot has no hits.', {tears:-.1,conditional:["Child’s Heart trinket — after completing Ultra Hard."]}],
  ['Azazel', stats(5.25,.5,4.5,1.25,1,0,.267), '3 Black Hearts', '0 - The Fool', 'Flight and innate short-range Brimstone. Damage is the stat per hit, not beam DPS; Range is the attribute, not actual beam reach. Tears describes charge frequency.', {multiplier:1.5,tears:.5,fireMultiplier:.267}],
  ['Lazarus', stats(3.5,0,4.5,1,1,-1), '3 filled Red Heart containers', '1 unidentified pill', 'Can revive as Lazarus Risen once per floor in Repentance. Revivals and death bonuses are not simulated.', {conditional:['Anemic — after completing Backasswards; adds +1.5 Range, so unlocked starting Range is 6.0 instead of 4.5.']}],
  ['Eden', Object.fromEntries(Object.keys(stats()).map(k=>[k,null])), 'Random Red Heart containers and Soul Hearts; seed-dependent', '0–2 Bombs, 0–1 Key, 0–5 Coins; possible trinket, pill or card', 'Random active and passive item. Exact starting stats and health depend on the seed and starting items; this app does not generate an Eden seed.', {}],
  ['The_Lost', stats(), 'No visible health; cannot gain health', '1 Coin', 'Flight and spectral tears. The internal hidden half Soul Heart is not usable displayed health.', {conditional:['Innate Holy Mantle effect — after donating 879 coins to the Greed Donation Machine; not an inventory item in Repentance.']}],
  ['Lilith', stats(), '1 filled Red Heart container and 2 Black Hearts', 'None', 'Permanently blindfolded; Incubus fires for her and uses 100% of her damage in Repentance. The stat table describes the copied attack, not direct player tears.', {}],
  ['Keeper', stats(4.2,-1.9,6.5,.9,1,-2), '2 Coin Hearts; 3 after defeating Hush as Keeper', '1 Bomb; 1 Coin after defeating Hush as Keeper', 'Innate triple shot; coins heal him. Health and equipment unlocks are listed as conditions rather than assumed.', {multiplier:1.2,tears:-1.9,conditional:['Wooden Nickel — after defeating Isaac as Keeper.','Store Key trinket — after defeating Satan as Keeper.']}],
  ['Apollyon', stats(), '2 filled Red Heart containers', 'None', 'Starts with Void; absorption and its random rewards are not simulated.', {}],
  ['The_Forgotten', stats(5.25,0,6.5,1,1,0,.5), 'The Forgotten: 2 filled Bone Hearts; The Soul: 1 Soul Heart', 'None for either form', 'Bone club for The Forgotten; The Soul has flight and spectral tears. Club hit damage and reach differ from the displayed attributes; Shot Speed does not affect the club.', {multiplier:1.5,fireMultiplier:.5}],
  ['Bethany', stats(), '3 filled Red Heart containers', '4 soul charges', 'Soul and Black Hearts become soul charges instead of health; charges can power her active item.', {}],
  ['Jacob_%26_Esau', stats(2.75,.277,5,1,1.15,1), 'Jacob: 3 filled Red Heart containers; Esau: 1 filled Red Heart container and 1 Soul Heart', 'None for either brother', 'Separate stats, items and health; movement and consumables are shared. This prototype retains one conceptual item tracker and does not assign pickups to a brother.', {flat:-.75,tears:.277}],
];
characters.forEach((c,i) => {
  const [page, values, health, pickups, abilities, m] = rows[i];
  c.startingStats = values;
  c.startingHealth = health;
  c.startingPickups = pickups;
  c.specialAbilities = abilities;
  c.conditionalEquipment = m.conditional || [];
  c.statNotes = [m.note, 'Damage includes the character multiplier and any fixed starting damage adjustment. Tears is a calculated fire rate in attacks/second, rounded for display; the wiki’s Tears modifier is stored separately. Range is in Repentance tiles.'].filter(Boolean);
  c.statMechanics = {baseDamage:3.5,damageMultiplier:m.multiplier??1,flatDamage:m.flat??0,tearsModifier:m.tears??0,fireRateMultiplier:m.fireMultiplier??1};
  c.equipmentNote = 'Fixed starting items are tracked below. Conditional unlocks, consumables and innate abilities are listed separately; unlock conditions are not assumed. Starting stats already include fixed starting equipment.';
  c.wikiSources = [{title:c.name,url:wiki+page}, {title:'Fire rate — formula and character modifiers',url:wiki+'Tears?cfval=2'}, {title:'Damage — character modifiers',url:wiki+'Damage'}];
  if(i===2) c.wikiSources.push({title:'Luck — Cain and Lucky Foot',url:wiki+'Luck'});
  c.verification = {edition:'Repentance (not Repentance+ changes)',checked:'2026-10-18',method:'Wiki character infobox and edition-marked notes; effective damage and fire rate derived using wiki formulas. Default snapshot excludes conditional unlocks.'};
});
characters[9].statMechanics = {baseDamage:null,damageMultiplier:1,flatDamage:null,tearsModifier:null,fireRateMultiplier:1};
characters[9].statRanges = {Damage:[2.5,4.5],Tears:[fireRate(-.515),fireRate(.75)],Range:[5,8],Speed:[.85,1.15],'Shot Speed':[.75,1.25],Luck:[-1,1]};
characters[9].statNotes = ['Random base ranges before random starting items. These ranges are not an actual generated build. Tears modifier ranges from -0.515 to +0.75; fire-rate range is calculated from the wiki formula.'];
characters[14].statProfiles = [
  {name:'The Forgotten',stats:characters[14].startingStats,health:'2 filled Bone Hearts',mechanics:characters[14].statMechanics},
  {name:'The Soul',stats:stats(3.5,0,6.5,1.3),health:'1 Soul Heart',mechanics:{baseDamage:3.5,damageMultiplier:1,flatDamage:0,tearsModifier:0,fireRateMultiplier:1}},
];
characters[16].statProfiles = [
  {name:'Jacob',stats:characters[16].startingStats,health:'3 filled Red Heart containers',mechanics:characters[16].statMechanics},
  {name:'Esau',stats:stats(3.75,-.1,8,1,.85,-1),health:'1 filled Red Heart container and 1 Soul Heart',mechanics:{baseDamage:3.5,damageMultiplier:1,flatDamage:.25,tearsModifier:-.1,fireRateMultiplier:1}},
];
fs.writeFileSync(file, JSON.stringify(characters,null,2)+'\n');
console.log('Updated 17 characters from locally recorded wiki research.');

