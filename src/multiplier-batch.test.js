import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import {calculateBuild} from './engine.js';
import {compareItem} from './item-comparison.js';

const item = id => items.find(entry => entry.id === id);
const isaac = characters.find(entry => entry.id === '0');
const stats = ids => calculateBuild(isaac, ids.map(item)).profiles[0].stats;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

test('milk overrides, multishot cancellation and shared damage multipliers recompute after removal', () => {
  assert.deepEqual(stats(['330', '561']), stats(['561']));
  near(stats(['330']).Damage, 0.7);
  near(stats(['330', '222']).Tears, (30 / 11 + 1) * 5.5);
  near(stats(['2', '153']).Tears, 30 / 11 * 0.42);
  near(stats(['2', '153', '245']).Tears, 30 / 11);
  near(stats(['12', '4']).Damage, 3.5 * Math.sqrt(1 + 0.8 * 1.2) * 1.5);
  near(stats(['12']).Damage, 3.5 * Math.sqrt(1.36) * 1.5);
});

test('range, shot speed and damage modifiers apply in the documented stages', () => {
  near(stats(['5']).Range, 14.5);
  near(stats(['5']).Luck, -1);
  near(stats(['5'])['Shot Speed'], 1.6);
  near(stats(['6']).Range, 4);
  near(stats(['6', '29']).Range, 6);
  near(stats(['120', '51']).Damage, 3.5 * Math.sqrt(2.08) - 0.4);
  near(stats(['120', '513']).Damage, 3.2);
  near(stats(['310']).Damage, 7);
  near(stats(['310'])['Shot Speed'], 0.6);
  near(stats(['439']).Luck, 1);
});

test('all eleven multiplier batch previews match resulting builds without changing inventory', () => {
  const inventory = [item('51'), item('222')];
  const snapshot = JSON.stringify(inventory);
  for (const id of ['2','5','6','12','120','152','153','310','330','439','561']) {
    const preview = compareItem(isaac, inventory, item(id));
    const after = calculateBuild(isaac, [...inventory, item(id)]).profiles[0].stats;
    assert.ok(preview.supported);
    for (const row of preview.profiles[0].rows) near(row.after, after[row.stat]);
  }
  assert.equal(JSON.stringify(inventory), snapshot);
});
