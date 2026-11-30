import {calculateBuild,STATS,itemEffect} from './engine.js';
import {initializePickupState} from './item-state.js';

// Both sides use the same character/form/manual state. Preview never edits a run.
export function compareItem(character,inventory,candidate,context={}) {
  const owned=character.startingItems.includes(candidate.name)||inventory.some(item=>item.id===candidate.id);
  const before=calculateBuild(character,inventory,context);
  const nextInventory = owned ? inventory : [...inventory, candidate];
  const pickupContext = owned ? context : {...context,
    abilityState:initializePickupState(character.id,context.abilityState,[candidate.id],context.activeProfile)};
  const nextContext = context.brotherInventories ? {
    ...pickupContext,
    brotherInventories: context.brotherInventories.map((items, index) =>
      index === (context.activeProfile === 1 ? 1 : 0) ? nextInventory : items)
  } : pickupContext;
  const after=calculateBuild(character,nextInventory,nextContext);
  return {owned,supported:!!itemEffect(candidate),partial:after.unsupported.length>0,
    paired:before.paired,trackingNote:before.trackingNote,
    profiles:before.profiles.map((profile,index)=>({name:profile.name,
      shotsBefore:profile,shotsAfter:after.profiles[index],rows:STATS.map(stat=>{
      const next=after.profiles[index];
      if(profile.notApplicableStats?.includes(stat)) return {stat,kind:'na'};
      if(profile.unmodeledStats?.includes(stat)||next.unmodeledStats?.includes(stat)) return {stat,kind:'unmodeled'};
      if(Number.isFinite(profile.stats[stat])&&Number.isFinite(next.stats[stat])) {
        const delta=next.stats[stat]-profile.stats[stat];
        return {stat,kind:'number',before:profile.stats[stat],after:next.stats[stat],delta:Math.abs(delta)<1e-9?0:delta};
      }
      if(profile.ranges?.[stat]&&next.ranges?.[stat]) return {stat,kind:'range',before:profile.ranges[stat],after:next.ranges[stat]};
      return {stat,kind:'unknown'};
    })}))};
}
