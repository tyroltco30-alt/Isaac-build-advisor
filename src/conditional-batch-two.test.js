import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import {calculateBuild,restore} from './engine.js';
import {compareItem} from './item-comparison.js';
import {itemControls,itemStateKey} from './item-state.js';
import {withInventory} from './character-abilities.js';

const item=id=>items.find(entry=>entry.id===id);
const isaac=characters.find(entry=>entry.id==='0');
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);
const build=(ids,state={},character=isaac)=>calculateBuild(character,ids.map(item),{abilityState:state}).profiles[0].stats;

test('shared rage counter controls both Lust and Gust without duplicating Samson effects',()=>{
  const state={[itemStateKey('rage')]:6};
  const stats=build(['157','695'],state);
  near(stats.Damage,9.5);
  near(stats.Speed,2);
  near(stats.Tears,30/11+3);
  assert.equal(itemControls(isaac,['157','695'].map(item)).length,1);
  const samson=characters.find(entry=>entry.id==='6');
  const active=build(['695'],{floorHits:6},samson);
  near(active.Damage,9.5);
  near(active.Tears-build([],{},samson).Tears,3);
  assert.equal(itemControls(samson,[item('695')]).length,0);
  const onlyGust=build(['695'],state);
  near(onlyGust.Damage,3.5);
  near(build(['157'],state).Tears,30/11);
});

test('conditional health and room bonuses apply exact Repentance values',()=>{
  near(build(['411'],{[itemStateKey('411')]:10}).Damage,3.5*Math.sqrt(7));
  near(build(['493'],{[itemStateKey('493')]:2}).Damage,3.5+0.1*4**1.6);
  near(build(['694']).Damage,3.5*Math.sqrt(1.9));
  const keeper=characters.find(entry=>entry.id==='12');
  const preview=compareItem(keeper,[],item('694'));
  const damage=preview.profiles[0].rows.find(row=>row.stat==='Damage');
  near(damage.after/ damage.before,Math.sqrt(1.3));
  near(build(['567']).Tears,30/11+0.4);
  near(build(['567'],{[itemStateKey('567')]:0}).Tears,30/11);
  near(build(['436'],{[itemStateKey('436')]:true}).Tears,30/11+1);
  const crown=build(['442'],{[itemStateKey('442')]:true});
  near(crown.Tears,30/11+2);
  near(crown.Range,8);
  near(crown['Shot Speed'],1.2);
});

test('Purity changes only the selected aura stats and Hallowed Ground multiplies the resulting fire rate',()=>{
  near(build(['407'],{[itemStateKey('407')]:1}).Damage,3.5*Math.sqrt(5.8));
  near(build(['407'],{[itemStateKey('407')]:2}).Tears,30/11+2);
  near(build(['407'],{[itemStateKey('407')]:3}).Speed,1.5);
  near(build(['407'],{[itemStateKey('407')]:4}).Range,9.5);
  const aura=build(['407','543'],{[itemStateKey('407')]:2,[itemStateKey('543')]:true});
  near(aura.Tears,(30/11+2)*2.5);
  near(aura.Damage,4.2);
});

test('fractional Wavy Cap state persists and removed item controls clear for their recipient',()=>{
  const abilityState={[itemStateKey('582')]:1.5,[itemStateKey('582',1)]:2};
  const raw={version:1,characterId:'16',itemIds:['582'],activeProfile:0,formItemIds:{0:['582'],1:['582']},abilityState};
  const restored=restore(JSON.stringify(raw),[...characters,...tainted],items);
  assert.equal(restored.abilityState[itemStateKey('582')],1.5);
  const next=withInventory(restored,[]);
  assert.equal(next.abilityState[itemStateKey('582')],undefined);
  assert.equal(next.abilityState[itemStateKey('582',1)],2);
  const stats=build(['582'],abilityState);
  near(stats.Tears,30/11+1.125);
  near(stats.Speed,0.955);
});

test('all eleven new candidates preview the resulting totals and keep tracked state intact',()=>{
  const inventory=[item('1')],context={abilityState:{[itemStateKey('rage')]:3}};
  const snapshot=JSON.stringify({inventory,context});
  for(const id of ['157','411','493','694','442','436','567','695','407','543','582']){
    const preview=compareItem(isaac,inventory,item(id),context);
    const after=calculateBuild(isaac,[...inventory,item(id)],context).profiles[0].stats;
    assert.ok(preview.supported,id);
    for(const row of preview.profiles[0].rows) near(row.after,after[row.stat]);
  }
  assert.equal(JSON.stringify({inventory,context}),snapshot);
});
