import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import {calculateBuild, restore} from './engine.js';
import {itemControls, itemStateKey} from './item-state.js';

const item = id => items.find(entry => entry.id === id);
const isaac = characters.find(entry => entry.id === '0');
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
const build = (ids, abilityState={}, character=isaac, context={}) =>
  calculateBuild(character, ids.map(item), {...context, abilityState});

test('temporary effects apply only while active and use the correct edition values', () => {
  near(build(['83']).profiles[0].stats.Damage, 3.5);
  const nail = build(['83'], {[itemStateKey('83')]:1}).profiles[0].stats;
  near(nail.Damage, 3.5 * Math.sqrt(3.4));
  near(nail.Speed, 0.82);
  near(build(['83'], {[itemStateKey('83')]:2}).profiles[0].stats.Speed, 0.82);
  near(build(['83'], {[itemStateKey('83')]:2}).profiles[0].stats.Damage, 3.5 * Math.sqrt(5.8));
  near(build(['126'], {[itemStateKey('126')]:2}).profiles[0].stats.Damage, 3.5 * Math.sqrt(3.88));
  near(build(['192'], {[itemStateKey('192')]:true}).profiles[0].stats.Range, 9.5);
  near(build(['655'], {[itemStateKey('655')]:true}).profiles[0].stats.Speed, 1.5);
  for (const id of ['77','298']) {
    const result = build([id], {[itemStateKey(id)]:true}).profiles[0];
    near(result.stats.Speed, 1.28);
    assert.equal(result.stats.Tears, null);
    assert.deepEqual(result.unmodeledStats, ['Tears']);
  }
});

test('coin count honors Deep Pockets and inactive or removed items grant no bonus', () => {
  const state = {[itemStateKey('109')]:999};
  near(build(['109'], state).profiles[0].stats.Damage, 3.5 * Math.sqrt(1 + 3.96 * 1.2));
  near(build(['109','416'], state).profiles[0].stats.Damage, 3.5 * Math.sqrt(1 + 39.96 * 1.2));
  near(build([], state).profiles[0].stats.Damage, 3.5);
});

test('starting equipment gets controls and conditional effects without double-counting Eve', () => {
  const judas = characters.find(entry => entry.id === '3');
  assert.ok(itemControls(judas, []).some(control => control.key === itemStateKey('34')));
  near(build([], {[itemStateKey('34')]:1}, judas).profiles[0].stats.Damage, 3.5 * 1.35 * Math.sqrt(3.4));
  const eve = characters.find(entry => entry.id === '5');
  assert.ok(!itemControls(eve, []).some(control => control.key === itemStateKey('122')));
  near(build([], {babylonActive:true}, eve).profiles[0].stats.Speed, 1.53);
});

test('conditional states survive saves and remain independent for Jacob and Esau and Lazarus forms', () => {
  const state = {[itemStateKey('83',1)]:1};
  const saved = restore(JSON.stringify({version:1,characterId:'16',itemIds:[],activeProfile:0,
    formItemIds:{0:['83'],1:['83']},abilityState:state}), [...characters,...tainted], items);
  assert.equal(saved.abilityState[itemStateKey('83',1)], 1);
  const brothers = characters.find(entry => entry.id === '16');
  const result = build([], saved.abilityState, brothers, {brotherInventories:[[item('83')],[item('83')]]});
  near(result.profiles[0].stats.Damage, 2.75);
  near(result.profiles[1].stats.Damage, 3.5 * Math.sqrt(3.4) + 0.25);
  near(result.profiles[0].stats.Speed, 0.91);
  const lazarus = tainted.find(entry => entry.id === 'tainted-8');
  assert.notEqual(build(['83'],state,lazarus,{activeProfile:1}).profiles[0].stats.Damage,
    build(['83'],{},lazarus,{activeProfile:1}).profiles[0].stats.Damage);
});
