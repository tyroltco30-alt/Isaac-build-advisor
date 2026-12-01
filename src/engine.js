import {conditionalEffect,hasRetainedItemState} from './item-state.js';
import {weaponProfile} from './weapon-effects.js';
import {shotEffects} from './shot-effects.js';
import {activeAttacks} from './active-attacks.js';
import {projectileAttacks} from './projectile-attacks.js';
import itemEffects from './data/item-effects.json' with { type: 'json' };
import {sanitizeAbilityState,syncSharedFormItems} from './character-abilities.js';
export const STATS = ['Damage', 'Tears', 'Range', 'Speed', 'Shot Speed', 'Luck'];
export function itemEffect(item) {
  return itemEffects[item.id] || (Object.keys(item.modifiers || {}).length ? {modifiers:item.modifiers} : null);
}
function tearsBaseRate(tears) {
  // Repentance retains fractional tear delay; regular Tears ups cap at 5 attacks/s
  // before character fire-rate multipliers (e.g. Azazel and The Forgotten).
  const t = Math.min(tears, 1.816239316239316);
  const delay = t >= 0 ? 16 - 6 * Math.sqrt(t * 1.3 + 1)
    : t > -.77 ? 16 - 6 * Math.sqrt(t * 1.3 + 1) - 6 * t : 16 - 6 * t;
  return 30 / (delay + 1);
}

export function fireRate(tears, multiplier = 1, directBonus = 0, baseMultiplier = 1) {
  return Math.min(120, (tearsBaseRate(tears) * baseMultiplier + directBonus) * multiplier);
}

function speedFloor(effects, ownedIds) {
  return Math.max(.1, ...effects.map(effect => (effect.speedFloor ?? .1) -
    Object.entries(effect.speedFloorPenalties ?? {}).reduce((penalty, [id, amount]) =>
      penalty + (ownedIds.has(id) ? amount : 0), 0)));
}
export function calculateBuild(character, addedItems, context = {}) {
  if (character.id === '16' && context.brotherInventories) {
    const inventories = context.brotherInventories;
    const builds = character.statProfiles.map((profile, index) =>
      calculateBuild({...character, statProfiles:[profile]}, inventories[index], {...context, brotherInventories:undefined, activeProfile:index})
    );
    const speedBonus = builds.reduce((total, build) => total + build.speedModifier, 0);
    const sharedEffects = inventories.flat().map(itemEffect).filter(Boolean);
    const sharedFloor = speedFloor(sharedEffects, new Set(inventories.flat().map(item => item.id)));
    const sharedSpeed = Math.max(sharedFloor, Math.min(2, 1 + speedBonus / 2));
    return {
      profiles: builds.map(({profiles:[profile]}) => ({
        ...profile, stats:{...profile.stats, Speed:sharedSpeed}
      })),
      unsupported: builds.flatMap(build => build.unsupported),
      modeled: builds.flatMap(build => build.modeled),
      trackingNote: 'Speed is shared. Supported Speed modifiers from both inventories apply at half strength.'
    };
  }
  const ability=sanitizeAbilityState(character.id,context.abilityState);
  // Recompute from the baseline on every change; never mutate a character or
  // increment previously calculated totals. Fixed starting items are included
  // in those baselines already.
  const unique = [...new Map(addedItems.filter(i => !character.startingItems.includes(i.name)).map(i => [i.id, i])).values()];
  // Stable ID order also makes floating-point sums identical across pickup orders.
  const ownedIds = new Set(unique.map(item => item.id));
  const effects = [...unique].sort((a,b) => a.id.localeCompare(b.id, 'en', {numeric:true})).filter(item => item.id !== '330' || !unique.some(owned => owned.id === '561')).map(item => conditionalEffect(item.id, itemEffect(item), ability, context.activeProfile, ownedIds, character.id)).filter(Boolean);
  const retainedNames = [];
  for (const [id, effect] of Object.entries(itemEffects)) {
    if (!effect.conditional || ownedIds.has(id)) continue;
    const starting = character.startingItems.includes(effect.name);
    const retained = hasRetainedItemState(id, effect, ability, context.activeProfile, character.id);
    if ((starting || retained) && !((id === '122' && character.id === '5') || (id === '157' && character.id === '6'))) {
      effects.push(conditionalEffect(id, effect, ability, context.activeProfile, ownedIds, character.id));
      if (retained && !starting) retainedNames.push(effect.name);
    }
  }
  const normalTears = effects.some(effect=>effect.normalTears);
  if (ownedIds.has('169') && (['245', '2', '153'].some(id => ownedIds.has(id)) || (ownedIds.has('678') && !normalTears))) {
    const polyphemus = effects.find(effect => effect.polyphemus);
    polyphemus.damageStages = [{order:3,multiply:1,add:5}];
  }
  const ups = Object.fromEntries(STATS.map(s => [s, effects.reduce((n,e) => n + (e.modifiers[s] || 0), 0)]));
  const minimumSpeed = speedFloor(effects, ownedIds);
  const baseFireRateMultiplier = effects.reduce((total, effect) => total * (effect.baseFireRateMultiplier ?? 1), 1);
  const damageUpsMultiplier = effects.reduce((total, effect) => total * (effect.damageUpsMultiplier ?? 1), 1);
  const shotSpeedMultiplier = effects.reduce((total, effect) => total * (effect.shotSpeedMultiplier ?? 1), 1);
  const rangeAfter = effects.reduce((total, effect) => total + (effect.rangeAfter ?? 0), 0);
  const rangeFloor = Math.max(1, ...effects.map(effect => effect.rangeFloor ?? 1));
  const multishotRate = unique.some(item => item.id === '245') ? 1
    : Math.min(1, ...effects.map(effect => effect.polyphemus && ownedIds.has('678') && !normalTears ? 1 : effect.multishotRate ?? 1));
  const fireRateGroups = new Set();
  const rateMultipliers = [multishotRate];
  for (const effect of effects) {
    if (effect.fireRateGroup && fireRateGroups.has(effect.fireRateGroup)) continue;
    if (effect.fireRateGroup) fireRateGroups.add(effect.fireRateGroup);
    rateMultipliers.push(effect.fireRateMultiplier ?? 1);
  }
  const negativeRateMultiplier = rateMultipliers.reduce((total, value) => total * Math.min(1, value), 1);
  const positiveRateMultiplier = rateMultipliers.reduce((total, value) => total * Math.max(1, value), 1);
  const itemFireRateMultiplier = negativeRateMultiplier * positiveRateMultiplier;
  const directFireRate = effects.reduce((total, effect) => total + (effect.fireRateAdd ?? 0), 0);
  const rangeGroups = new Set();
  const rangeMultiplier = effects.reduce((total, effect) => {
    if (effect.rangeGroup && rangeGroups.has(effect.rangeGroup)) return total;
    if (effect.rangeGroup) rangeGroups.add(effect.rangeGroup);
    return total * (effect.rangeMultiplier ?? 1);
  }, 1);
  const removeKeeperTearsPenalty = ['12', 'tainted-12'].includes(character.id) && unique.some(item => item.id === '245');
  if(character.id==='5' && ability.babylonActive) { ups.Damage+=1.5; ups.Speed+=.3; }
  if(character.id==='tainted-3') {
    if(ability.darkArtsActive) ups.Speed+=effects.some(effect=>effect.name==='Camo Undies' && effect.modifiers.Speed>0) ? 0.5 : 1;
  }
  const unscaledDamage = effects.reduce((total, effect) => total + (effect.unscaledDamage ?? 0), 0)
    + (character.id==='tainted-3' ? ability.darkArtsBonus : 0);
  const regularDamageBonus = ups.Damage * damageUpsMultiplier + unscaledDamage;
  const berserk=character.id==='tainted-6' && ability.berserkActive;
  if(berserk) ups.Speed+=.4;
  const stageGroups = new Set();
  const damageStages = effects.flatMap(e => e.damageStages || []).filter(stage => {
    if (!stage.group) return true;
    if (stageGroups.has(stage.group)) return false;
    stageGroups.add(stage.group);
    return true;
  }).sort((a,b) => a.order - b.order);
  if(berserk) damageStages.push({order:5,multiply:1,add:3});
  if(character.id==='6' && ability.floorHits>0) {
    const hits=ability.floorHits;
    damageStages.push({order:15,multiply:1,add:.5*hits+.1*hits*(hits-1)});
  }
  if (effects.some(effect => effect.name === 'The Book of Belial' && effect.modifiers.Damage > 0) && unique.some(item => item.id === '7') && !stageGroups.has('head-mushroom')) {
    damageStages.push({order:20,multiply:1.5,add:0});
  }
  damageStages.sort((a,b)=>a.order-b.order);
  const originals = character.statProfiles || [{name:character.name,stats:character.startingStats,mechanics:character.statMechanics}];
  const selectedProfiles=character.id==='tainted-8' ? [originals[context.activeProfile===1?1:0]] : originals;
  const profiles = selectedProfiles.map(profile => {
    const {mechanics:m,stats:base} = profile;
    const weapon = weaponProfile(ownedIds, character.id, profile.name, effects.some(effect=>effect.normalTears));
    const characterRateMultiplier = weapon.normalTears && ['7','tainted-7'].includes(character.id) ? 1 : m.fireRateMultiplier;
    const unmodeledStats = [...new Set([
      ...weapon.unmodeledStats,
      ...(berserk || effects.some(effect => effect.blocksShooting) ? ['Tears'] : []),
    ])];
    const profileDamageStages = [...damageStages,...weapon.damageStages].sort((a,b)=>a.order-b.order);
    const damage = baseDamage => {
      const characterMultiplier=character.id==='5' && ability.babylonActive ? 1 : m.damageMultiplier;
      let total = baseDamage * characterMultiplier * Math.sqrt(Math.max(0, 1 + regularDamageBonus * 1.2)) + (m.flatDamage || 0);
      for (const stage of profileDamageStages) total = total * stage.multiply + stage.add;
      return total;
    };
    const transform = (stat, value) => {
      if(unmodeledStats.includes(stat)) return null;
      let result=stat==='Damage' ? damage(value) : stat==='Tears' ? fireRate(value+ups.Tears,characterRateMultiplier * itemFireRateMultiplier * weapon.factor,directFireRate,baseFireRateMultiplier) : value+ups[stat];
      if (stat === 'Tears' && weapon.fetusCharge && result > 0) {
        result = Math.min(15,30/(Math.max(1,Math.ceil((30/result-1)*3-1e-10))+1));
      }
      if (stat === 'Tears' && weapon.delay) {
        const beforeDelay = (tearsBaseRate(value+ups.Tears)*baseFireRateMultiplier+directFireRate)
          * m.fireRateMultiplier * negativeRateMultiplier;
        const delay = (30/beforeDelay-1)*weapon.delay.multiply+weapon.delay.add;
        result = Math.min(120,30/(delay+1)*positiveRateMultiplier);
      }
      if (stat === 'Range') result = Math.max(rangeFloor, result * rangeMultiplier + rangeAfter);
      if (stat === 'Shot Speed') result *= shotSpeedMultiplier;
      if (stat === 'Tears' && result <= 0) {
        if (!unmodeledStats.includes(stat)) unmodeledStats.push(stat);
        return null;
      }
      // Tainted Bethany reduces gains above the starting attribute, not Luck.
      // Apply after supported item stages, before effective Speed/Range limits.
      if(character.id==='tainted-15' && stat!=='Luck' && result>base[stat]) result=base[stat]+.75*(result-base[stat]);
      if (stat === 'Speed') return Math.max(minimumSpeed, Math.min(2, result));
      if (stat === 'Shot Speed') return Math.max(.6, result);
      if (stat === 'Range') return Math.max(1, result);
      return result;
    };
    const stats = Object.fromEntries(STATS.map(s => [s, !Number.isFinite(base[s]) ? null : transform(s, s === 'Damage' ? m.baseDamage : s === 'Tears' ? (removeKeeperTearsPenalty ? 0 : m.tearsModifier) : base[s])]));
    const ranges = character.statRanges ? Object.fromEntries(STATS.map(s => {
      // Eden's fire-rate endpoints must first be represented as internal Tears.
      const endpoints = s === 'Tears' ? [-.515,.75] : character.statRanges[s];
      return [s, endpoints.map(v => transform(s,v))];
    })) : null;
    return {name:profile.name,stats,ranges,notApplicableStats:profile.notApplicableStats,unmodeledStats,
      ...shotEffects(effects,ownedIds,character.id,profile.name,stats,ranges),
      activeAttacks:activeAttacks(effects,ownedIds,character.id,profile.name,stats,ranges),
      projectileAttacks:projectileAttacks(effects,ownedIds,character.id,profile.name,stats,ranges)};
  });
  const retainedNote = retainedNames.length ? `Earned stat rewards remain active for ${retainedNames.join(', ')}. Update their counters after an in-game reroll.` : '';
  const trackingNote = [character.trackingNote,retainedNote].filter(Boolean).join(' ');
  return {profiles, unsupported:unique.filter(i => !itemEffect(i)), modeled:unique.filter(i => itemEffect(i)),
    paired:character.id === '16',trackingNote,speedModifier:ups.Speed};
}
export function restore(raw, characters, items) {
  try {
    const saved = JSON.parse(raw);
    if (saved?.version !== 1 || !characters.some(c => c.id === saved.characterId)) return null;
    const cleanIds=ids=>[...new Set(Array.isArray(ids)?ids.filter(id=>items.some(i=>i.id===id)):[])];
    const run={version:1,characterId:saved.characterId,itemIds:cleanIds(saved.itemIds)};
    if(saved.characterId==='tainted-8' || saved.characterId==='16') {
      run.activeProfile=saved.activeProfile===1?1:0;
      run.formItemIds={'0':cleanIds(saved.formItemIds?.['0'] ?? run.itemIds),'1':cleanIds(saved.formItemIds?.['1'])};
      run.formItemIds=syncSharedFormItems(run.characterId,run.formItemIds,Object.values(run.formItemIds).flat());
      run.itemIds=run.formItemIds[run.activeProfile];
    }
    if(saved.abilityState && typeof saved.abilityState==='object') run.abilityState=sanitizeAbilityState(saved.characterId,saved.abilityState);
    return run;
  } catch { return null; }
}
