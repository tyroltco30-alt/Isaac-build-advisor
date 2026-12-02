import {STARTING_UPGRADES,startingUpgradeUnlocked} from './character-progress.js';

// Build a view from the original character record. Account progress supplies
// starting equipment; collected inventory and saved snapshots stay independent.
export function startingLoadout(character,progress){
  const earned=STARTING_UPGRADES.filter(upgrade=>upgrade.characterId===character.id && startingUpgradeUnlocked(progress,upgrade));
  if(!earned.length)return character;
  const ids=new Set(earned.map(upgrade=>upgrade.id));
  const startingItems=[...character.startingItems];
  const addItem=name=>{if(!startingItems.includes(name))startingItems.push(name);};
  const startingTrinkets=[];
  const startingEffects=[];
  let startingPickups=character.startingPickups;
  let startingHealth=character.startingHealth;
  let specialAbilities=character.specialAbilities;
  let startingStats=character.startingStats;
  if(ids.has('isaacD6'))addItem('The D6');
  if(ids.has('eveRazor'))addItem('Razor Blade');
  if(ids.has('keeperNickel'))addItem('Wooden Nickel');
  if(ids.has('cainClip'))startingTrinkets.push('Paper Clip');
  if(ids.has('samsonHeart'))startingTrinkets.push("Child's Heart");
  if(ids.has('keeperKey'))startingTrinkets.push('Store Key');
  if(ids.has('maggyPill'))startingPickups='1 Full Health pill';
  if(character.id==='12'){
    startingHealth=ids.has('keeperHush')?'3 Coin Hearts':'2 Coin Hearts';
    startingPickups=ids.has('keeperHush')?'1 Bomb; 1 Coin':'1 Bomb';
    specialAbilities='Innate triple shot; coins heal him. Starting upgrades earned in your tracker are included.';
  }
  if(ids.has('lostMantle'))startingEffects.push('Innate Holy Mantle shield (one protected hit per room; not an inventory item).');
  if(ids.has('lazAnemic')){
    // The engine excludes starting items from additive pickup effects because
    // their modifiers are already in the baseline. Include Anemic's Range once.
    if(!startingItems.includes('Anemic'))startingStats={...startingStats,Range:startingStats.Range+1.5};
    addItem('Anemic');
    startingEffects.push('Lazarus Risen has the permanent Anemic effect after revival.');
  }
  return {...character,startingItems,startingTrinkets,startingEffects,startingPickups,startingHealth,specialAbilities,startingStats,
    appliedStartingUpgrades:earned.map(({id,name})=>({id,name})),
    equipmentNote:'Starting upgrades earned in your tracker are included in this profile. Starting equipment is counted once; collected items and manual run state remain separate.'};
}
