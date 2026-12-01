import {calculateBuild,STATS} from './engine.js';

export function buildInsights(character,inventory,context={}) {
  const build=calculateBuild(character,inventory,context);
  // The starting comparison excludes manually activated effects as well as pickups.
  const baseline=calculateBuild(character,[],{activeProfile:context.activeProfile,brotherInventories:context.brotherInventories && [[],[]]});
  const gains=[],tradeoffs=[],limits=[];
  const named=build.profiles.length>1;
  const amount=value=>Math.abs(value)<.005?'<0.01':Math.abs(value).toFixed(2);
  for(const [index,profile] of build.profiles.entries()) {
    const start=baseline.profiles[index];
    for(const stat of STATS) {
      const label=`${named?`${profile.name} · `:''}${stat}`;
      if(profile.notApplicableStats?.includes(stat)) continue;
      if(profile.unmodeledStats?.includes(stat)) {limits.push(`${label} cannot be estimated in the current character state.`);continue;}
      if(profile.ranges?.[stat]) {
        const range=profile.ranges[stat],original=start.ranges[stat];
        if(range.some((value,i)=>Math.abs(value-original[i])>1e-9)) {
          const message=`${label} has a possible range of ${range.map(value=>value.toFixed(2)).join('–')}; the exact change depends on your starting roll.`;
          if(range.every((value,i)=>value>=original[i])) gains.push(message);
          else if(range.every((value,i)=>value<=original[i])) tradeoffs.push(message);
          else limits.push(message);
        }
        continue;
      }
      if(!Number.isFinite(profile.stats[stat])||!Number.isFinite(start.stats[stat])) continue;
      const difference=profile.stats[stat]-start.stats[stat];
      if(Math.abs(difference)<1e-9) continue;
      const message=`${label} ${difference>0?'+':'−'}${amount(difference)} from the starting value${stat==='Tears'?' (attacks/second)':stat==='Range'?' (tiles)':''}.`;
      (difference>0?gains:tradeoffs).push(message);
    }
  }
  if(build.unsupported.length) {
    const names=build.unsupported.slice(0,3).map(item=>item.name).join(', ');
    limits.push(`${build.unsupported.length} tracked item${build.unsupported.length===1?' is':'s are'} outside the stat model: ${names}${build.unsupported.length>3?`, plus ${build.unsupported.length-3} more`:''}. These effects may change the build’s strengths and trade-offs.`);
  }
  if(character.statRanges) limits.push('Random starting stats are ranges, not measurements of your actual run.');
  if(build.profiles.some(profile=>profile.shotNote || profile.projectileAttacks?.length || profile.activeAttacks?.length)) {
    limits.push('HUD stat gains exclude separate projectile and active-item attack estimates. Review those effects under estimated totals; unchanged HUD stats do not mean an item has no benefit.');
  }
  if(build.paired) limits.push('Shared inventory assumption: added items are applied to both brothers. In-game ownership is not tracked separately.');
  if(build.trackingNote) limits.push(build.trackingNote);
  limits.push('Health, special-attack DPS, transformations and most synergies are not assessed. Higher stats alone do not guarantee a stronger run.');
  return {gains,tradeoffs,limits,modeledCount:build.modeled.length,unsupportedCount:build.unsupported.length};
}
