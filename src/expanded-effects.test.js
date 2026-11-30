import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateBuild, itemEffect} from './engine.js';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};

const item = id => items.find(i => i.id === id);
const isaac = characters[0];
const stats = (ids, character = isaac) => calculateBuild(character, ids.map(item)).profiles[0].stats;
const near = (actual,expected) => assert.ok(Math.abs(actual-expected)<1e-9, `${actual} != ${expected}`);

test('five sourced effects have the documented modifier values and edition', () => {
  const expected = {'50':{Damage:1},'196':{Tears:.4},'143':{Speed:.3,'Shot Speed':.2},
    '183':{Tears:.7,'Shot Speed':.16},'632':{Luck:2}};
  for (const [id,modifiers] of Object.entries(expected)) {
    const effect = itemEffect(item(id));
    assert.deepEqual(effect.modifiers,modifiers);
    assert.equal(effect.verification.edition,'Repentance');
    assert.ok(effect.verification.source.startsWith('https://bindingofisaacrebirth.wiki.gg/wiki/'));
    assert.ok(effect.note);
  }
});

test('individual effects use internal Tears and nonlinear regular damage', () => {
  near(stats(['50']).Damage,5.191338940966964);
  // Independent expected values from the documented fractional-delay formula.
  near(stats(['196']).Tears,3.1241203009513536);
  near(stats(['183']).Tears,3.445173216943037);
  near(stats(['183'])['Shot Speed'],1.16);
  near(stats(['143']).Speed,1.3);
  near(stats(['143'])['Shot Speed'],1.2);
  assert.equal(stats(['632']).Luck,2);
  assert.equal(stats(['632']).Damage,3.5);
});

test('combined effects accumulate before formulas, and removing each item recomputes', () => {
  const ids = ['50','196','143','183','632'];
  const result = stats(ids);
  near(result.Damage,5.191338940966964);
  near(result.Tears,3.9231452502290494);
  near(result.Speed,1.3);
  near(result['Shot Speed'],1.36);
  assert.equal(result.Luck,2);
  for (const id of ids) {
    const remaining = ids.filter(i => i !== id);
    const onceRemoved = [...ids];
    onceRemoved.splice(onceRemoved.indexOf(id),1);
    assert.deepEqual(stats(onceRemoved),stats(remaining));
  }
  near(stats(ids.filter(id => id !== '50')).Damage,3.5);
  near(stats(ids.filter(id => id !== '143')).Speed,1);
  near(stats(ids.filter(id => id !== '183'))['Shot Speed'],1.2);
  near(stats(ids.filter(id => id !== '183')).Tears,3.1241203009513536);
  near(stats(ids.filter(id => id !== '196')).Tears,3.445173216943037);
  assert.equal(stats(ids.filter(id => id !== '632')).Luck,0);
  assert.deepEqual(stats([]),calculateBuild(isaac,[]).profiles[0].stats);
});

test('new effects compose with legacy multipliers and character multipliers', () => {
  near(stats(['50','51']).Damage,6.453681120105021);
  near(stats(['50'],characters.find(c => c.name === 'Cain')).Damage,6.229606729160357);
  near(stats(['50'],characters.find(c => c.name === 'Judas')).Damage,7.008307570305402);
  near(stats(['50','182']).Damage,12.940079564224016);
  near(stats(['50','4']).Damage,8.784930278607794);
});

test('permutations, duplicates and immutable inputs retain the same build', () => {
  const ids = ['50','196','143','183','632','182','4'];
  const snapshot = JSON.stringify({isaac,items});
  const expected = stats(ids);
  for (let n=0;n<ids.length;n++) assert.deepEqual(stats([...ids.slice(n),...ids.slice(0,n)]),expected);
  assert.deepEqual(stats([...ids].reverse()),expected);
  assert.deepEqual(stats([...ids,...ids]),expected);
  assert.equal(JSON.stringify({isaac,items}),snapshot);
});

test('regular Tears and Speed cap after additions; penalties use the uncapped sum', () => {
  near(stats(['196','183','1','32']).Tears,5);
  const penalty = {id:'penalty',name:'Test penalty',modifiers:{Tears:-1}};
  const cappedItems = ['196','183','1','32'].map(item);
  const result = calculateBuild(isaac,[...cappedItems,penalty]).profiles[0].stats;
  assert.ok(result.Tears < 5 && result.Tears > 4);
  near(stats(['143','27','28']).Speed,1.9);
  near(stats(['143','27','28','82']).Speed,2);

});

test('omitted secondary effects remain visible while unsupported items remain unsupported', () => {
  assert.match(itemEffect(item('196')).note,/health changes are not simulated/);
  assert.match(itemEffect(item('632')).note,/Repentance\+/);
  const result = calculateBuild(isaac,[item('196'),item('3')]);
  assert.deepEqual(result.unsupported.map(i=>i.id),['3']);
  assert.deepEqual(result.modeled.map(i=>i.id),['196']);
});
