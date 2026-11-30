import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateBuild,itemEffect,restore} from './engine.js';
import {compareItem} from './item-comparison.js';
import {buildInsights} from './build-insights.js';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
const expected={
 '7':{Damage:1},'14':{Speed:.3,Range:2.5},'29':{Range:2.5},'30':{Range:2.5},'31':{Range:3.75},'71':{Speed:.3,Range:2.5},
 '79':{Damage:1,Speed:.2},'80':{Damage:.5,Tears:.7},'101':{Damage:.3,Tears:.2,Range:1.5,Speed:.3},'110':{Range:1.5},
 '138':{Damage:.3},'176':{'Shot Speed':.16},'189':{Damage:.3,Tears:.2,Speed:.2,Range:2.5},'193':{Damage:.3},
 '194':{'Shot Speed':.16},'197':{Damage:.5,Range:1.5},'253':{Luck:1},'339':{Range:2.5,'Shot Speed':.16},
 '342':{Tears:.7,'Shot Speed':-.16},'355':{Range:2.5,Luck:1},'370':{Tears:.7,Range:2.5},'438':{Tears:.75},
 '455':{Range:2.5},'547':{Tears:.7},'659':{Range:2.5}
};
const ids=Object.keys(expected),item=id=>items.find(item=>item.id===id),isaac=characters[0];
const stats=(ids,character=isaac,context={})=>calculateBuild(character,ids.map(item),context).profiles[0].stats;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
// Independent documented equations, deliberately do not use the engine's fireRate helper.
const isaacFixture=modifiers=>({Damage:3.5*Math.sqrt(1+1.2*(modifiers.Damage||0)),Tears:30/(17-6*Math.sqrt(1+1.3*Math.min(1.816239316239316,modifiers.Tears||0))),Range:6.5+(modifiers.Range||0),Speed:Math.min(2,1+(modifiers.Speed||0)),'Shot Speed':Math.max(.6,1+(modifiers['Shot Speed']||0)),Luck:modifiers.Luck||0});
const sum=ids=>ids.reduce((result,id)=>{for(const [stat,value] of Object.entries(expected[id]))result[stat]=(result[stat]||0)+value;return result;},{});

test('25 fourth-batch entries have edition-specific effects, sources and omissions',()=>{
 assert.equal(ids.length,25);
 for(const id of ids){const effect=itemEffect(item(id));assert.deepEqual(effect.modifiers,expected[id]);assert.equal(effect.verification.edition,'Repentance');assert.equal(effect.verification.checked,'2026-11-02');assert.match(effect.verification.source,/^https:\/\/bindingofisaacrebirth\.wiki\.gg\/wiki\//);assert.ok(effect.note.length>50);}
 assert.equal(itemEffect(item('455')).modifiers.Luck,undefined);
 assert.equal(itemEffect(item('669')),null); // Conflicting Shot Speed sources remain unresolved.
});

test('every new item and every batch removal matches independent six-stat fixtures',()=>{
 for(const inventory of [...ids.map(id=>[id]),ids,...ids.map(id=>ids.filter(other=>other!==id))]){
  const result=stats(inventory),fixture=isaacFixture(sum(inventory));
  for(const stat of Object.keys(fixture))near(result[stat],fixture[stat]);
 }
 assert.equal(calculateBuild(isaac,ids.map(item)).unsupported.length,0);
});

test('penalties and caps recompute from raw modifiers, including after item removal',()=>{
 near(stats(['342','182'])['Shot Speed'],.6);
 near(stats(['342','182','194'])['Shot Speed'],.75);
 near(stats(['342','182','194','339'])['Shot Speed'],.91);
 near(stats(['438','547','80']).Tears,5);
 near(stats(['438','547','80','182']).Tears,30/(17-6*Math.sqrt(1+1.3*1.75)));
 near(stats(['14','71','101','189','79']).Speed,2);
 near(stats(['14','71','101','189','79','90']).Speed,2);
 near(stats(['14','71','101','189','90']).Speed,1.9);
});

test('new modifiers compose with damage stages, manual effects and Bethany scaling',()=>{
 near(stats(['7','79','4','182']).Damage,(3.5*Math.sqrt(4)*2.3+1)*1.5);
 const samson=characters.find(c=>c.id==='6');
 near(stats(['7','79'],samson,{abilityState:{floorHits:6}}).Damage,3.5*Math.sqrt(3.4)+6);
 const bethany=tainted.find(c=>c.id==='tainted-15');
 const result=stats(['101','355','342'],bethany);
 near(result.Range,9.5);near(result.Speed,1.225);near(result.Luck,1);near(result['Shot Speed'],.84);
 near(result.Damage,3.5+.75*(3.5*Math.sqrt(1.36)-3.5));
});

test('expanded coverage flows into saved runs, comparison and insights without mutation',()=>{
 const snapshot=JSON.stringify({items,characters,tainted});
 const restored=restore(JSON.stringify({version:1,characterId:'0',itemIds:[...ids,...ids]}),characters,items);
 assert.deepEqual(restored.itemIds,ids);
 assert.deepEqual(stats(ids.slice().reverse()),stats(ids));
 const preview=compareItem(isaac,[],item('342'));
 near(preview.profiles[0].rows.find(row=>row.stat==='Shot Speed').delta,-.16);
 assert.ok(buildInsights(isaac,[item('342')]).tradeoffs.some(text=>text.includes('Shot Speed')));
 const dead=tainted.find(c=>c.id==='tainted-8');
 near(stats(['31','455'],dead,{activeProfile:1}).Range,12.75);
 assert.equal(JSON.stringify({items,characters,tainted}),snapshot);
});
