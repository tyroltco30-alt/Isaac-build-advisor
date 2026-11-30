import {test} from 'node:test';
import assert from 'node:assert/strict';
import originals from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import items from './data/items.json' with {type:'json'};
import {calculateBuild,restore} from './engine.js';
import {withInventory,switchLazarusForm,resetTrackedRun,sanitizeAbilityState} from './character-abilities.js';
const characters=[...originals,...tainted];
const c=id=>characters.find(v=>v.id===id);
const item=id=>items.find(v=>v.id===id);
const stats=(id,ids=[],abilityState={})=>calculateBuild(c(id),ids.map(item),{abilityState}).profiles[0].stats;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);

test('Eve manually activates and removes Whore of Babylon without changing source data',()=>{
  const before=JSON.stringify(c('5'));
  const active=stats('5',[],{babylonActive:true});
  near(active.Damage,3.5*Math.sqrt(2.8));
  near(active.Speed,1.53);
  near(stats('5').Damage,2.625);
  assert.equal(JSON.stringify(c('5')),before);
  near(stats('0',[],{babylonActive:true}).Damage,3.5);
});

test('Bloody Lust adds flat damage at its stage, including after Sacred Heart',()=>{
  near(stats('6',[],{floorHits:1}).Damage,4);
  near(stats('6',[],{floorHits:6}).Damage,9.5);
  near(stats('6',['182'],{floorHits:6}).Damage,15.05);
  near(stats('6',['182'],{floorHits:0}).Damage,9.05);
});

test('Tainted Bethany suppresses supported gains, preserves penalties and does not suppress Luck',()=>{
  near(stats('tainted-15',['51']).Damage,3.5+.75*(5.191338940966964-3.5));
  near(stats('tainted-15',['143']).Speed,1.225);
  near(stats('tainted-15',['632']).Luck,2);
  near(stats('tainted-15',['90']).Speed,.8);
  near(stats('tainted-15',['182']).Damage,7.6625);
  near(stats('tainted-15',['182'])['Shot Speed'],.75);
  near(stats('tainted-15',['1','32','183']).Tears,4.431818181818182);
});

test('manual Dark Arts and berserk changes apply only to their character',()=>{
  near(stats('tainted-3',[],{darkArtsActive:true,darkArtsBonus:1}).Speed,2);
  near(stats('tainted-3',[],{darkArtsActive:true,darkArtsBonus:1}).Damage,5.191338940966964);
  const berserk=stats('tainted-6',[],{berserkActive:true});
  near(berserk.Damage,6.5);near(berserk.Speed,1.4);
  assert.equal(berserk.Tears,null);
  near(stats('tainted-6',['182'],{berserkActive:true}).Damage,15.95);
  assert.ok(stats('tainted-6').Tears>0);
  assert.deepEqual(stats('tainted-5',[],{clots:40}),stats('tainted-5'));
});

test('Lazarus inventories and active form survive switching and restoration',()=>{
  let run={version:1,characterId:'tainted-8',itemIds:[]};
  run=withInventory(run,['51']);
  run=switchLazarusForm(run,1);
  assert.deepEqual(run.itemIds,[]);
  run=withInventory(run,['182']);
  near(calculateBuild(c(run.characterId),run.itemIds.map(item),run).profiles[0].stats.Damage,13.075);
  const restored=restore(JSON.stringify(run),characters,items);
  assert.deepEqual(restored,run);
  run=switchLazarusForm(restored,0);
  assert.deepEqual(run.itemIds,['51']);
  near(calculateBuild(c(run.characterId),run.itemIds.map(item),run).profiles[0].stats.Damage,5.191338940966964);
  assert.deepEqual(run.formItemIds['1'],['182']);
  const fresh=resetTrackedRun(run);
  assert.deepEqual(fresh.formItemIds,{'0':[],'1':[]});
  assert.equal(fresh.activeProfile,0);
});

test('ability saves sanitize invalid numbers, flags and hidden inventory IDs',()=>{
  assert.deepEqual(sanitizeAbilityState('6',{floorHits:1000}),{floorHits:6});
  assert.deepEqual(sanitizeAbilityState('5',{babylonActive:'true'}),{babylonActive:false});
  const saved=restore(JSON.stringify({version:1,characterId:'tainted-8',itemIds:['51'],activeProfile:1,formItemIds:{'0':['51','51','bad'],'1':['182','bad']}}),characters,items);
  assert.deepEqual(saved.formItemIds,{'0':['51'],'1':['182']});
  assert.deepEqual(saved.itemIds,['182']);
  const dark=restore(JSON.stringify({version:1,characterId:'tainted-3',itemIds:[],abilityState:{darkArtsBonus:999,darkArtsActive:true,extra:'bad'}}),characters,items);
  assert.deepEqual(dark.abilityState,{darkArtsBonus:100,darkArtsActive:true});
});

test('Tainted Forgotten keeps attack attributes with the skeleton and Speed with the Soul',()=>{
  const build=calculateBuild(c('tainted-14'),[item('27'),item('51')]);
  assert.equal(build.profiles[0].stats.Speed,null);
  near(build.profiles[1].stats.Speed,1.3);
  assert.equal(build.profiles[1].stats.Damage,null);
  near(build.profiles[0].stats.Damage,7.787008411450446);
});
