import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import effects from './data/item-effects.json' with {type:'json'};
import {compareItem} from './item-comparison.js';
import {calculateBuild,restore} from './engine.js';
import {itemControls,initializePickupState,sanitizeItemState} from './item-state.js';
import {withInventory,resetTrackedRun} from './character-abilities.js';

const isaac=characters.find(c=>c.id==='0');
const item=id=>items.find(i=>i.id===id);
const stats=(ids,state={})=>calculateBuild(isaac,ids.map(item),{abilityState:state}).profiles[0].stats;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const rate=t=>30/(17-6*Math.sqrt(1+1.3*t));

test('all eleven reward pickups preview correctly across the roster without mutating rules',()=>{
  const original=JSON.stringify(effects);
  for(const character of [...characters,...tainted])for(const id of ['240','368','477','487','530','549','589','671','673','686','716']) {
    const run=withInventory({version:1,characterId:character.id,itemIds:[]},[id]);
    const result=calculateBuild(character,[item(id)],{abilityState:run.abilityState});
    const preview=compareItem(character,[],item(id));
    for(const [index,profile] of result.profiles.entries())for(const [stat,value] of Object.entries(profile.stats)) {
      assert.ok(value===null||Number.isFinite(value),`${character.name} ${id} ${stat}`);
      const row=preview.profiles[index].rows.find(row=>row.stat===stat);
      if(row.kind==='number')near(row.after,value);
    }
  }
  assert.equal(JSON.stringify(effects),original);
});

test('earned rewards distinguish flat Damage, regular Tears and direct fire rate',()=>{
  for(const [id,damage,tears,range,speed,shot,luck] of [
    ['477',1,.5,2.5,.2,.2,1],['530',1,.5,.5,.2,.2,1],
    ['671',.1,.05,.25,.02,.02,.1],['686',.2,.1,.5,.04,.04,.2],
  ]) {
    const state=Object.fromEntries(['','-Tears','-Range','-Speed','-Shot Speed','-Luck'].map(s=>[`item-0-${id}${s}`,1]));
    const s=stats([id],state);
    near(s.Damage,3.5+damage); near(s.Tears,['671','686'].includes(id)?rate(tears):30/11+tears);
    near(s.Range,6.5+range);near(s.Speed,1+speed);near(s['Shot Speed'],1+shot);near(s.Luck,luck);
  }
  const signed=stats(['240'],{'item-0-240':-1,'item-0-240-Tears':-1,'item-0-240-Speed':-1});
  near(signed.Damage,2.5);near(signed.Tears,30/11-.5);near(signed.Speed,.8);
  assert.equal(stats(['240'],{'item-0-240-Tears':-6}).Tears,null);
});

test('reward removal, restoration and reset respect permanent versus item-stored bonuses',()=>{
  for(const [id,persistent] of [['240',true],['477',true],['530',true],['549',true],['589',true],['487',true],['671',false],['686',false]]) {
    const run={version:1,characterId:'0',itemIds:[id],abilityState:{[`item-0-${id}`]:1}};
    const removed=withInventory(run,[]);
    assert.equal(removed.abilityState[`item-0-${id}`],persistent?1:undefined);
    const saved=restore(JSON.stringify(removed),characters,items);
    assert.deepEqual(saved.abilityState,removed.abilityState);
    assert.equal(itemControls(isaac,[],0,saved.abilityState).some(c=>c.key===`item-0-${id}`),persistent);
    assert.equal(resetTrackedRun(removed).abilityState,undefined);
  }
  near(stats([],{'item-0-477':2}).Damage,5.5);
  near(stats(['477'],{'item-0-477':2}).Damage,5.5);
  near(stats([],{'item-0-671':2}).Damage,3.5);
});

test('floor, room and spending controls use actual rewards rather than generating outcomes',()=>{
  near(stats(['549'],{'item-0-549':3}).Tears,30/11+1.2);
  near(stats(['589'],{'item-0-589':1}).Tears,30/11+1);
  near(stats(['589'],{'item-0-589':3}).Tears,30/11+2);
  near(stats(['368'],{'item-0-368':2}).Tears,60/11);
  near(stats(['487'],{'item-0-487':3,'item-0-487-anemic':true}).Damage,4.1);
  near(stats(['487'],{'item-0-487-anemic':true}).Range,8);
  near(stats(['487','214'],{'item-0-487-anemic':true}).Range,8);
  near(stats(['673'],{'item-0-673':2}).Damage,3.5*Math.sqrt(3.4));
  for(const [coins,damage,range,speed] of [[2,0,0,0],[3,.5,0,0],[6,.5,.25,0],[9,.5,.25,.03],[15,1,.5,.03]]) {
    const s=stats(['716'],{'item-0-716':coins});
    near(s.Damage,3.5*Math.sqrt(1+1.2*damage));near(s.Range,6.5+range);near(s.Speed,1+speed);
  }
});

test('character pickup defaults and shared Luna controls keep reward recipients separate',()=>{
  for(const id of ['10','12','tainted-10','tainted-12'])assert.equal(initializePickupState(id,{},['549'])['item-0-549'],1);
  assert.equal(initializePickupState('0',{},['549'])['item-0-549'],undefined);
  assert.ok(itemControls(isaac,[],1,{},['589']).some(c=>c.key==='item-1-589'));
  near(stats([],{'item-1-477':5}).Damage,3.5);
  assert.equal(sanitizeItemState({'item-0-240':-2.9},'0')['item-0-240'],-2);
});
