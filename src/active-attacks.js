// Per-use/per-hit estimates are deliberately separate from HUD stats and DPS.
export function activeAttacks(effects, ownedIds, characterId, profileName, stats, ranges) {
  const special = ['52','118','149','229','531','678','114','68','395','329','168','69','261','132','533','579','619']
    .some(id => ownedIds.has(id)) || effects.some(effect => effect.shotEffect || effect.projectileAttack)
    || ['7','tainted-7','11','tainted-11'].includes(characterId)
    || ['The Forgotten','Tainted Forgotten','Tainted Soul'].includes(profileName);
  return effects.filter(effect => effect.activeAttack).map(effect => {
    const rule = effect.activeAttack;
    const unknown = rule.damageMultiply && special;
    const adjust = damage => damage * (rule.damageMultiply ?? 0) + rule.damageAdd
      + (rule.necronomicon && ownedIds.has('262') ? 40 : 0);
    const damage = unknown ? null : rule.damageMultiply
      ? (Number.isFinite(stats.Damage) ? adjust(stats.Damage) : null) : adjust(0);
    const damageRange = !unknown && rule.damageMultiply && damage === null && ranges?.Damage?.every(Number.isFinite)
      ? ranges.Damage.map(adjust) : null;
    return {name:effect.name, damage, damageRange, unit:rule.unit,
      note:unknown ? `${rule.note} Damage for this special attack or tear-effect combination is not modeled.` : rule.note};
  });
}
