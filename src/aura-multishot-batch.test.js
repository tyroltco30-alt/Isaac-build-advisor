import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {calculateBuild,restore} from './engine.js';
import {compareItem} from './item-comparison.js';
import {withInventory,switchInventory} from './character-abilities.js';
import {itemStateKey} from './item-state.js';

const item=id=>items.find(entry=>entry.id===id);
const isaac=characters.find(entry=>entry.id==='0');
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);
const stats=(ids,state={},character=isaac,context={})=>calculateBuild(character,ids.map(item),{...context,abilityState:state}).profiles[0].stats;

test('Polyphemus uses the shared multishot penalty and recomputes its Damage without mutating rules',()=>{
  const original=JSON.stringify(effects);
  near(stats(['169']).Damage,15);
  near(stats(['169']).Tears,30/11*0.42);
  near(stats(['169','245']).Damage,6.8);
  near(stats(['169','245']).Tears,30/11);
  near(stats(['169','2']).Damage,8.5);
  near(stats(['169','2']).Tears,30/11*0.42);
  near(stats(['169','153']).Damage,8.5);
  near(stats(['169','51']).Damage,(3.5*Math.sqrt(2.2)+4)*2);
  near(stats(['169']).Damage,15);
  assert.equal(JSON.stringify(effects),original);
});

test('Eye Drops scales Tears-derived fire rate before direct additions and the hard cap',()=>{
  near(stats(['600','222']).Tears,30/11*1.2+1);
  near(stats(['600','222','330']).Tears,(30/11*1.2+1)*5.5);
  near(stats(['600','1','32','183']).Tears,6);
  near(stats(['600','582'],{[itemStateKey('582')]:999}).Tears,120);
});

test('auras and hit controls change the current state at the correct multiplier stages',()=>{
  near(stats(['373'],{[itemStateKey('373')]:1.875}).Damage,6.5625);
  near(stats(['417'],{[itemStateKey('417')]:true}).Damage,5.25);
  near(stats(['651'],{[itemStateKey('651')]:true}).Damage,6.3);
  near(stats(['651'],{[itemStateKey('651')]:true}).Tears,30/11*2.5);
  const state={[itemStateKey('651')]:true,[itemStateKey('543')]:true};
  near(stats(['651','543'],state).Damage,6.3);
  near(stats(['651','543'],state).Tears,30/11*2.5);
  near(stats(['560'],{[itemStateKey('560')]:1}).Tears,30/11+1.2);
  near(stats(['560'],{[itemStateKey('560')]:3}).Tears,30/11+2);
  const sol=stats(['588'],{[itemStateKey('588')]:true});
  near(sol.Damage,3.5*Math.sqrt(4.6));
  near(sol.Luck,1);
  near(stats(['594']).Speed,0.7);
  near(stats(['594'],{[itemStateKey('594')]:0.5}).Speed,1.2);
  const forgotten=tainted.find(entry=>entry.id==='tainted-14');
  const soulBefore=calculateBuild(forgotten,[]).profiles[1].stats.Speed;
  const soulAfter=calculateBuild(forgotten,[item('594')]).profiles[1].stats.Speed;
  near(soulAfter,soulBefore+0.2);
});

test('held pony floors respect penalties and disappear when removed',()=>{
  for(const id of ['130','181']){
    near(stats([id]).Speed,1.5);
    near(stats([id,'314']).Speed,1.1);
    near(stats([id,'27','28','232']).Speed,1.9);
  }
  near(stats(['633','314']).Speed,1.1);
  near(stats(['633']).Damage,3.5*Math.sqrt(3.4));
  near(stats([]).Speed,1);
});

test('Dogma is shared across Lazarus forms through adding, switching, removal and older saves',()=>{
  let run={version:1,characterId:'tainted-8',activeProfile:0,itemIds:['51'],formItemIds:{0:['51'],1:['1']}};
  run=withInventory(run,['51','633']);
  assert.deepEqual(run.formItemIds,{0:['51','633'],1:['1','633']});
  run=switchInventory(run,1);
  assert.deepEqual(run.itemIds,['1','633']);
  const lazarus=tainted.find(entry=>entry.id==='tainted-8');
  const current=stats(run.itemIds,{},lazarus,{activeProfile:1});
  assert.ok(current.Damage>stats(['1'],{},lazarus,{activeProfile:1}).Damage);
  run=withInventory(run,['1']);
  assert.deepEqual(run.formItemIds,{0:['51'],1:['1']});
  const old=restore(JSON.stringify({...run,formItemIds:{0:['633'],1:['1']}}),[...characters,...tainted],items);
  assert.deepEqual(old.formItemIds,{0:['633'],1:['1','633']});
  assert.ok(old.itemIds.includes('633'));
});

test('all eleven candidates preview the resulting build and preserve saved state',()=>{
  const inventory=[item('1'),item('51')];
  const context={abilityState:{[itemStateKey('594')]:0.25}};
  const original=JSON.stringify({inventory,context});
  for(const id of ['130','169','181','373','417','560','588','594','600','633','651']){
    const comparison=compareItem(isaac,inventory,item(id),context);
    const actual=calculateBuild(isaac,[...inventory,item(id)],context).profiles[0].stats;
    assert.ok(comparison.supported,id);
    for(const row of comparison.profiles[0].rows) near(row.after,actual[row.stat]);
  }
  assert.equal(JSON.stringify({inventory,context}),original);
});
