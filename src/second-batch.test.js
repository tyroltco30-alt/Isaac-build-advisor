import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateBuild, itemEffect, restore} from './engine.js';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};

const ids = ['72','340','343','381','590'];
const item = id => items.find(i => i.id === id);
const isaac = characters.find(c => c.name === 'Isaac');
const stats = (inventory, c = isaac) => calculateBuild(c,inventory.map(item)).profiles[0].stats;
const near = (actual, expected) => assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);

test('second batch records sourced Repentance modifiers and explicit omissions', () => {
  const expected = {'72':{Tears:.5},'340':{Speed:.3},'343':{Luck:1},'381':{Tears:.7},'590':{Speed:.4}};
  for (const id of ids) {
    const effect = itemEffect(item(id));
    assert.deepEqual(effect.modifiers,expected[id]);
    assert.equal(effect.verification.edition,'Repentance');
    assert.equal(effect.verification.checked,'2026-10-21');
    assert.match(effect.verification.source,/^https:\/\/bindingofisaacrebirth\.wiki\.gg\/wiki\//);
    assert.ok(effect.note.length>20);
  }
});

test('second batch individually changes only the documented displayed stats', () => {
  const baseline = stats([]);
  const expected = {'72':{Tears:3.228284784041691},'340':{Speed:1.3},'343':{Luck:1},
    '381':{Tears:3.445173216943037},'590':{Speed:1.4}};
  // Tears fixtures independently evaluated from wiki fractional-delay equations,
  // not by calling the engine's fireRate helper.
  for (const id of ids) {
    const actual = stats([id]);
    for (const stat of Object.keys(baseline)) near(actual[stat],expected[id][stat] ?? baseline[stat]);
  }
});

test('second batch combines with prior items and removing each effect recalculates', () => {
  const combined = stats(ids);
  near(combined.Tears,4.054054054054054);
  near(combined.Speed,1.7);
  assert.equal(combined.Luck,1);
  assert.equal(combined.Damage,3.5);
  near(stats(ids.filter(id => id !== '72')).Tears,3.445173216943037);
  near(stats(ids.filter(id => id !== '381')).Tears,3.228284784041691);
  near(stats(ids.filter(id => id !== '340')).Speed,1.4);
  near(stats(ids.filter(id => id !== '590')).Speed,1.3);
  assert.equal(stats(ids.filter(id => id !== '343')).Luck,0);
  const mixed = stats([...ids,'50','183','143','632']);
  near(mixed.Damage,5.191338940966964);
  near(mixed.Tears,5);
  near(mixed.Speed,2);
  near(mixed['Shot Speed'],1.36);
  assert.equal(mixed.Luck,3);
});

test('real-item caps are reevaluated after removal rather than losing excess modifiers', () => {
  near(stats(['72','381','1']).Tears,5);
  near(stats(['72','381']).Tears,4.054054054054054);
  near(stats(['72','381','182']).Tears,3.5585981788251186);
  near(stats(['340','590','143','27']).Speed,2);
  near(stats(['340','590','143','27','90']).Speed,2);
  near(stats(['340','590','143','90']).Speed,1.8);
});

test('existing character bonuses, persistence and deduplication apply to new items', () => {
  const cain = characters.find(c => c.name === 'Cain');
  assert.equal(stats(['343'],cain).Luck,2);
  near(stats(['340','590'],cain).Speed,2);
  const saved = restore(JSON.stringify({version:1,characterId:isaac.id,itemIds:[...ids,...ids]}),characters,items);
  assert.deepEqual(saved.itemIds,ids);
  assert.deepEqual(stats(saved.itemIds),stats(ids));
  assert.deepEqual(stats([...ids].reverse()),stats(ids));
  assert.deepEqual(stats([...ids,...ids]),stats(ids));
  assert.equal(calculateBuild(isaac,ids.map(item)).unsupported.length,0);
});
