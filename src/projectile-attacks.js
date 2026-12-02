// Conditional projectile damage is separate from HUD Damage. Do not turn
// random procs, repeated beam ticks or splash hits into an assumed DPS value.
export function projectileAttacks(effects, ownedIds, characterId, profileName, stats, ranges) {
  const selected = effects.filter(effect => effect.projectileAttack);
  if (!selected.length) return [];
  const special = ['52','118','149','229','531','678','114','68','395','329','168','69','132','579','619','418','570','191']
    .some(id => ownedIds.has(id)) || effects.some(effect => effect.shotEffect)
    || ['The Forgotten','Tainted Forgotten','Tainted Soul'].includes(profileName);
  return selected.flatMap(effect => (effect.projectileAttack.components ?? [effect.projectileAttack]).map(rule => {
    // Interactions between these effects need their own verified ordering and
    // proc rules. Preserve the HUD estimate without guessing combined damage.
    const minimum = rule.minSourceDamageExclusive;
    const endpoints = Number.isFinite(stats.Damage) ? [stats.Damage,stats.Damage] : ranges?.Damage;
    const inactive = minimum !== undefined && endpoints?.every(Number.isFinite) && endpoints[1] <= minimum;
    const crossesThreshold = minimum !== undefined && endpoints?.every(Number.isFinite)
      && endpoints[0] <= minimum && endpoints[1] > minimum;
    const unsupportedCharacter = ['7','tainted-7','11','tainted-11'].includes(characterId)
      && !rule.supportedCharacters?.includes(characterId);
    const unknown = special || unsupportedCharacter || selected.length > 1 || crossesThreshold;
    const multiplier = effect.projectileDamageMultiplier ?? rule.damageMultiplyByCharacter?.[characterId] ?? rule.damageMultiply;
    const itemMultiplier = Object.entries(rule.damageMultiplyByItem ?? {}).reduce((factor,[id,value])=>
      ownedIds.has(id) ? factor * value : factor,1);
    const damageAdd = Object.entries(rule.damageAddByItem ?? {}).reduce((bonus,[id,value])=>
      ownedIds.has(id) ? Math.max(bonus,value) : bonus,rule.damageAdd ?? 0);
    const adjust = (damage, factor=multiplier) => damage * factor * itemMultiplier + damageAdd;
    const varyingMultiplier = !Number.isFinite(effect.projectileDamageMultiplier) && rule.damageMultiplyRange;
    const interval = !unknown && !inactive && endpoints?.every(Number.isFinite)
      ? endpoints.flatMap(damage => (varyingMultiplier || [multiplier]).map(factor => adjust(damage,factor))) : null;
    return {name:rule.label ? `${effect.name}: ${rule.label}` : effect.name, unit:rule.unit,
      ...(inactive && !unknown ? {inactiveLabel:'Does not split'} : {}),
      damage:!unknown && !inactive && !varyingMultiplier && (multiplier===0 || Number.isFinite(stats.Damage)) ? adjust(multiplier===0 ? 0 : stats.Damage) : null,
      damageRange:interval && multiplier!==0 && (varyingMultiplier || !Number.isFinite(stats.Damage))
        ? [Math.min(...interval),Math.max(...interval)] : null,
      note:rule.note + (inactive && !unknown ? ' Current Damage is too low for this tear to split.' : '')
        + (crossesThreshold ? ' Random starting Damage crosses the splitting threshold; the result depends on your actual roll.' : '')
        + (unknown ? ' Damage for this weapon, eye-effect or combined attack-effect interaction is not modeled.' : '')};
  }));
}
