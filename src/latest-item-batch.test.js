import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import {calculateBuild} from './engine.js';
import {compareItem} from './item-comparison.js';

const isaac = characters.find(character => character.id === '0');
const item = id => items.find(candidate => candidate.id === id);
const totals = (ids, character = isaac) => calculateBuild(character, ids.map(item)).profiles[0].stats;
const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-9, `${label}: ${actual} ≠ ${expected}`);

test('eleven new pickups have sourced stats and previews that agree with build totals', () => {
  const base = 30 / 11;
  const expected = {
    119: {Speed: 1.3},
    206: {Damage: 3.5 * Math.sqrt(2.2), Tears: base + 0.5},
    222: {Tears: base + 1},
    224: {Tears: base + 0.5, Range: 5.2},
    228: {Tears: base + 0.5},
    245: {Damage: 2.8},
    307: {Damage: 3.5 * Math.sqrt(1.6), Speed: 1.1, Range: 7.25, Tears: base + 0.5},
    309: {Tears: base + 0.5},
    394: {Tears: 30 / (17 - 6 * Math.sqrt(1.91)), Range: 9.5},
    397: {Tears: base + 1, Range: 9, 'Shot Speed': 1.16},
    513: {Damage: 3.6},
  };
  for (const [id, stats] of Object.entries(expected)) {
    const preview = compareItem(isaac, [], item(id));
    const actual = totals([id]);
    assert.equal(preview.supported, true, item(id).name);
    for (const row of preview.profiles[0].rows) {
      assert.equal(row.after, actual[row.stat], item(id).name);
      if (row.stat in stats) near(row.after, stats[row.stat], `${item(id).name} ${row.stat}`);
    }
  }
});

test('direct fire rate stacks above the regular Tears cap and precedes character multipliers', () => {
  near(totals(['1', '32', '183', '222', '397']).Tears, 7, 'Isaac');
  const azazel = characters.find(character => character.id === '7');
  near(totals(['222'], azazel).Tears - totals([], azazel).Tears, azazel.statMechanics.fireRateMultiplier, 'Azazel');
  near(totals(['224', '394']).Range, 7.6, 'Range multiplier with bonus');
});

test('20/20 removes Keeper fire-rate penalties and multiplies Bozo flat damage', () => {
  for (const character of [characters.find(entry => entry.id === '12'), tainted.find(entry => entry.id === 'tainted-12')]) {
    near(totals(['245'], character).Tears, 30 / 11, character.name);
  }
  near(totals(['245', '513']).Damage, 2.88, '20/20 with Bozo');
});
