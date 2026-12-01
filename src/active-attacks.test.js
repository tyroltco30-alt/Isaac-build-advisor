import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {calculateBuild,restore,itemEffect} from './engine.js';
import {compareItem} from './item-comparison.js';
import {withInventory,resetTrackedRun} from './character-abilities.js';

const ids=['35','186','171','86','638','295','352','38','323','49','213'];
const isaac=characters.find(c=>c.id==='0');
const item=id=>items.find(i=>i.id===id);
const build=(ids,character=isaac,context={})=>calculateBuild(character,ids.map(item),context);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test('active attacks use independent per-hit fixtures without adding HUD Damage',()=>{
  const expected={'35':40,'186':40,'171':10,'86':120,'638':15,'295':17,'352':45,'38':28.5,'323':8.5,'49':7};
  for(const [id,damage] of Object.entries(expected)) {
    const result=build([id]);
    assert.deepEqual(result.profiles[0].stats,build([]).profiles[0].stats);
    near(result.profiles[0].activeAttacks[0].damage,damage);
    assert.equal(result.unsupported.length,0);
    assert.equal(effects[id].verification.edition,'Repentance');
    assert.match(effects[id].verification.source,/isaac_repentance/);
  }
  near(build(['213']).profiles[0].stats['Shot Speed'],.85);
  near(build(['213','182','189']).profiles[0].stats['Shot Speed'],.6);
  const powered=build(['4','38','295','352','49']).profiles[0];
  const damage=3.5*Math.sqrt(1+.5*1.2)*1.5;
  near(powered.stats.Damage,damage);
  for(const [name,multiply,add] of [["Tammy's Head",1,25],['Magic Fingers',2,10],['Glass Cannon',10,10],['Shoop da Whoop!',2,0]])
    near(powered.activeAttacks.find(a=>a.name===name).damage,damage*multiply+add);
});

test('room attacks include held Missing Page 2 without scaling fixed values by character Damage',()=>{
  for(const character of [...characters,...tainted]) {
    const attacks=build(['35','186','171','86','638','262'],character).profiles[0].activeAttacks;
    assert.deepEqual(attacks.map(a=>a.damage),[80,120,10,80,15]);
  }
  near(build(['35','4','169']).profiles[0].activeAttacks[0].damage,40);
});

test('special attack and eye combinations stay explicitly unknown for scaled attacks',()=>{
  for(const id of ['118','149','678','69','261','132','154','731','619']) {
    const profile=build(['38','323','352','49','295',id]).profiles[0];
    for(const attack of profile.activeAttacks) {
      assert.equal(attack.damage,null);
      assert.equal(attack.damageRange,null);
      assert.match(attack.note,/not modeled/);
    }
  }
  const eden=characters.find(c=>c.id==='9');
  const profile=build(['38'],eden).profiles[0];
  assert.equal(profile.activeAttacks[0].damage,null);
  assert.deepEqual(profile.activeAttacks[0].damageRange,eden.statRanges.Damage.map(v=>v+25));
});

test('all eleven previews agree with pickups for every roster entry without mutating data',()=>{
  const original=JSON.stringify({effects,characters,tainted});
  for(const character of [...characters,...tainted])for(const id of ids) {
    const preview=compareItem(character,[],item(id));
    const actual=build([id],character);
    assert.equal(preview.supported,true);
    for(const [index,profile] of actual.profiles.entries()) {
      assert.deepEqual(preview.profiles[index].shotsAfter.activeAttacks,profile.activeAttacks);
      assert.deepEqual(preview.profiles[index].shotsAfter.stats,profile.stats);
    }
  }
  assert.equal(JSON.stringify({effects,characters,tainted}),original);
  assert.equal(itemEffect(item('406')),null);
});

test('active-item saves restore, removal clears estimates and reset clears inventory',()=>{
  const run=withInventory({version:1,characterId:'0',itemIds:[]},ids);
  const saved=restore(JSON.stringify(run),characters,items);
  assert.deepEqual(build(saved.itemIds),build(ids));
  const removed=withInventory(saved,[]);
  assert.deepEqual(build(removed.itemIds).profiles[0].activeAttacks,[]);
  assert.deepEqual(resetTrackedRun(saved).itemIds,[]);
  const brothers=characters.find(c=>c.id==='16');
  const inventories=[[item('38')],[item('295')]];
  const result=calculateBuild(brothers,inventories[0],{brotherInventories:inventories});
  assert.deepEqual(result.profiles.map(p=>p.activeAttacks.map(a=>a.name)),[["Tammy's Head"],['Magic Fingers']]);
  const lazy=tainted.find(c=>c.id==='tainted-8');
  const forms=withInventory({version:1,characterId:lazy.id,itemIds:[],activeProfile:1,formItemIds:{0:['38'],1:[]}},['295']);
  const restored=restore(JSON.stringify(forms),[...characters,...tainted],items);
  assert.deepEqual(restored.formItemIds,{'0':['38'],'1':['295']});
});
