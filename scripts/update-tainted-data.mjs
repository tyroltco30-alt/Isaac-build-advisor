// Maintained transcription of wiki.gg Repentance starting profiles, 2026-10-30.
// Portrait IDs and originalId are application roster keys, NOT game character IDs.
import fs from 'node:fs';
import {fireRate} from '../src/engine.js';
const source = page => `https://bindingofisaacrebirth.wiki.gg/wiki/${page}`;
const records = [
  [0,'Isaac',1,0,1,6.5,'Starting health not yet independently verified','1 Bomb',[],
    'Carries up to eight passive items by default. Item pedestals cycle between two choices. Inventory-slot rules and permanent pickup effects are not simulated.'],
  [1,'Magdalene',.75,0,1,6.5,'2 filled and 2 empty Red Heart containers','None',['Yum Heart'],
    'Yum Heart occupies the pocket slot. Health above her protected portion leaks over time; contact attacks and healing change how she survives. Health drain and hug damage are not simulated.'],
  [2,'Cain',1.2,0,1.3,4.5,'2 Red Heart containers','1 Key',['Bag of Crafting'],
    'Bag of Crafting occupies the pocket slot. Most pedestal items break into pickups; items are crafted from collected ingredients. Recipe generation and crafting are not simulated.'],
  [3,'Judas',1,0,1.23,4.5,'2 Black Hearts','3 Coins',['Dark Arts'],
    'Dark Arts occupies the pocket slot and grants temporary invulnerability and attack bonuses. Cannot gain Red Heart containers. Dark Arts damage and temporary bonuses are not simulated.'],
  [4,'???',1,-.35,.9,6.5,'3 Soul Hearts','3 poop charges',['Hold'],
    'Hold occupies the pocket slot. Poop charges replace ordinary bombs and can produce special effects. Poop resources, creep bonuses and health changes are not simulated.'],
  [5,'Eve',1.2,-.5,1,6.5,'2 Red Hearts','None',['Sumptorium'],
    'Sumptorium occupies the pocket slot. Firing converts health into blood-clot familiars; recalling them restores health. Clots and the low-health weapon state are not simulated.'],
  [6,'Samson',1,-.1,1,5,'3 Red Hearts','None',[],
    'Dealing or taking damage charges an innate berserk state with a jawbone attack. This is an innate ability, not a starting Berserk! collectible. Rage, temporary bonuses and melee attacks are not simulated.'],
  [7,'Azazel',1.5,0,1,6.5,'3 Black Hearts','0 - The Fool',[],
    'Starts without flight. Fires a thin long-range Brimstone beam and a short-range sneeze that curses enemies. Damage is a stat, not beam DPS; curse effects and charge changes are not simulated.'],
  [8,'Lazarus',1,0,1,4.5,'Living form: 3 Red Hearts; dead form: 2 Soul Hearts','None',['Flip'],
    'Flip occupies the pocket slot. Living and dead forms have separate inventories and alternate after room clears. Both starting profiles are shown; inventory assignment and form changes are not simulated.'],
  [9,'Eden',1,0,1,6.5,'Random Red Heart containers and Soul Hearts','0–2 Bombs, 0–1 Key, 0–5 Coins; possible trinket, pill or card',[],
    'Starts with random stats and equipment. Non-self damage rerolls stats, items and held resources. No seed or actual starting loadout is generated. Repentance+ reroll changes are excluded.'],
  [10,'Lost',1.3,0,1,6.5,'No usable health','1 Coin; Holy Card',[],
    'Flight and spectral tears. Starts with a Holy Card, not Holy Mantle or Eternal D6. Item availability differs from normal characters. Item exclusions and Holy Card protection are not simulated.'],
  [11,'Lilith',1,0,.85,6.5,'1 Red Heart container and 2 Black Hearts','None',[],
    'Cannot fire directly. Her innate Gello-like familiar attacks through a launching strike and tears; it is not a starting Gello collectible. Launch damage, aiming and familiar attacks are not simulated.'],
  [12,'Keeper',1,-2.2,1,6.5,'2 Coin Hearts','1 Bomb',[],
    'Innate quadruple shot. Coins heal; most pedestal items cost coins, and enemies drop temporary coins. Health, prices, coin drops and multiple projectiles are not simulated.'],
  [13,'Apollyon',1,-.5,1,6.5,'2 Red Heart containers','None',['Abyss'],
    'Abyss occupies the pocket slot. Starts with one red locust and turns pedestal items into more locusts. Locust attacks and absorption are not simulated. Repentance+ item-quality damage scaling is excluded.'],
  [14,'Forgotten',1.5,0,null,6.5,'Shared Soul Heart pool; starting quantity not yet independently verified','None',[],
    'Tainted Soul carries and throws the immobile, invulnerable skeleton. The Soul takes damage and cannot fire; the skeleton attacks. Separate roles are shown, without simulating throwing or melee damage.'],
  [15,'Bethany',1,0,1,6.5,'3 Soul Hearts','6 blood charges',['Lemegeton'],
    'Lemegeton occupies the pocket slot. Red Hearts become blood charges. Most stat gains above base are reduced, and item wisps grant temporary effects. Stat suppression, charges and wisps are not simulated.'],
  [16,'Jacob',1,.277,1,6.5,'3 Red Heart containers','None',['Anima Sola'],
    'Anima Sola occupies the pocket slot. Dark Esau pursues Jacob; touching him causes a vulnerable Lost-like form until the next floor. Dark Esau and form changes are not simulated.']
];
function profile(name,multiplier,tears,speed,range,options={}) {
  const mechanics = {baseDamage:3.5,damageMultiplier:multiplier,flatDamage:0,tearsModifier:tears,fireRateMultiplier:options.fireRateMultiplier ?? 1};
  return {name,stats:{Damage:3.5*multiplier,Tears:fireRate(tears,mechanics.fireRateMultiplier),Range:range,Speed:speed,'Shot Speed':1,Luck:options.luck ?? 0},mechanics,...options};
}
const data = records.map(([original,name,multiplier,tears,speed,range,health,pickups,equipment,ability]) => {
  const fullName = `Tainted ${name}`;
  const options = {fireRateMultiplier:original===5 ? .66 : original===7 ? 1/3 : original===14 ? .5 : 1,luck:original===12?-2:0};
  const base = profile(fullName,multiplier,tears,speed,range,options);
  const page = name==='???' ? 'Tainted_%3F%3F%3F' : `Tainted_${name}`;
  const entry = {
    id:`tainted-${original}`, originalId:String(original), portraitId:String(original), roster:'tainted',previewOnly:false,
    name:fullName,displayName:name==='Lost'?'The Lost':name==='Forgotten'?'The Forgotten':name,
    startingStats:base.stats,statMechanics:base.mechanics,
    startingHealth:health,startingPickups:pickups,startingItems:equipment,
    specialAbilities:ability,conditionalEquipment:[],
    equipmentNote:'Starting equipment is included once. Pocket abilities, health and special attacks have limited support; use the manual controls and coverage notes for this character.',
    statNotes:['Starting snapshot only, before temporary effects. Damage is the attribute, not DPS. Tears is a calculated firing rate; unusual attacks can behave differently.',
      ...(original===2?['Uses the Repentance v1.7.9b starting-stat revision: 4.2 Damage and 4.5 Range. Tainted Cain does not start with Lucky Foot, so Luck is 0.']:[])],
    notes:[{paragraph:1,text:ability}],
    wikiSources:[{title:fullName,url:source(page)},{title:'Character overview',url:source('Characters')},
      {title:'Fire-rate formula',url:source('Tears')},{title:'Damage modifiers',url:source('Damage')}],
    verification:{edition:'Repentance (not Repentance+)',checked:'2026-10-30',method:'Indexed wiki.gg infobox and edition-marked text. Numerical starting attributes transcribed; fire rate derived locally. Exact health not independently verified is explicitly labeled.'}
  };
  const trackingNotes=[
    'Track your held items manually. The eight-passive limit, Birthright expansion and permanent pickup effects are not enforced or simulated.',
    'Health leakage, contact attacks and healing are not simulated. Totals describe supported item stats only.',
    'Add items after crafting them in game. Crafting ingredients, seeded recipes and pedestal conversion are not calculated.',
    'Dark Arts dash Speed and the entered temporary damage modifier are supported. Timers, decay, invulnerability and attack damage are not automated.',
    'Poop charges, creep bonuses and special poop effects are not calculated.',
    'Clot count is a manual reminder. Clot attacks, health costs and the low-health knife state are not calculated.',
    'Berserk Speed and flat Damage can be toggled manually. Melee cadence remains unmodeled while active; rage charge and timers are not automated.',
    'Damage is the attribute, not beam DPS. Sneeze curses, beam-specific damage and charge changes are not calculated.',
    'Each form has its own tracked inventory. Select the active form manually. Flip charges, shared quest effects and Birthright interactions are not simulated.',
    'Ranges estimate random base stats, not your actual rolled loadout. After rerolls, update the inventory manually. No seed or reroll simulation is provided.',
    'Protection and item-exclusion rules are not simulated. Adding an item does not mean it can naturally spawn for Tainted Lost.',
    'Totals show attributes used by supported items, not Gello launch damage, familiar targeting or DPS.',
    'Coin health, prices, temporary coin drops and quadruple-shot DPS are not calculated.',
    'Locust count is a manual reminder. Absorption and locust damage are not calculated.',
    'Speed upgrades apply to the Soul; attack stats apply to the skeleton. Throwing, contact damage and health are not simulated.',
    'The 75% scaling of supported stat gains above base is applied (Luck is unaffected). Blood charges are manual; Lemegeton wisps and familiar damage are not calculated.',
    'Dark Esau and the Lost-like state are not simulated. Totals use the living starting form plus supported item effects.'
  ];
  entry.trackingNote=trackingNotes[original];
  entry.notes.push({paragraph:2,text:`Current support: ${entry.trackingNote}`});
  if([3,6,8,15].includes(original)) entry.specialAbilities=entry.specialAbilities.replace('Dark Arts damage and temporary bonuses are not simulated.','Temporary bonuses can be entered manually; Dark Arts attack damage is not simulated.').replace('Rage, temporary bonuses and melee attacks are not simulated.','Berserk Speed and flat Damage can be toggled manually; rage charge, melee cadence and attack damage are not simulated.').replace('Both starting profiles are shown; inventory assignment and form changes are not simulated.','Select the active form to manage its own inventory; form changes are manual.').replace('Stat suppression, charges and wisps are not simulated.','Supported stat gains use her reduced scaling. Charges are tracked manually; wisps are not simulated.');
  if(original===2) entry.wikiSources.push({title:'Repentance v1.7.9b Cain revision',url:source('V1.7.9b')});
  if(original===8) {
    entry.statProfiles=[{...base,health:'3 Red Hearts'}, {...profile('Dead Tainted Lazarus',1.5,-.1,.9,6.5,{luck:-2}),health:'2 Soul Hearts'}];
  }
  if(original===9) {
    entry.startingStats=Object.fromEntries(Object.keys(base.stats).map(stat=>[stat,null]));
    entry.statRanges={Damage:[2.5,4.5],Tears:[fireRate(-.515),fireRate(.75)],Range:[5,8],Speed:[.85,1.15],'Shot Speed':[.75,1.25],Luck:[-1,1]};
    entry.statMechanics={...base.mechanics,baseDamage:null,tearsModifier:null};
  }
  if(original===14) {
    entry.statProfiles=[{...base,notApplicableStats:['Speed'],health:'Invulnerable body; movement comes from Tainted Soul'},
      {name:'Tainted Soul',stats:{Damage:null,Tears:null,Range:null,Speed:1,'Shot Speed':null,Luck:0},
       mechanics:{baseDamage:null,damageMultiplier:1,flatDamage:0,tearsModifier:null,fireRateMultiplier:1},
       notApplicableStats:['Damage','Tears','Range','Shot Speed'],health:entry.startingHealth}];
  }
  return entry;
});
fs.writeFileSync(new URL('../src/data/tainted-characters.json',import.meta.url),JSON.stringify(data,null,2)+'\n');
