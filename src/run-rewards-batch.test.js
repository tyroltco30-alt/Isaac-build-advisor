import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {compareItem} from './item-comparison.js';
import {calculateBuild,restore} from './engine.js';
import {withInventory,resetTrackedRun} from './character-abilities.js';
import {itemControls,sanitizeItemState} from './item-state.js';

const isaac=characters.find(c=>c.id==='0');
const item=id=>items.find(i=>i.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const stats=(ids,state={})=>calculateBuild(isaac,ids.map(item),{abilityState:state}).profiles[0].stats;

test('new run-reward items preview across the roster without changing shared rule data',()=>{
  const original=JSON.stringify(effects);
  for(const character of [...characters,...tainted])for(const id of ['644','654','569','688','154','254','731','440','625','664','678']) {
    const run=withInventory({version:1,characterId:character.id,itemIds:[]},[id]);
    const after=calculateBuild(character,[item(id)],{abilityState:run.abilityState});
    const preview=compareItem(character,[],item(id));
    for(const [index,profile] of after.profiles.entries())for(const [stat,value] of Object.entries(profile.stats)) {
      assert.ok(value===null||Number.isFinite(value));
      const row=preview.profiles[index].rows.find(row=>row.stat===stat);
      if(row.kind==='number')near(row.after,value);
    }
  }
  assert.equal(JSON.stringify(effects),original);
  const brothers=characters.find(c=>c.id==='16');
  const state={'item-1-688':1};
  const build=calculateBuild(brothers,[],{abilityState:state,brotherInventories:[[],[]]});
  near(build.profiles[0].stats.Speed,1.1);near(build.profiles[1].stats.Speed,1.1);
  assert.equal(itemControls(isaac,[],0,state).length,0);
});

test('eye items leave HUD stats unchanged and expose distinct projectile stats and comparison',()=>{
  const build=calculateBuild(isaac,['154','254','731'].map(item));
  const profile=build.profiles[0];
  near(profile.stats.Damage,3.5);
  assert.deepEqual(profile.shotVariants[0].stats,{Damage:6.5,Range:9.25,'Shot Speed':1});
  assert.deepEqual(profile.shotVariants[1].stats,{Damage:4.48,Range:13,'Shot Speed':.7});
  const preview=compareItem(isaac,[],item('154'));
  near(preview.profiles[0].shotsAfter.shotVariants[0].stats.Damage,5.5);
  const unsupported=calculateBuild(isaac,['154','118'].map(item)).profiles[0];
  assert.equal(unsupported.shotVariants,undefined);
  assert.match(unsupported.shotNote,/not modeled/);
  assert.equal(calculateBuild(isaac,[]).profiles[0].shotVariants,undefined);
});

test('Kidney Stone distinguishes charging from its decaying fire-rate barrage',()=>{
  near(stats(['440'],{'item-0-440':6}).Tears,180/11);
  near(stats(['440'],{'item-0-440':2}).Tears,60/11);
  assert.equal(stats(['440'],{'item-0-440':6,'item-0-440-charging':true}).Tears,null);
  near(stats(['440']).Tears,30/11);
});

test('Mega Mush applies before earned flat Damage and overrides beam cadence until inactive',()=>{
  const active={'item-0-625':true,'item-0-477':1};
  near(stats(['625','477'],active).Damage,15);
  near(stats(['625'],active).Range,8.5);
  near(stats(['625'],active).Tears,30/(17+6*1.9));
  near(stats(['625','118'],active).Tears,stats(['625'],active).Tears);
  near(stats(['625','118']).Tears,10/11);
  assert.equal(stats(['625','149'],active).Tears,null);
  assert.equal(stats(['625','149'],active).Damage,null);
});

test('Binge Eater reads held foods, applies negative Speed and retains only fading Damage after removal',()=>{
  const ids=['664','22','23','24','25','26','346','456','707'];
  const s=stats(ids);
  near(s.Damage,6.5);near(s.Speed,.76);near(s.Range,14);near(s['Shot Speed'],1.8);near(s.Luck,3);
  const delay=16-6*Math.sqrt(1+1.3*1.5);
  near(s.Tears,30/(delay+1));
  const extra=stats(['664','22'],{'item-0-664-22':1});
  near(extra.Speed,.94);near(extra.Range,11.5);
  const state={'item-0-664':3.6,'item-0-664-22':1};
  const run=withInventory({version:1,characterId:'0',itemIds:['664','22'],abilityState:state},['22']);
  const dropped=stats(['22'],run.abilityState);
  near(dropped.Damage,3.5*Math.sqrt(1+3.6*1.2));near(dropped.Speed,1);near(dropped.Range,6.5);
  assert.equal(itemControls(isaac,[item('22')],0,state).length,1);
  near(stats(['664']).Damage,3.5);
});

test('C Section uses rounded charge frames and its cap, preserves beam overrides and cancels Polyphemus penalty',()=>{
  near(stats(['678']).Tears,30/31);
  near(stats(['678','169']).Damage,8.5);
  near(stats(['678','169']).Tears,30/31);
  near(stats(['678','118']).Tears,10/11);
  assert.equal(stats(['678','229']).Tears,null);
  const s=stats(['678','368'],{'item-0-368':2});
  near(s.Tears,30/(Math.ceil((30/(60/11)-1)*3)+1));
  assert.ok(stats(['678','330','368'],{'item-0-368':2}).Tears<=15);
});

test('Consolation Prize uses the actual flat reward and survives removal',()=>{
  const state={'item-0-644':1,'item-0-644-Tears':1,'item-0-644-Speed':1,'item-0-644-Range':1};
  const result=stats(['644'],state);
  near(result.Damage,4.5);near(result.Tears,30/11+.5);near(result.Speed,1.2);near(result.Range,9);
  assert.deepEqual(stats([],state),result);
  near(stats(['644','7'],{'item-0-644':1}).Damage,3.5*Math.sqrt(2.2)+1);
});

test('False PHD counts normal and horse rewards as regular Damage and loses them on removal',()=>{
  const state={'item-0-654':2,'item-0-654-horse':1};
  near(stats(['654'],state).Damage,3.5*Math.sqrt(1+2.4*1.2));
  const run=withInventory({version:1,characterId:'0',itemIds:['654'],abilityState:state},[]);
  assert.deepEqual(run.abilityState,{});
  near(stats([],state).Damage,3.5);
});

test('Blood Oath uses full-heart equivalents, quadratic regular Damage and floor-persistent rewards',()=>{
  const state={'item-0-569':2.5};
  const result=stats(['569'],state);
  near(result.Damage,3.5*Math.sqrt(1+.15*2.5**2*1.2));near(result.Speed,1.25);
  assert.deepEqual(stats([],state),result);
  assert.equal(sanitizeItemState({'item-0-569':99},'0')['item-0-569'],12);
  near(stats(['569'],{'item-0-569':0}).Damage,3.5);
});

test('consumed Inner Child and earned Redemption remain editable after removal and restore',()=>{
  for(const id of ['688','673','644','569']) {
    const run=withInventory({version:1,characterId:'0',itemIds:[id],abilityState:{[`item-0-${id}`]:1}},[]);
    const restored=restore(JSON.stringify(run),characters,items);
    assert.equal(restored.abilityState[`item-0-${id}`],1);
    assert.ok(itemControls(isaac,[],0,restored.abilityState).some(c=>c.key===`item-0-${id}`));
    assert.equal(resetTrackedRun(restored).abilityState,undefined);
  }
  near(stats([],{'item-0-688':1}).Speed,1.2);
  near(stats([],{'item-0-673':1}).Damage,3.5*Math.sqrt(2.2));
  near(stats(['688']).Speed,1);
});
