import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {calculateBuild,restore} from './engine.js';
import {compareItem} from './item-comparison.js';
import {withInventory} from './character-abilities.js';
import {itemControls,itemStateKey} from './item-state.js';

const item=id=>items.find(entry=>entry.id===id);
const isaac=characters.find(entry=>entry.id==='0');
const key=(id,field,profile=0)=>itemStateKey(id,profile)+(field ? `-${field}` : '');
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);
const build=(ids,state={},character=isaac,context={})=>calculateBuild(character,ids.map(item),{...context,abilityState:state});
const stats=(ids,state={})=>build(ids,state).profiles[0].stats;

test('replacement weapon rates follow priorities and Ipecac flat Damage changes with weapons',()=>{
  near(stats(['52']).Tears,30/11*0.4);
  near(stats(['118']).Tears,30/11/3);
  near(stats(['229']).Tears,30/11/4.3);
  near(stats(['149']).Tears,30/11/3);
  near(stats(['149']).Damage,43.5);
  near(stats(['149']).Range,5.2);
  near(stats(['149'])['Shot Speed'],0.8);
  near(stats(['52','118','149']).Tears,30/11*0.4);
  near(stats(['52','118','149','229']).Tears,30/11/4.3);
  near(stats(['149','229']).Tears,30/11/3/4.3);
  near(stats(['52','149']).Damage,5.5);
  near(stats(['118','149']).Damage,5.5);
  const azazel=characters.find(entry=>entry.id==='7');
  const unverified=build(['149'],{},azazel).profiles[0];
  assert.equal(unverified.stats.Tears,null);
  assert.ok(unverified.unmodeledStats.includes('Tears'));
  near(unverified.stats.Damage,7.25);
});

test('Haemolacria transforms delay between rate reductions and rate increases',()=>{
  near(stats(['531']).Tears,30/32);
  near(stats(['531']).Damage,3.5*Math.sqrt(2.2)*1.5);
  near(stats(['531','330']).Tears,30/32*5.5);
  near(stats(['531','229']).Tears,30/75);
  near(stats(['531','118']).Tears,30/52);
  near(stats(['531','310']).Tears,30/((30/(30/11*0.66)-1)*2+12));
  assert.equal(stats(['531','149']).Tears,null);
  near(stats(['531','149']).Range,5.2);
  near(stats(['531','149','224']).Range,4.16);
});

test('multi-field controls model fading bonuses and clear together on item removal',()=>{
  const state={[key('497')]:false,[key('497','damage')]:10.5,[key('497','fireRate')]:7.5};
  near(stats(['497'],state).Damage,3.5*Math.sqrt(13.6));
  near(stats(['497'],state).Tears,30/11+7.5);
  const hidden={...state,[key('497')]:true};
  near(stats(['497'],hidden).Damage,3.5);
  near(stats(['497'],hidden).Tears,30/11);
  near(stats(['497'],hidden).Speed,1.5);
  const forgotten=tainted.find(entry=>entry.id==='tainted-14');
  near(build(['497'],hidden,forgotten).profiles[1].stats.Speed,1);
  near(stats(['497','705','314'],{...hidden,[key('705')]:true}).Speed,1.6);
  assert.equal(itemControls(isaac,[item('497')]).length,3);
  const otherForm=key('497','damage',1);
  const run={version:1,characterId:'tainted-8',activeProfile:0,itemIds:['497'],
    formItemIds:{0:['497'],1:['497']},abilityState:{...state,[otherForm]:5}};
  const clean=withInventory(run,[]);
  assert.equal(clean.abilityState[key('497','damage')],undefined);
  assert.equal(clean.abilityState[key('497','fireRate')],undefined);
  assert.equal(clean.abilityState[otherForm],5);
  const loaded=restore(JSON.stringify(run),[...characters,...tainted],items);
  assert.equal(loaded.abilityState[key('497','fireRate')],7.5);
});

test('Taurus, Berserk and Dark Arts manual states apply only during their effect',()=>{
  near(stats(['299']).Speed,0.7);
  near(stats(['299'],{[key('299')]:1.3}).Speed,2);
  assert.equal(stats(['299'],{[key('299','rage')]:true}).Tears,null);
  const rage=stats(['704'],{[key('704')]:true,[key('704','kills')]:2});
  near(rage.Damage,6.5);
  near(rage.Speed,2);
  assert.equal(rage.Tears,null);
  const arts=stats(['705'],{[key('705')]:true,[key('705','damage')]:5});
  near(arts.Damage,3.5*Math.sqrt(7));
  near(arts.Speed,2);
  near(stats(['705'],{[key('705')]:false,[key('705','damage')]:5}).Speed,1);
  const taintedJudas=tainted.find(entry=>entry.id==='tainted-3');
  assert.equal(itemControls(taintedJudas,[item('705')]).length,0);
  const oddMushroom=build(['120'],{darkArtsBonus:5},taintedJudas).profiles[0].stats.Damage;
  const withoutMushroom=build([],{darkArtsBonus:5},taintedJudas).profiles[0].stats.Damage;
  near(oddMushroom,withoutMushroom-0.4);
});

test('Red Stew starts on pickup and preview without reviving expired effects in old saves',()=>{
  const raw={version:1,characterId:'0',itemIds:['621']};
  const old=restore(JSON.stringify(raw),[...characters,...tainted],items);
  near(build(old.itemIds,old.abilityState).profiles[0].stats.Damage,3.5);
  const fresh=withInventory({version:1,characterId:'0',itemIds:[]},['621']);
  assert.equal(fresh.abilityState[key('621')],21.6);
  const expected=3.5*Math.sqrt(1+21.6*1.2);
  near(build(fresh.itemIds,fresh.abilityState).profiles[0].stats.Damage,expected);
  const preview=compareItem(isaac,[],item('621'));
  near(preview.profiles[0].rows.find(row=>row.stat==='Damage').after,expected);
  near(stats(['621'],{[key('621')]:0}).Damage,3.5);
  assert.equal(withInventory(fresh,[]).abilityState[key('621')],undefined);
});

test('all eleven candidates calculate across the roster without mutating shared rule data',()=>{
  const original=JSON.stringify(effects);
  const ids=['52','118','149','229','299','497','531','573','621','704','705'];
  for(const character of [...characters,...tainted]){
    for(const id of ids){
      const run=withInventory({version:1,characterId:character.id,itemIds:[]},[id]);
      const result=calculateBuild(character,run.itemIds.map(item),{abilityState:run.abilityState});
      for(const profile of result.profiles){
        for(const [stat,value] of Object.entries(profile.stats)){
          assert.ok(value===null||Number.isFinite(value),`${character.name} ${id} ${stat}`);
        }
      }
    }
  }
  near(stats(['573']).Damage,4.2);
  near(stats(['573','651'],{[key('651')]:true}).Damage,6.3);
  assert.equal(JSON.stringify(effects),original);
});
