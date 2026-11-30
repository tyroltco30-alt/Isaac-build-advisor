import {sanitizeItemState,initializePickupState,retainsItemState} from './item-state.js';
export const ABILITY_CONTROLS = {
  '5':[{key:'babylonActive',type:'toggle',label:'Whore of Babylon active',help:'Set this when the in-game effect is active. Models Eve’s ×1 damage modifier, +1.5 regular Damage and +0.3 Speed.',default:false}],
  '6':[{key:'floorHits',type:'number',label:'Bloody Lust hits this floor',min:0,max:6,step:1,default:0,help:'First six hits only. Reset to 0 on a new floor; Birthright’s extended limit is not modeled.'}],
  'tainted-3':[
    {key:'darkArtsActive',type:'toggle',label:'Dark Arts dash active',default:false,help:'Applies +1 Speed while active, subject to the Speed cap. Invulnerability and attack damage are not simulated.'},
    {key:'darkArtsBonus',type:'number',label:'Current Dark Arts damage bonus',min:0,max:100,step:.25,default:0,help:'Enter the current bonus before it decays. This is a regular damage modifier, not the displayed Damage total. Decay is manual.'}
  ],
  'tainted-6':[{key:'berserkActive',type:'toggle',label:'Berserk active',default:false,help:'Models +0.4 Speed and +3 flat Damage. Melee cadence is not verified here, so Tears is marked unmodeled while active. Update the timer/state yourself.'}],
  'tainted-5':[{key:'clots',type:'number',label:'Blood clots (manual count)',min:0,max:64,step:1,default:0,help:'A reminder only. Does not calculate clot attacks, health costs or low-health knife mode.'}],
  'tainted-13':[{key:'locusts',type:'number',label:'Abyss locusts (manual count)',min:0,max:64,step:1,default:1,help:'A reminder only. Locust contact damage and item-specific locust effects are not included in totals.'}],
  'tainted-15':[{key:'bloodCharges',type:'number',label:'Blood charges (manual count)',min:0,max:99,step:1,default:6,help:'A reminder only. Heart conversion, active-item charging and Lemegeton wisps are not simulated.'}]
};

export function sanitizeAbilityState(characterId, raw={}) {
  const input = raw && typeof raw==='object' ? raw : {};
  const characterState = Object.fromEntries((ABILITY_CONTROLS[characterId] || []).map(control=>{
    const value=input[control.key];
    if(control.type==='toggle') return [control.key,value===true];
    const number=typeof value==='number' && Number.isFinite(value) ? value : control.default;
    const bounded=Math.max(control.min,Math.min(control.max,number));
    return [control.key,control.step===1?Math.trunc(bounded):bounded];
  }));
  return {...characterState, ...sanitizeItemState(input, characterId)};
}

export function syncSharedFormItems(characterId, forms, sourceIds) {
  if (characterId !== 'tainted-8') return forms;
  const sharedIds = sourceIds.filter(id => id === '633');
  return Object.fromEntries([0, 1].map(index => [index,
    [...new Set([...(forms[index] || []).filter(id => id !== '633'), ...sharedIds])]
  ]));
}

export function withInventory(run, ids) {
  const itemIds=[...new Set(ids)];
  const activeProfile=run.activeProfile===1?1:0;
  const removedIds=new Set(run.itemIds.filter(id=>!itemIds.includes(id) && !retainsItemState(id)));
  const retainedState=Object.fromEntries(Object.entries(run.abilityState || {}).filter(([key])=>
    ![...removedIds].some(id=>key===`item-${activeProfile}-${id}` || key.startsWith(`item-${activeProfile}-${id}-`))));
  const newIds=itemIds.filter(id=>!run.itemIds.includes(id));
  const abilityState=initializePickupState(run.characterId,retainedState,newIds,activeProfile);
  run={...run, ...(run.abilityState || Object.keys(abilityState).length ? {abilityState} : {})};
  if(run.characterId!=='tainted-8' && run.characterId!=='16') return {...run,itemIds};
  const active=run.activeProfile===1?1:0;
  const forms=run.formItemIds || {'0':run.itemIds,'1':[]};
  const formItemIds=syncSharedFormItems(run.characterId,{...forms,[active]:itemIds},itemIds);
  return {...run,itemIds:formItemIds[active],activeProfile:active,formItemIds};
}

export function switchInventory(run, index) {
  if(run.characterId!=='tainted-8' && run.characterId!=='16') return run;
  const activeProfile=index===1?1:0;
  const forms=run.formItemIds || {'0':run.itemIds,'1':[]};
  const formItemIds=syncSharedFormItems(run.characterId,forms,Object.values(forms).flat());
  return {...run,activeProfile,formItemIds,itemIds:formItemIds[activeProfile] || []};
}

export const switchLazarusForm = switchInventory;

export function resetTrackedRun(run) {
  const fresh={version:1,characterId:run.characterId,itemIds:[]};
  return switchInventory(fresh,0);
}
