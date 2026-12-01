import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pickupAdvice} from './pickup-advice.js';
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import items from './data/items.json' with {type:'json'};

const character = id => [...characters, ...tainted].find(entry => entry.id === id);
const item = id => items.find(entry => entry.id === id);
const advice = (id, inventory, candidate, context) =>
  pickupAdvice(character(id), inventory.map(item), item(candidate), context);

test('self-damage warnings depend on character, ownership, and blast protection', () => {
  for (const candidate of ['52', '149', '168', '257', '401']) {
    assert.equal(advice('10', [], candidate).level, 'Avoid');
    assert.equal(advice('tainted-10', [], candidate).level, 'Avoid');
    assert.equal(advice('0', [], candidate).level, 'Use caution');
    assert.equal(advice('10', ['375'], candidate), null);
    assert.equal(advice('10', ['223'], candidate), null);
    assert.equal(advice('10', [candidate], candidate), null);
  }
});

test('Torn Photo advice follows estimated Tears on the selected pickup recipient', () => {
  const capped = ['1', '32', '183'];
  assert.equal(advice('0', [], '341'), null);
  assert.equal(advice('0', capped, '341').level, 'Low priority');
  const brotherInventories = [[], capped.map(item)];
  assert.equal(advice('16', [], '341', {brotherInventories, activeProfile: 0}), null);
  assert.equal(advice('16', capped, '341', {brotherInventories, activeProfile: 1}).level, 'Low priority');
});
test('Dr. Fetus and Ipecac protect the main bomb until a dangerous interaction is added',()=>{
  assert.equal(advice('10',['52'],'149'),null);
  assert.equal(advice('10',['149'],'52'),null);
  assert.equal(advice('10',['52','149'],'229').level,'Avoid');
  assert.equal(advice('10',['149','229'],'52').level,'Avoid');
  assert.equal(advice('10',['52','149','375'],'229'),null);
});
