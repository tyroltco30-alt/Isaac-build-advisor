// Repentance weapon priorities. The values describe the stat/charge rate,
// while projectile count, blast damage and beam ticks remain separate effects.
export function weaponProfile(ownedIds, characterId, profileName, normalTears = false) {
  if (normalTears) {
    const complex = ['149','229','531'].some(id=>ownedIds.has(id)) || ['The Forgotten','Tainted Forgotten'].includes(profileName);
    return {factor:1,delay:null,damageStages:[],unmodeledStats:complex?['Tears',...(ownedIds.has('149')?['Damage']:[])]:[],normalTears:true};
  }
  const fetus = ownedIds.has('52');
  const brimstone = ownedIds.has('118');
  const ipecac = ownedIds.has('149');
  const lung = ownedIds.has('229');
  const haemolacria = ownedIds.has('531');
  const innateBeam = ['7','tainted-7'].includes(characterId);
  const boneClub = ['The Forgotten','Tainted Forgotten'].includes(profileName);
  const replacements = ['118','52','114','68','395','329'].some(id => ownedIds.has(id));
  const damageStages = ipecac ? [{order:18,multiply:1,add:replacements || innateBeam || boneClub ? 2 : 40}] : [];
  let factor = 1;
  if (fetus) factor = lung ? 1 / 4.3 : 0.4;
  else if (brimstone) factor = 1 / 3;
  else if (lung || ipecac) factor = (lung ? 1 / 4.3 : 1) * (ipecac ? 1 / 3 : 1);

  const unmodeledStats = [];
  // Innate short beams and club attacks have their own override behavior.
  // Keep these explicit until the individual combinations are verified.
  if ((innateBeam || boneClub) && (fetus || brimstone || ipecac || lung || haemolacria)) {
    unmodeledStats.push('Tears');
  }

  let delay = null;
  if (haemolacria) {
    const specialCount = Number(brimstone) + Number(lung);
    const unknownOverride = ['52','149','114','168','678'].some(id => ownedIds.has(id));
    if (specialCount > 1 || unknownOverride) unmodeledStats.push('Tears');
    factor = 1;
    delay = {multiply:2,add:11 + (brimstone ? 20 : 0) + (lung ? 43 : 0)};
  }
  const cSection = ownedIds.has('678');
  const fetusCharge = cSection && !brimstone && !innateBeam;
  if (cSection && (['52','149','229','531','114','168','395','329'].some(id=>ownedIds.has(id)) || boneClub)) unmodeledStats.push('Tears');
  return {factor,delay,damageStages,unmodeledStats,fetusCharge};
}
