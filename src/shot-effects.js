// Projectile-only bonuses leave HUD attributes unchanged. Special attacks need
// their own projectile rules rather than applying normal-tear values to beams.
export function shotEffects(effects, ownedIds, characterId, profileName, stats, ranges) {
  const rules=effects.map(effect=>effect.shotEffect).filter(Boolean);
  if (!rules.length) return {};
  const special=['52','118','149','229','531','678','114','68','395','329','168','69','132','579'].some(id=>ownedIds.has(id))
    || effects.some(effect=>effect.projectileAttack)
    || ['7','tainted-7','11','tainted-11'].includes(characterId)
    || ['The Forgotten','Tainted Forgotten','Tainted Soul'].includes(profileName);
  if(special) return {shotNote:'Eye-specific projectile bonuses for this special attack are not modeled. HUD attributes above exclude those bonuses.'};
  if(ownedIds.has('155') && rules.length>1) return {shotNote:'The Peeper combined with other eye effects is not modeled. HUD attributes above exclude the projectile bonuses.'};
  const shotVariants=['left','right'].map(eye=>{
    const selected=rules.filter(rule=>rule.eye===eye);
    const add=key=>selected.reduce((total,rule)=>total+(rule[key]??0),0);
    const multiply=selected.reduce((total,rule)=>total*(rule.damageMultiply??1),1);
    const adjust=(stat,value)=> stat==='Damage' ? value*multiply+add('damageAdd')
      : stat==='Range'?Math.max(1,value+add('rangeAdd'))
      : Math.max(.6,value+add('shotSpeedAdd'));
    const keys=['Damage','Range','Shot Speed'];
    return {name:eye==='left'?'Left-eye effect':'Right-eye effect',
      stats:Object.fromEntries(keys.map(stat=>[stat,Number.isFinite(stats[stat])?adjust(stat,stats[stat]):null])),
      ranges:ranges?Object.fromEntries(keys.map(stat=>[stat,ranges[stat]?.map(value=>adjust(stat,value))])):null};
  });
  return {shotVariants,shotNote:'Normal-tear shot effects only; HUD attributes above stay unchanged. Single-eye characters, Stapler and multishot can change which shots receive each effect. No shot-frequency or DPS average is assumed.'};
}
