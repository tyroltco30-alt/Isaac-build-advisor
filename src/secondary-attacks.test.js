import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {calculateBuild,restore,itemEffect} from './engine.js';
import {compareItem} from './item-comparison.js';
import {withInventory,resetTrackedRun,switchInventory} from './character-abilities.js';

const ids=['104','244','308','350','400','401','459','494','524','553','643'];
const isaac=characters.find(c=>c.id==='0');
const item=id=>items.find(i=>i.id===id);
const build=(ids,character=isaac,context={})=>calculateBuild(character,ids.map(item),context);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test('eleven secondary attack entries have independent fixtures while preserving all six HUD stats',()=>{
  const fixture={'104':1.75,'244':3.5,'308':2.31,'350':7,'400':7,'401':63.5,'459':3.5,'494':1.75,'524':1.05,'643':3.5};
  const baseline=build([]).profiles[0].stats;
  for(const [id,expected] of Object.entries(fixture)) {
    const profile=build([id]).profiles[0];
    assert.deepEqual(profile.stats,baseline);
    near(profile.projectileAttacks[0].damage,expected);
    assert.equal(effects[id].verification.edition,'Repentance');
    assert.match(effects[id].verification.source,/isaac_repentance/);
  }
  const powered=build(['401','4']).profiles[0];
  near(powered.projectileAttacks[0].damage,60+3.5*Math.sqrt(1.6)*1.5);
  const protectedBonus=build(['401','330']).profiles[0];
  near(protectedBonus.projectileAttacks[0].damage,60+.7);
  const mega=build(['401','106']).profiles[0];
  near(mega.projectileAttacks[0].damage,113.5);
  assert.match(mega.projectileAttacks[0].note,/110/);
});

test('Parasite respects the strict one-damage threshold and uncertain Eden rolls',()=>{
  const exactlyOne={...isaac,startingStats:{...isaac.startingStats,Damage:1},
    statMechanics:{...isaac.statMechanics,baseDamage:1}};
  assert.equal(build(['104'],exactlyOne).profiles[0].projectileAttacks[0].inactiveLabel,'Does not split');
  const weak=build(['104','330']).profiles[0];
  assert.equal(weak.projectileAttacks[0].inactiveLabel,'Does not split');
  assert.equal(weak.projectileAttacks[0].damage,null);
  assert.equal(weak.projectileAttacks[0].damageRange,null);
  const stronger=build(['104','330','51']).profiles[0];
  assert.equal(stronger.projectileAttacks[0].inactiveLabel,undefined);
  near(stronger.projectileAttacks[0].damage,stronger.stats.Damage/2);
  const eden=characters.find(c=>c.id==='9');
  const noSplit=build(['104','330'],eden).profiles[0].projectileAttacks[0];
  assert.equal(noSplit.inactiveLabel,'Does not split');
  const crossed=build(['104','330','51'],eden).profiles[0].projectileAttacks[0];
  assert.equal(crossed.inactiveLabel,undefined);
  assert.equal(crossed.damageRange,null);
  assert.match(crossed.note,/crosses the splitting threshold/);
  const regular=build(['104'],eden).profiles[0].projectileAttacks[0];
  assert.deepEqual(regular.damageRange,eden.statRanges.Damage.map(v=>v/2));
});

test('Mucormycosis distinguishes fixed burst and scaling poison even for random baselines',()=>{
  for(const character of [isaac,characters.find(c=>c.id==='9')]) {
    const profile=build(['553'],character).profiles[0];
    assert.equal(profile.projectileAttacks.length,2);
    const [burst,poison]=profile.projectileAttacks;
    assert.match(burst.name,/spore burst/);assert.match(poison.name,/poison/);
    near(burst.damage,5);assert.equal(burst.damageRange,null);
    if(Number.isFinite(profile.stats.Damage))near(poison.damage,profile.stats.Damage);
    else assert.deepEqual(poison.damageRange,character.statRanges.Damage);
  }
  const attacks=build(['553','4']).profiles[0].projectileAttacks;
  near(attacks[0].damage,5);near(attacks[1].damage,3.5*Math.sqrt(1.6)*1.5);
  const damageUnits=build(['643']).profiles[0].projectileAttacks[0].unit;
  assert.match(damageUnits,/per holy laser tick/);
});

test('all new previews match pickup results across the roster without changing shared effects',()=>{
  const original=JSON.stringify({effects,characters,tainted});
  for(const character of [...characters,...tainted])for(const id of ids) {
    const context={abilityState:{}};
    const preview=compareItem(character,[],item(id),context);
    const actual=build([id],character,context);
    assert.equal(preview.supported,true);
    for(const [index,profile] of actual.profiles.entries()) {
      assert.deepEqual(preview.profiles[index].shotsAfter.stats,profile.stats);
      assert.deepEqual(preview.profiles[index].shotsAfter.projectileAttacks,profile.projectileAttacks);
    }
    assert.deepEqual(context,{abilityState:{}});
  }
  assert.equal(JSON.stringify({effects,characters,tainted}),original);
  for(const id of ['132','692','304','562','406','622','58'])assert.equal(itemEffect(item(id)),null);
});

test('unverified weapon and proc combinations remain unknown without losing modeled fixed HUD stats',()=>{
  for(const id of ['118','149','678','155','261','150','553']) {
    const profile=build(['401',id]).profiles[0];
    assert.ok(profile.projectileAttacks.every(attack=>attack.damage===null && attack.damageRange===null));
    assert.ok(profile.projectileAttacks.every(attack=>/not modeled/.test(attack.note)));
  }
  const eye=build(['155','494']).profiles[0];
  assert.equal(eye.shotVariants,undefined);
  assert.match(eye.shotNote,/not modeled/);
  const active=build(['38','643']).profiles[0];
  assert.equal(active.activeAttacks[0].damage,null);
  near(active.stats.Damage,3.5);
});

test('secondary attack saves, removals and paired inventories keep item ownership separate',()=>{
  const run=withInventory({version:1,characterId:'0',itemIds:[]},ids);
  const saved=restore(JSON.stringify(run),characters,items);
  assert.deepEqual(build(saved.itemIds),build(ids));
  for(const id of ids) {
    const dropped=withInventory(saved,ids.filter(other=>other!==id));
    assert.ok(!build(dropped.itemIds).modeled.some(i=>i.id===id));
  }
  assert.deepEqual(build(withInventory(saved,[]).itemIds).profiles[0].projectileAttacks,[]);
  assert.deepEqual(resetTrackedRun(saved).itemIds,[]);
  const brothers=characters.find(c=>c.id==='16');
  const result=calculateBuild(brothers,[item('401')],{brotherInventories:[[item('401')],[item('553')]]});
  near(result.profiles[0].projectileAttacks[0].damage,result.profiles[0].stats.Damage+60);
  assert.equal(result.profiles[1].projectileAttacks.length,2);
  const lazy=tainted.find(c=>c.id==='tainted-8');
  const living={version:1,characterId:lazy.id,itemIds:['401'],activeProfile:0,formItemIds:{0:['401'],1:['553']}};
  const dead=switchInventory(living,1);
  const restored=restore(JSON.stringify(dead),[...characters,...tainted],items);
  assert.deepEqual(restored.formItemIds,living.formItemIds);
  assert.equal(build(restored.itemIds,lazy,{activeProfile:1}).profiles[0].projectileAttacks.length,2);
});
