import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateBuild, itemEffect, restore} from './engine.js';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import {switchLazarusForm,withInventory} from './character-abilities.js';

const ids=['70','165','255','341','345'];
const item=id=>items.find(i=>i.id===id);
const stats=(inventory,id='0',context={})=>calculateBuild([...characters,...tainted].find(c=>c.id===id),inventory.map(item),context).profiles[0].stats;
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);

test('third batch uses Repentance modifiers rather than mixed-version source values',()=>{
  const expected={'70':{Damage:1,Speed:.2},'165':{Damage:1,'Shot Speed':.23},'255':{Tears:.5,'Shot Speed':.2},'341':{Tears:.7,'Shot Speed':.16},'345':{Damage:1,Range:2.5}};
  for(const id of ids) {
    const effect=itemEffect(item(id));
    assert.deepEqual(effect.modifiers,expected[id]);
    assert.equal(effect.verification.edition,'Repentance');
    assert.equal(effect.verification.checked,'2026-11-02');
    assert.match(effect.verification.source,/^https:\/\/bindingofisaacrebirth\.wiki\.gg\/wiki\//);
    assert.ok(effect.note.length>30);
  }
  // Imported historical descriptions stay intact; the curated registry resolves edition conflicts.
  assert.match(item('70').description,/0\.4 speed/);
  assert.match(item('345').description,/5\.25 range/);
});

test('third batch individual and combined totals match independent formula fixtures',()=>{
  const base=stats([]);
  const expected={'70':{Damage:5.191338940966964,Speed:1.2},'165':{Damage:5.191338940966964,'Shot Speed':1.23},'255':{Tears:3.228284784041691,'Shot Speed':1.2},'341':{Tears:3.445173216943037,'Shot Speed':1.16},'345':{Damage:5.191338940966964,Range:9}};
  for(const id of ids) for(const stat of Object.keys(base)) near(stats([id])[stat],expected[id][stat]??base[stat]);
  near(stats(ids).Damage,7.506663706334525);
  near(stats(ids).Tears,4.054054054054054);
  near(stats(ids).Speed,1.2);
  near(stats(ids)['Shot Speed'],1.59);
  near(stats(ids).Range,9);
  near(stats(ids.filter(id=>id!=='345')).Range,6.5);
  near(stats(ids.filter(id=>id!=='70')).Speed,1);
  near(stats(ids.filter(id=>id!=='165'))['Shot Speed'],1.36);
  near(stats(ids.filter(id=>id!=='255')).Tears,3.445173216943037);
  near(stats(ids.filter(id=>id!=='341')).Tears,3.228284784041691);
});

test('new pickups compose with caps, manual character state and suppressed gains',()=>{
  near(stats([...ids,'183']).Tears,5);
  near(stats([...ids,'183','182']).Tears,30 / (17 - 6 * Math.sqrt(2.95)));
  near(stats(['70','340','590','143']).Speed,2);
  near(stats(['70','340','590','143','90']).Speed,2);
  near(stats(['70','345'],'5',{abilityState:{babylonActive:true}}).Speed,1.73);
  near(stats(['165'],'6',{abilityState:{floorHits:6}}).Damage,11.191338940966964);
  const bethany=stats(ids,'tainted-15');
  near(bethany.Damage,6.504997779750894);
  near(bethany.Tears,3.722358722358722);
  near(bethany.Range,8.375);
  near(bethany.Speed,1.15);
  near(bethany['Shot Speed'],1.4425);
});

test('new pickups restore and remain separate across Lazarus forms without duplicates',()=>{
  const allCharacters=[...characters,...tainted];
  let run=withInventory({version:1,characterId:'tainted-8',itemIds:[]},ids);
  run=switchLazarusForm(run,1);
  run=withInventory(run,['345','345']);
  run=restore(JSON.stringify(run),allCharacters,items);
  assert.deepEqual(run.itemIds,['345']);
  near(stats(run.itemIds,'tainted-8',{activeProfile:1}).Range,9);
  run=switchLazarusForm(run,0);
  assert.deepEqual(run.itemIds,ids);
  assert.deepEqual(stats([...ids,...ids].reverse()),stats(ids));
  assert.equal(calculateBuild(characters[0],ids.map(item)).unsupported.length,0);
});
