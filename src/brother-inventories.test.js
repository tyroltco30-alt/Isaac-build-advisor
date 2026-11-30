import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateBuild, restore} from './engine.js';
import {switchInventory, withInventory, resetTrackedRun} from './character-abilities.js';
import {compareItem} from './item-comparison.js';
import characters from './data/characters.json' with {type:'json'};
import items from './data/items.json' with {type:'json'};

const brothers = characters.find(character => character.id === '16');
const item = id => items.find(entry => entry.id === id);

test('legacy Jacob and Esau saves keep all pickups with Jacob and save each inventory independently', () => {
  const legacy = {version:1, characterId:'16', itemIds:['51']};
  const migrated = restore(JSON.stringify(legacy), characters, items);
  assert.deepEqual(migrated.formItemIds, {'0':['51'], '1':[]});
  const esau = withInventory(switchInventory(migrated, 1), ['51', '28']);
  const restored = restore(JSON.stringify(esau), characters, items);
  assert.deepEqual(restored.itemIds, ['51', '28']);
  assert.deepEqual(switchInventory(restored, 0).itemIds, ['51']);
  assert.deepEqual(resetTrackedRun(restored).formItemIds, {'0':[], '1':[]});
});

test('an Esau preview affects his damage and shares Speed changes with Jacob', () => {
  const context = {activeProfile:1, brotherInventories:[[item('51')], []]};
  const build = calculateBuild(brothers, [], context);
  assert.equal(build.profiles[1].stats.Damage, 3.75);
  const damage = compareItem(brothers, [], item('51'), context);
  assert.equal(damage.owned, false);
  assert.equal(damage.profiles[0].rows.find(row => row.stat === 'Damage').delta, 0);
  assert.ok(damage.profiles[1].rows.find(row => row.stat === 'Damage').delta > 0);
  const speed = compareItem(brothers, [], item('28'), context);
  assert.ok(speed.profiles.every(profile => profile.rows.find(row => row.stat === 'Speed').after === 1.15));
  assert.deepEqual(context.brotherInventories[1], []);
});
