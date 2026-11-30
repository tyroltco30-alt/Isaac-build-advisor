import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareItem} from './item-comparison.js';
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import items from './data/items.json' with {type:'json'};

const item=id=>items.find(i=>i.id===id);
const compare=(id,inventory,candidate,context={})=>compareItem([...characters,...tainted].find(c=>c.id===id),inventory.map(item),item(candidate),context);
const row=(comparison,stat)=>comparison.profiles[0].rows.find(row=>row.stat===stat);
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);

test('comparison previews nonlinear gains and capped totals without editing inventory or state',()=>{
  const inventory=[item('50')],context={abilityState:{floorHits:6}};
  const snapshot=JSON.stringify({inventory,context,characters});
  const preview=compareItem(characters.find(c=>c.id==='6'),inventory,item('51'),context);
  near(row(preview,'Damage').before,11.191338940966964);
  near(row(preview,'Damage').after,12.45368112010502);
  near(row(preview,'Damage').delta,1.262342179138056);
  assert.equal(JSON.stringify({inventory,context,characters}),snapshot);
  assert.equal(row(compare('0',['1','32','183'],'341'),'Tears').delta,0);
  assert.equal(row(compare('0',['340','590','143'],'70'),'Speed').delta,0);
});

test('unsupported and owned pickups are distinguished from a modeled zero change',()=>{
  const unknown=compare('0',[],'3');
  assert.equal(unknown.supported,false);
  assert.equal(unknown.partial,true);
  assert.equal(compare('0',['3'],'51').partial,true);
  const duplicate=compare('0',['51'],'51');
  assert.equal(duplicate.owned,true);
  assert.ok(duplicate.profiles[0].rows.every(row=>row.delta===0));
  assert.equal(compare('2',[],'46').owned,true);
});

test('comparison preserves random ranges, N/A roles and unmodeled berserk cadence',()=>{
  const eden=row(compare('9',[],'51'),'Damage');
  assert.equal(eden.kind,'range');
  assert.deepEqual(eden.before,[2.5,4.5]);
  assert.equal(eden.delta,undefined);
  const forgotten=compare('tainted-14',[],'345');
  assert.equal(forgotten.profiles[1].rows.find(row=>row.stat==='Damage').kind,'na');
  assert.equal(row(compare('tainted-6',[],'341',{abilityState:{berserkActive:true}}),'Tears').kind,'unmodeled');
  assert.equal(compare('16',[],'51').profiles.length,2);
  assert.equal(compare('16',[],'51').paired,true);
});

test('comparison uses selected Lazarus form and Bethany scaling',()=>{
  const living=compare('tainted-8',[],'51',{activeProfile:0});
  const dead=compare('tainted-8',[],'51',{activeProfile:1});
  assert.equal(dead.profiles.length,1);
  near(row(living,'Damage').before,3.5);
  near(row(dead,'Damage').before,5.25);
  near(row(dead,'Damage').after,7.787008411450446);
  near(row(compare('tainted-15',[],'345'),'Range').delta,1.875);
});
