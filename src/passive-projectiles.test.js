import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {calculateBuild,restore,itemEffect} from './engine.js';
import {compareItem} from './item-comparison.js';
import {withInventory,switchInventory,resetTrackedRun} from './character-abilities.js';
import {itemControls,sanitizeItemState} from './item-state.js';
import {buildInsights} from './build-insights.js';

const ids=['669','155','150','496','502','374','506','452','540','533','261'];
const isaac=characters.find(c=>c.id==='0');
const item=id=>items.find(i=>i.id===id);
const build=(ids,state={},character=isaac,context={})=>calculateBuild(character,ids.map(item),{...context,abilityState:state});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test('Sausage uses curated six-stat values and regular formulas rather than conflicting summary text',()=>{
  assert.deepEqual(effects['669'].modifiers,{Damage:.5,Tears:.5,Range:2.5,Speed:.2,'Shot Speed':.16,Luck:1});
  const stats=build(['669']).profiles[0].stats;
  near(stats.Damage,3.5*Math.sqrt(1.6));
  near(stats.Tears,30/(17-6*Math.sqrt(1.65)));
  near(stats.Speed,1.2);near(stats.Range,9);near(stats['Shot Speed'],1.16);near(stats.Luck,1);
  const bethany=tainted.find(c=>c.id==='tainted-15');
  const suppressed=build(['669'],{},bethany).profiles[0].stats;
  near(suppressed.Speed,1.15);near(suppressed['Shot Speed'],1.12);near(suppressed.Range,8.375);
  near(suppressed.Luck,1);
  for(const id of ids) {
    assert.equal(effects[id].verification.edition,'Repentance');
    assert.ok(effects[id].note.length>30);
    assert.ok(effects[id].verification.source.startsWith('https://'));
  }
});

test('passive proc fixtures stay separate from HUD and distinguish tear, splash, boss and beam hits',()=>{
  const fixture={'150':11.2,'496':10.5,'502':7,'374':10.5,'506':7,'452':28.5,'540':.875,'533':1.155};
  const baseline=build([]).profiles[0].stats;
  for(const [id,expected] of Object.entries(fixture)) {
    const result=build([id]).profiles[0];
    assert.deepEqual(result.stats,baseline);
    near(result.projectileAttacks[0].damage,expected);
    assert.equal(result.projectileAttacks[0].damageRange,null);
    const powered=build([id,'4']).profiles[0];
    const damage=3.5*Math.sqrt(1.6)*1.5;
    near(powered.projectileAttacks[0].damage,id==='452'?damage+25:damage*(expected/3.5));
  }
  assert.match(build(['496']).profiles[0].projectileAttacks[0].unit,/boss/);
  assert.match(build(['533']).profiles[0].projectileAttacks[0].unit,/tick/);
  assert.match(build(['506']).profiles[0].projectileAttacks[0].note,/Stationary/);
  const insight=buildInsights(isaac,[item('150')]);
  assert.deepEqual(insight.gains,[]);
  assert.ok(insight.limits.some(note=>note.includes('unchanged HUD stats do not mean an item has no benefit')));
  const eden=characters.find(c=>c.id==='9');
  const random=build(['150'],{},eden).profiles[0].projectileAttacks[0];
  assert.equal(random.damage,null);
  assert.deepEqual(random.damageRange,eden.statRanges.Damage.map(v=>v*3.2));
});

test('Proptosis separates regular Damage from manual 48-frame projectile decay and sanitizes controls',()=>{
  const damage=3.5*Math.sqrt(1.6);
  for(const [frames,multiplier] of [[0,3],[16,2],[32,1],[48,0]]) {
    const profile=build(['261'],{'item-0-261':frames}).profiles[0];
    near(profile.stats.Damage,damage);
    near(profile.projectileAttacks[0].damage,damage*multiplier);
    near(profile.stats.Range,6.5);
  }
  assert.deepEqual(sanitizeItemState({'item-0-261':-10,'item-1-261':100}),{'item-0-261':0,'item-1-261':48});
  assert.equal(sanitizeItemState({'item-0-261':16.9})['item-0-261'],16);
  assert.equal(sanitizeItemState({'item-0-261':NaN})['item-0-261'],0);
  const control=itemControls(isaac,[item('261')])[0];
  assert.equal(control.key,'item-0-261');assert.equal(control.max,48);assert.equal(control.default,0);
  assert.match(control.label,/frames/);
});

test('Peeper exposes Repentance left-eye damage without familiar damage or guessed combined shots',()=>{
  const profile=build(['155']).profiles[0];
  near(profile.stats.Damage,3.5);
  near(profile.shotVariants[0].stats.Damage,4.725);
  near(profile.shotVariants[1].stats.Damage,3.5);
  const combined=build(['155','154']).profiles[0];
  assert.equal(combined.shotVariants,undefined);
  assert.match(combined.shotNote,/not modeled/);
  for(const id of ['118','69','533','261']) {
    const next=build(['155',id]).profiles[0];
    assert.equal(next.shotVariants,undefined);
    assert.match(next.shotNote,/not modeled/);
  }
});

test('projectile combinations and replacement weapons expose unknowns instead of false stacked damage',()=>{
  for(const id of ['118','149','678','69','132','155','731','619']) {
    const profile=build(['150',id]).profiles[0];
    assert.equal(profile.projectileAttacks[0].damage,null);
    assert.equal(profile.projectileAttacks[0].damageRange,null);
    assert.match(profile.projectileAttacks[0].note,/not modeled/);
  }
  for(const attack of build(['150','374']).profiles[0].projectileAttacks)assert.equal(attack.damage,null);
  const active=build(['150','38','35']).profiles[0].activeAttacks;
  assert.equal(active.find(a=>a.name==="Tammy's Head").damage,null);
  near(active.find(a=>a.name==='The Necronomicon').damage,40);
});

test('eleven passive previews agree with pickups for all characters and do not mutate state or rules',()=>{
  const original=JSON.stringify({effects,characters,tainted});
  for(const character of [...characters,...tainted])for(const id of ids) {
    const state={'item-0-261':16};
    const preview=compareItem(character,[],item(id),{abilityState:state});
    const actual=build([id],state,character);
    assert.equal(preview.supported,true);
    for(const [index,profile] of actual.profiles.entries()) {
      assert.deepEqual(preview.profiles[index].shotsAfter.stats,profile.stats);
      assert.deepEqual(preview.profiles[index].shotsAfter.projectileAttacks,profile.projectileAttacks);
      assert.deepEqual(preview.profiles[index].shotsAfter.shotVariants,profile.shotVariants);
    }
    assert.deepEqual(state,{'item-0-261':16});
  }
  assert.equal(JSON.stringify({effects,characters,tainted}),original);
  for(const id of ['406','284','283','622','490','58','21'])assert.equal(itemEffect(item(id)),null);
  // Eden's Blessing already models its immediate Tears stat only.
  assert.ok(itemEffect(item('381')));
});

test('passive saves, removals, reset and paired inventories preserve recipient-specific projectile state',()=>{
  const run=withInventory({version:1,characterId:'0',itemIds:[],abilityState:{'item-0-261':32}},['669','261']);
  const saved=restore(JSON.stringify(run),characters,items);
  assert.deepEqual(build(saved.itemIds,saved.abilityState),build(run.itemIds,run.abilityState));
  const removed=withInventory(saved,['669']);
  assert.equal(removed.abilityState['item-0-261'],undefined);
  assert.deepEqual(build(removed.itemIds,removed.abilityState).profiles[0].projectileAttacks,[]);
  const reacquired=withInventory(removed,['669','261']);
  near(build(reacquired.itemIds,reacquired.abilityState).profiles[0].projectileAttacks[0].damage,3.5*Math.sqrt(2.2)*3);
  assert.deepEqual(resetTrackedRun(saved).itemIds,[]);
  const lazy=tainted.find(c=>c.id==='tainted-8');
  const living={version:1,characterId:lazy.id,activeProfile:0,itemIds:['261'],formItemIds:{0:['261'],1:['261']},abilityState:{'item-0-261':0,'item-1-261':48}};
  const dead=switchInventory(living,1);
  near(build(dead.itemIds,dead.abilityState,lazy,{activeProfile:1}).profiles[0].projectileAttacks[0].damage,0);
  assert.ok(build(living.itemIds,living.abilityState,lazy,{activeProfile:0}).profiles[0].projectileAttacks[0].damage>0);
  const brothers=characters.find(c=>c.id==='16');
  const inventories=[['669','261'].map(item),['150'].map(item)];
  const result=calculateBuild(brothers,inventories[0],{brotherInventories:inventories,abilityState:{'item-0-261':48}});
  near(result.profiles[0].stats.Speed,1.1);near(result.profiles[1].stats.Speed,1.1);
  near(result.profiles[0].projectileAttacks[0].damage,0);
  near(result.profiles[1].projectileAttacks[0].damage,result.profiles[1].stats.Damage*3.2);
});
