import effects from './data/item-effects.json' with {type:'json'};

export const itemStateKey = (id, profile = 0) => `item-${profile === 1 ? 1 : 0}-${id}`;
const controlDefault = (control, characterId) => control.defaultByCharacter?.[characterId] ?? control.default;
const controlKey = (id, control, profile, characterId) =>
  control.stateId === 'rage' && characterId === '6' ? 'floorHits'
    : itemStateKey(control.stateId ?? id, profile) + (control.field ? `-${control.field}` : '');
const effectControls = effect => [effect.conditional.control, ...(effect.conditional.extraControls ?? [])];

export function retainsItemState(id) {
  return effects[id]?.conditional?.retainAfterRemoval === true;
}

export function hasRetainedItemState(id, effect, state = {}, profile, characterId) {
  return effect.conditional?.retainAfterRemoval && effectControls(effect).some(control => {
    if (control.retainAfterRemoval === false) return false;
    const value = state[controlKey(id, control, profile, characterId)];
    return value !== undefined && value !== controlDefault(control, characterId);
  });
}

export function itemControls(character, inventory, profile = 0, state = {}, sharedItemIds = []) {
  const owned = new Set(inventory.map(item => item.id));
  const seen = new Set(character.id === '6' ? ['floorHits'] : []);
  return Object.entries(effects).flatMap(([id, effect]) => {
    if (!effect.conditional || (id === '122' && character.id === '5')) return [];
    const equipped = owned.has(id) || character.startingItems.includes(effect.name);
    if (!equipped && !(id === '589' && sharedItemIds.includes(id)) && !hasRetainedItemState(id, effect, state, profile, character.id)) return [];
    return effectControls(effect).flatMap(control => {
      if (!equipped && control.retainAfterRemoval === false) return [];
      if (control.hiddenForCharacters?.includes(character.id)) return [];
      const key = controlKey(id, control, profile, character.id);
      if (seen.has(key)) return [];
      seen.add(key);
      return [{...control, key, label:control.label + (equipped ? '' : ' (earned)'),
        default:controlDefault(control, character.id), help:effect.note}];
    });
  });
}

export function sanitizeItemState(input, characterId) {
  const state = {};
  for (const [id, effect] of Object.entries(effects)) {
    if (!effect.conditional) continue;
    for (const control of effectControls(effect)) {
      for (const profile of [0, 1]) {
        const key = controlKey(id, control, profile, characterId);
        if (!(key in input) || key === 'floorHits') continue;
        if (control.type === 'toggle') {
          state[key] = input[key] === true;
          continue;
        }
        const number = Number.isFinite(input[key]) ? input[key] : controlDefault(control, characterId);
        const bounded = Math.max(control.min, Math.min(control.max, number));
        state[key] = control.step === 1 ? Math.trunc(bounded) : bounded;
      }
    }
  }
  return state;
}

export function initializePickupState(characterId, rawState = {}, ids, profile = 0) {
  const state = {...rawState};
  for (const id of ids) {
    const effect = effects[id];
    if (!effect?.conditional) continue;
    for (const control of effectControls(effect)) {
      const pickupDefault = control.pickupDefaultByCharacter?.[characterId] ?? control.pickupDefault;
      if (pickupDefault === undefined) continue;
      const key = controlKey(id, control, profile, characterId);
      if (!(key in state)) state[key] = pickupDefault;
    }
  }
  return state;
}

const models = {
  proptosis: frames => ({projectileDamageMultiplier:3*Math.max(0,1-frames/48)}),
  kidneyStone: (multiplier, characterId, values) => ({fireRateMultiplier:multiplier,blocksShooting:values.charging}),
  bingeEater: (temporary, characterId, values, camouflaged, condition, ownedIds) => {
    const counts = Object.fromEntries(['22','23','24','25','26','346','456','707'].map(id =>
      [id,ownedIds.has('664') ? Number(ownedIds.has(id))+values[id] : 0]));
    return {modifiers:{Damage:temporary,Tears:0.5*(counts['22']+counts['23']+counts['707']),
      Range:2.5*(counts['22']+counts['25']+counts['26']),
      'Shot Speed':0.2*(counts['23']+counts['24']+counts['25']+counts['346']),
      Luck:counts['346']+counts['456']+counts['707'],
      Speed:-0.03*Object.values(counts).reduce((a,b)=>a+b,0)},
      damageStages:[{order:7,multiply:1,add:counts['24']+counts['26']+counts['456']}]};
  },
  falsePhd: (normal, characterId, values) => ({modifiers:{Damage:0.6*normal+1.2*values.horse}}),
  bloodOath: hearts => ({modifiers:{Damage:0.15*hearts**2,Speed:0.1*hearts}}),
  statRewards: (amount, characterId, values, camouflaged, condition) => {
    const modifiers = {};
    for (const [stat, reward] of Object.entries(condition.rewards)) {
      modifiers[stat] = reward * (stat === 'Damage' ? amount : values[stat]);
    }
    const damage = modifiers.Damage;
    const tears = modifiers.Tears;
    delete modifiers.Damage;
    if (!condition.rewardTearsAsStat) delete modifiers.Tears;
    return {modifiers,fireRateAdd:condition.rewardTearsAsStat ? 0 : tears,
      damageStages:[{order:7,multiply:1,add:damage}]};
  },
  potatoPeeler: (uses, characterId, values, camouflaged, condition, ownedIds) => ({
    modifiers:{Range:values.anemic && !ownedIds.has('214') ? 1.5 : 0},
    damageStages:[{order:7,multiply:1,add:0.2*uses}],
  }),
  luna: beams => ({fireRateAdd:beams > 0 ? 1 + 0.5*(beams-1) : 0}),
  epiphora: multiplier => ({fireRateMultiplier:multiplier}),
  keepersSack: coins => {
    const steps = Math.floor(coins/3);
    return {modifiers:{Damage:0.5*Math.floor((steps+2)/3),
      Range:0.25*Math.floor((steps+1)/3),Speed:0.03*Math.floor(steps/3)}};
  },
  taurus: (bonus, characterId, values) => ({modifiers:{Speed:-0.3+bonus},blocksShooting:values.rage}),
  camo: (hidden, characterId, values) => characterId === 'tainted-14' ? {} : ({
    modifiers:{Speed:hidden ? 0.5 : 0},
    unscaledDamage:hidden ? 0 : values.damage,
    fireRateAdd:hidden ? 0 : values.fireRate,
  }),
  berserk: (active, characterId, values) => characterId === 'tainted-6' ? {} : ({
    modifiers:{Speed:active ? 0.4*(1+values.kills) : 0},
    damageStages:active ? [{order:5,multiply:1,add:3}] : [],
    blocksShooting:active > 0,
  }),
  darkArts: (active, characterId, values, camouflaged) => characterId === 'tainted-3' ? {} : ({
    modifiers:{Speed:active ? (camouflaged ? 0.5 : 1) : 0},unscaledDamage:values.damage,
  }),
  jupiter: (bonus, characterId) => ({modifiers:{Speed:characterId === 'tainted-14' ? 0.2 : -0.3 + bonus}}),
  deadEye: multiplier => ({damageStages:[{order:20,multiply:multiplier,add:0}]}),
  itHurts: hits => ({fireRateAdd:hits > 0 ? 1.2 + 0.4*(hits-1) : 0}),
  bloodyLust: hits => ({damageStages:[{order:15,multiply:1,add:0.5*hits+0.1*hits*(hits-1)}]}),
  bloodyGust: hits => ({
    modifiers:{Speed:0.07*hits+0.02*hits*(hits-1)},
    fireRateAdd:0.25*hits+0.05*hits*(hits-1),
  }),
  adrenaline: containers => ({damageStages:[{order:15,multiply:1,add:0.1*(2*containers)**1.6}]}),
  purity: aura => [
    {}, {unscaledDamage:4}, {fireRateAdd:2}, {modifiers:{Speed:0.5}}, {modifiers:{Range:3}},
  ][aura],
};

export function conditionalEffect(id, effect, state, profile, ownedIds, characterId) {
  if (!effect) return null;
  const condition = effect.conditional;
  if (!condition) return {...effect};
  const control = condition.control;
  const values = Object.fromEntries(effectControls(effect).map(entry => [entry.field ?? 'main',
    state[controlKey(id, entry, profile, characterId)] ?? controlDefault(entry, characterId)
  ]));
  let amount = values.main;
  if (control.type === 'toggle') amount = amount ? 1 : 0;
  if (condition.coinScaling) amount = Math.min(amount, ownedIds.has('416') ? 999 : 99);
  const modifiers = {...effect.modifiers};
  for (const [stat, value] of Object.entries(condition.modifiers)) {
    modifiers[stat] = (modifiers[stat] ?? 0) + value * amount;
  }
  if (condition.speedOnce) modifiers.Speed = amount > 0 ? condition.modifiers.Speed : 0;
  const resolved = {...effect, modifiers,
    fireRateAdd:(condition.fireRateAdd ?? 0)*amount,
    fireRateMultiplier:amount > 0 ? condition.fireRateMultiplier : 1,
    fireRateGroup:amount > 0 ? condition.fireRateGroup : undefined,
    blocksShooting:condition.blocksShooting && amount > 0,
    normalTears:condition.normalTears && amount > 0,
    damageStages:amount > 0 ? condition.damageStages : [],
  };
  if (condition.afterDamageScale) {
    resolved.unscaledDamage = modifiers.Damage;
    delete modifiers.Damage;
  }
  const camouflaged = ownedIds.has('497') && state[itemStateKey('497', profile)] === true;
  return condition.model ? {...resolved,...models[condition.model](amount, characterId, values, camouflaged, condition, ownedIds)} : resolved;
}
