import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {calculateBuild,restore} from './engine.js';
import {compareItem} from './item-comparison.js';
import {withInventory,resetTrackedRun,switchInventory} from './character-abilities.js';

const ids=['103','305','393','495','616','606','680','408','467','559','698'];
const isaac=characters.find(c=>c.id==='0');
const item=id=>items.find(i=>i.id===id);
const build=(ids,character=isaac,context={})=>calculateBuild(character,ids.map(item),context);
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);

test('eleven elemental and familiar attacks have independent fixtures with unchanged HUD stats',()=>{
  const fixtures={'103':3.5,'305':3.5,'393':3.5,'606':1.75,'408':3.5,'467':.35,'559':2.625,'698':1.3125};
  const baseline=build([]).profiles[0].stats;
  for(const id of ids){
    const profile=build([id]).profiles[0];
    assert.deepEqual(profile.stats,baseline);
    if(id in fixtures)near(profile.projectileAttacks[0].damage,fixtures[id]);
    assert.equal(effects[id].verification.edition,'Repentance');
    assert.match(effects[id].verification.source,/isaac_repentance/);
  }
  assert.deepEqual(build(['616']).profiles[0].projectileAttacks.map(a=>a.damage),[14,10.5,7]);
  assert.deepEqual(build(['680']).profiles[0].projectileAttacks.map(a=>a.damage),[3.5,6]);
  assert.match(build(['606']).profiles[0].projectileAttacks[0].unit,/individual rift hit/);
});

test('flame variation composes with random starting Damage without inventing an average',()=>{
  const flame=build(['495']).profiles[0].projectileAttacks[0];
  assert.equal(flame.damage,null);
  assert.deepEqual(flame.damageRange,[10.5,21]);
  const eden=characters.find(c=>c.id==='9');
  const rolled=build(['495'],eden).profiles[0].projectileAttacks[0];
  assert.deepEqual(rolled.damageRange,[eden.statRanges.Damage[0]*3,eden.statRanges.Damage[1]*6]);
  const [beam,corn]=build(['680'],eden).profiles[0].projectileAttacks;
  assert.deepEqual(beam.damageRange,eden.statRanges.Damage);
  near(corn.damage,6);assert.equal(corn.damageRange,null);
  const powered=build(['495','4']).profiles[0];
  near(powered.projectileAttacks[0].damageRange[0],3*(3.5*Math.sqrt(1.6)*1.5));
  near(powered.projectileAttacks[0].damageRange[1],6*(3.5*Math.sqrt(1.6)*1.5));
  const suppressed=build(['559','51'],tainted.find(c=>c.id==='tainted-15')).profiles[0];
  near(suppressed.projectileAttacks[0].damage,suppressed.stats.Damage*.75);
});

test('familiar estimates apply Lilith exceptions and BFFS without relaxing other weapon guards',()=>{
  for(const character of [isaac,characters.find(c=>c.id==='11'),tainted.find(c=>c.id==='tainted-11')]){
    const factor=character===isaac ? .375 : .5;
    const ordinary=build(['698'],character).profiles[0];
    near(ordinary.projectileAttacks[0].damage,ordinary.stats.Damage*factor);
    const boosted=build(['698','247'],character).profiles[0];
    near(boosted.projectileAttacks[0].damage,boosted.stats.Damage*factor*2);
    const blocked=build(['698','118'],character).profiles[0];
    assert.equal(blocked.projectileAttacks[0].damage,null);
    if(character!==isaac)assert.equal(build(['559'],character).profiles[0].projectileAttacks[0].damage,null);
  }
  near(build(['467','247']).profiles[0].projectileAttacks[0].damage,.7);
  assert.deepEqual(build(['698','247']).profiles[0].stats,build(['698']).profiles[0].stats);
});

test('new attack previews agree with pickups across all 34 characters and preserve shared data',()=>{
  const original=JSON.stringify({effects,characters,tainted});
  for(const character of [...characters,...tainted])for(const id of ids){
    const context={abilityState:{}};
    const preview=compareItem(character,[],item(id),context);
    const actual=build([id],character,context);
    assert.equal(preview.supported,true);
    for(const [index,profile] of actual.profiles.entries()){
      assert.deepEqual(preview.profiles[index].shotsAfter.stats,profile.stats);
      assert.deepEqual(preview.profiles[index].shotsAfter.projectileAttacks,profile.projectileAttacks);
    }
    assert.deepEqual(context,{abilityState:{}});
  }
  assert.equal(JSON.stringify({effects,characters,tainted}),original);
});

test('combined procs, eye effects and replacement weapons keep explicit unknown estimates',()=>{
  for(const id of ids)for(const other of ['118','155','261','150']){
    const profile=build([id,other]).profiles[0];
    assert.ok(profile.projectileAttacks.every(a=>a.damage===null && a.damageRange===null));
    assert.ok(profile.projectileAttacks.every(a=>/not modeled/.test(a.note)));
  }
  const active=build(['38','559']).profiles[0];
  assert.equal(active.activeAttacks[0].damage,null);
});

test('new attack saves, removals, reset and recipient inventories retain correct ownership',()=>{
  for(const id of ids){
    const run=withInventory({version:1,characterId:'0',itemIds:[]},[id]);
    const saved=restore(JSON.stringify(run),characters,items);
    assert.deepEqual(build(saved.itemIds),build([id]));
    assert.deepEqual(build(withInventory(saved,[]).itemIds).profiles[0].projectileAttacks,[]);
    assert.deepEqual(resetTrackedRun(saved).itemIds,[]);
  }
  const brothers=characters.find(c=>c.id==='16');
  const result=calculateBuild(brothers,[item('495')],{brotherInventories:[[item('495')],[item('680')]]});
  assert.equal(result.profiles[0].projectileAttacks.length,1);
  assert.equal(result.profiles[1].projectileAttacks.length,2);
  assert.ok(result.profiles[0].projectileAttacks[0].damageRange);
  near(result.profiles[1].projectileAttacks[1].damage,6);
  const lazy=tainted.find(c=>c.id==='tainted-8');
  const living={version:1,characterId:lazy.id,itemIds:['495'],activeProfile:0,formItemIds:{0:['495'],1:['680']}};
  const dead=switchInventory(living,1);
  const restored=restore(JSON.stringify(dead),[...characters,...tainted],items);
  assert.deepEqual(restored.formItemIds,living.formItemIds);
  assert.equal(build(restored.itemIds,lazy,{activeProfile:1}).profiles[0].projectileAttacks.length,2);
});
