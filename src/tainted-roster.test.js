import {test} from 'node:test';
import assert from 'node:assert/strict';
import originals from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import items from './data/items.json' with {type:'json'};
import {flipRoster} from './roster.js';
import {calculateBuild, restore} from './engine.js';

test('all 17 original characters have distinct tainted counterparts and round-trip without losing selection',()=>{
  assert.equal(tainted.length,17);
  assert.equal(new Set([...originals,...tainted].map(c=>c.id)).size,34);
  for(const c of originals) {
    const next=flipRoster(c.id,originals,tainted);
    assert.equal(next.roster,'tainted');
    assert.equal(tainted.find(t=>t.id===next.selectedId).originalId,c.id);
    assert.deepEqual(flipRoster(next.selectedId,originals,tainted),{roster:'original',selectedId:c.id});
  }
  assert.deepEqual(flipRoster('invalid',originals,tainted),{roster:'tainted',selectedId:tainted[0].id});
});

test('tainted profiles have dated provenance, real catalog equipment and six explicit stat fields',()=>{
  for(const c of tainted) {
    assert.equal(c.verification.checked,'2026-10-30');
    assert.equal(c.verification.edition,'Repentance (not Repentance+)');
    assert.ok(c.wikiSources.every(s=>s.url.startsWith('https://bindingofisaacrebirth.wiki.gg/wiki/')));
    assert.ok(c.startingHealth && c.startingPickups && c.specialAbilities && c.equipmentNote);
    assert.ok(c.notes.length && c.statNotes.length);
    assert.equal(Object.keys(c.startingStats).length,6);
    for(const name of c.startingItems) assert.ok(items.some(i=>i.name===name),name);
    assert.equal(c.previewOnly,false);
  }
});

test('tainted baselines do not inherit normal-character bonuses or attack equipment',()=>{
  const cain=tainted.find(c=>c.originalId==='2');
  assert.equal(cain.startingStats.Damage,4.2);
  assert.equal(cain.startingStats.Range,4.5);
  assert.equal(cain.startingStats.Luck,0);
  assert.deepEqual(cain.startingItems,['Bag of Crafting']);
  assert.equal(tainted.find(c=>c.originalId==='3').startingStats.Damage,3.5);
  assert.equal(tainted.find(c=>c.originalId==='10').startingStats.Damage,4.55);
  assert.deepEqual(tainted.find(c=>c.originalId==='11').startingItems,[]);
  assert.deepEqual(tainted.find(c=>c.originalId==='6').startingItems,[]);
  assert.equal(tainted.find(c=>c.originalId==='12').startingStats.Luck,-2);
});

test('random and paired profiles preserve their different roles',()=>{
  const eden=tainted.find(c=>c.originalId==='9');
  assert.ok(Object.values(eden.startingStats).every(v=>v===null));
  for(const range of Object.values(eden.statRanges)) assert.ok(range[0]<range[1]);
  const laz=tainted.find(c=>c.originalId==='8');
  assert.equal(laz.statProfiles[0].stats.Damage,3.5);
  assert.equal(laz.statProfiles[1].stats.Damage,5.25);
  assert.equal(laz.statProfiles[1].stats.Luck,-2);
  const forgotten=tainted.find(c=>c.originalId==='14');
  assert.equal(forgotten.statProfiles[0].stats.Speed,null);
  assert.equal(forgotten.statProfiles[1].stats.Damage,null);
  assert.equal(forgotten.statProfiles[1].stats.Speed,1);
  assert.ok(forgotten.statProfiles[1].notApplicableStats.includes('Damage'));
});

test('every tainted character can calculate estimates and restore a tracked run',()=>{
  for(const c of tainted) {
    const build=calculateBuild(c,[items.find(i=>i.id==='51')]);
    assert.ok(build.profiles.length>0);
    assert.ok(build.trackingNote);
    for(const profile of build.profiles) assert.ok(Object.values(profile.stats).every(v=>v===null || Number.isFinite(v)));
    const saved=restore(JSON.stringify({version:1,characterId:c.id,itemIds:['51']}),[...originals,...tainted],items);
    assert.equal(saved.characterId,c.id);
    assert.deepEqual(saved.itemIds,['51']);
  }
  const prior={version:1,characterId:'0',itemIds:['51','90']};
  assert.deepEqual(restore(JSON.stringify(prior),originals,items),prior);
  assert.equal(calculateBuild(originals[0],[]).profiles[0].stats.Damage,3.5);
});
