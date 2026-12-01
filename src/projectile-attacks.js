// Conditional projectile damage is separate from HUD Damage. Do not turn
// random procs, repeated beam ticks or splash hits into an assumed DPS value.
export function projectileAttacks(effects, ownedIds, characterId, profileName, stats, ranges) {
  const selected = effects.filter(effect => effect.projectileAttack);
  if (!selected.length) return [];
  const special = ['52','118','149','229','531','678','114','68','395','329','168','69','132','579','619','418','570','191']
    .some(id => ownedIds.has(id)) || effects.some(effect => effect.shotEffect)
    || ['7','tainted-7','11','tainted-11'].includes(characterId)
    || ['The Forgotten','Tainted Forgotten','Tainted Soul'].includes(profileName);
  return selected.flatMap(effect => (effect.projectileAttack.components ?? [effect.projectileAttack]).map(rule => {
    // Interactions between these effects need their own verified ordering and
    // proc rules. Preserve the HUD estimate without guessing combined damage.
    const minimum = rule.minSourceDamageExclusive;
    const endpoints = Number.isFinite(stats.Damage) ? [stats.Damage,stats.Damage] : ranges?.Damage;
    const inactive = minimum !== undefined && endpoints?.every(Number.isFinite) && endpoints[1] <= minimum;
    const crossesThreshold = minimum !== undefined && endpoints?.every(Number.isFinite)
      && endpoints[0] <= minimum && endpoints[1] > minimum;
    const unknown = special || selected.length > 1 || crossesThreshold;
    const multiplier = effect.projectileDamageMultiplier ?? rule.damageMultiply;
    const damageAdd = Object.entries(rule.damageAddByItem ?? {}).reduce((bonus,[id,value])=>
      ownedIds.has(id) ? Math.max(bonus,value) : bonus,rule.damageAdd ?? 0);
    const adjust = damage => damage * multiplier + damageAdd;
    return {name:rule.label ? `${effect.name}: ${rule.label}` : effect.name, unit:rule.unit,
      ...(inactive && !unknown ? {inactiveLabel:'Does not split'} : {}),
      damage:!unknown && !inactive && (multiplier===0 || Number.isFinite(stats.Damage)) ? adjust(multiplier===0 ? 0 : stats.Damage) : null,
      damageRange:!unknown && !inactive && multiplier!==0 && !Number.isFinite(stats.Damage) && ranges?.Damage?.every(Number.isFinite)
        ? ranges.Damage.map(adjust) : null,
      note:rule.note + (inactive && !unknown ? ' Current Damage is too low for this tear to split.' : '')
        + (crossesThreshold ? ' Random starting Damage crosses the splitting threshold; the result depends on your actual roll.' : '')
        + (unknown ? ' Damage for this weapon, eye-effect or combined attack-effect interaction is not modeled.' : '')};
  }));
}
