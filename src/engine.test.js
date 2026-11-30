import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateBuild, fireRate, itemEffect, restore } from './engine.js';
import items from './data/items.json' with {type:'json'};
import characters from './data/characters.json' with {type:'json'};
test('regular damage uses the nonlinear formula and removal restores the baseline', () => {
  const pentagram = items.find(i => i.id === '51');
  const rock = items.find(i => i.id === '90');
  const total = calculateBuild(characters[0], [pentagram,rock]).profiles[0].stats;
  assert.ok(Math.abs(total.Damage - 3.5*Math.sqrt(3.4)) < 1e-10);
  assert.equal(total.Speed, .8);
  assert.equal(calculateBuild(characters[0], [pentagram]).profiles[0].stats.Speed, 1);
  assert.equal(calculateBuild(characters[0], []).profiles[0].stats.Damage, 3.5);
  assert.ok(Math.abs(calculateBuild(characters[0], [pentagram]).profiles[0].stats.Damage - 5.191338940966964) < 1e-10);
});
test('unmodeled items preserve estimates and are explicitly reported', () => {
  const spoon = items.find(i => i.id === '3');
  const build = calculateBuild(characters[0], [spoon]);
  assert.equal(build.profiles[0].stats.Damage, 3.5);
  assert.deepEqual(build.unsupported, [spoon]);
  assert.equal(items.filter(itemEffect).length, 155);
});

test('Sacred Heart applies its multiplier before its own flat damage', () => {
  const sacred = items.find(i => i.id === '182');
  const result = calculateBuild(characters[0], [sacred]).profiles[0].stats;
  assert.ok(Math.abs(result.Damage - 9.05) < 1e-10);
  assert.ok(Math.abs(result.Tears - fireRate(-.4)) < 1e-10);
  assert.equal(result['Shot Speed'], .75);
  assert.equal(result.Range, 6.5);
});

test('multiplier stages do not depend on item collection order', () => {
  const sacred = items.find(i => i.id === '182'), cricket = items.find(i => i.id === '4');
  const a = calculateBuild(characters[0], [sacred,cricket]);
  const b = calculateBuild(characters[0], [cricket,sacred]);
  assert.deepEqual(a.profiles,b.profiles);
  assert.ok(Math.abs(a.profiles[0].stats.Damage - (3.5*Math.sqrt(1.6)*2.3+1)*1.5) < 1e-10);
});

test('starting items and accidental duplicate IDs are not counted twice', () => {
  const cain = characters.find(c => c.name === 'Cain');
  const foot = items.find(i => i.id === '46'), pentagram = items.find(i => i.id === '51');
  assert.equal(calculateBuild(cain,[foot]).profiles[0].stats.Luck, 1);
  assert.deepEqual(calculateBuild(cain,[pentagram,pentagram]).profiles, calculateBuild(cain,[pentagram]).profiles);
});

test('tears cap and speed limits apply, and Eden remains a range', () => {
  assert.ok(Math.abs(fireRate(100)-5) < 1e-10);
  const fast={id:'test',name:'Test',modifiers:{Speed:10,'Shot Speed':-10}};
  const result=calculateBuild(characters[0],[fast]).profiles[0].stats;
  assert.equal(result.Speed,2);
  assert.equal(result['Shot Speed'],.6);
  const eden=calculateBuild(characters.find(c=>c.name==='Eden'),[items.find(i=>i.id==='182')]);
  assert.equal(eden.profiles[0].stats.Damage,null);
  assert.ok(Math.abs(eden.profiles[0].ranges.Damage[0] - 6.75) < 1e-10);
  assert.ok(Math.abs(eden.profiles[0].ranges.Damage[1] - 11.35) < 1e-10);
});
test('restoration rejects broken data and sanitizes IDs and duplicates', () => {
  assert.equal(restore('{bad', characters, items), null);
  assert.equal(restore('{"version":1,"characterId":"fake"}', characters, items), null);
  const result = restore(JSON.stringify({version:1,characterId:'0',itemIds:['51','51','fake']}),characters,items);
  assert.deepEqual(result.itemIds,['51']);
});
test('catalog integrity and provenance', () => {
  assert.equal(items.length,719);
  assert.equal(new Set(items.map(i => i.id)).size,719);
  assert.equal(characters.length,17);
  for(const c of characters) for(const name of c.startingItems) assert.ok(items.some(i => i.name === name), name);
  for(const i of items) assert.ok(i.description.length && i.sourceParagraph > 0);
});
test('starting readouts use effective damage and starting equipment once', () => {
  const cain = characters.find(c => c.name === 'Cain');
  assert.equal(cain.startingStats.Damage, 4.2);
  assert.equal(cain.statMechanics.damageMultiplier, 1.2);
  assert.equal(cain.startingStats.Luck, 1);
  assert.equal(cain.startingStats.Range, 4.5);
  assert.equal(characters.find(c => c.name === 'Judas').startingStats.Damage, 4.725);
  assert.equal(characters.find(c => c.name === 'Magdalene').startingStats.Speed, .85);
  assert.equal(characters.find(c => c.name === 'Keeper').startingStats.Speed, .9);
});
test('fire rates are separate from internal Tears modifiers', () => {
  const isaac = characters[0], keeper = characters.find(c => c.name === 'Keeper');
  assert.ok(Math.abs(isaac.startingStats.Tears - 30/11) < .000001);
  assert.equal(isaac.statMechanics.tearsModifier, 0);
  assert.equal(keeper.statMechanics.tearsModifier, -1.9);
  assert.ok(Math.abs(keeper.startingStats.Tears - 30/28.4) < .000001);
  const samson = characters.find(c => c.name === 'Samson');
  assert.ok(samson.startingStats.Tears < isaac.startingStats.Tears);
  assert.equal(samson.startingStats['Shot Speed'], 1.31);
});
test('random and paired characters do not invent a single fixed baseline', () => {
  const eden = characters.find(c => c.name === 'Eden');
  for (const stat of Object.keys(eden.startingStats)) {
    assert.equal(eden.startingStats[stat], null);
    assert.ok(eden.statRanges[stat][0] < eden.statRanges[stat][1]);
  }
  const twins = characters.find(c => c.name === 'Jacob and Esau').statProfiles;
  assert.equal(twins[0].stats.Damage, 2.75);
  assert.equal(twins[1].stats.Damage, 3.75);
  assert.equal(twins[1].stats.Range, 8);
  const forms = characters.find(c => c.name === 'The Forgotten / The Soul').statProfiles;
  assert.equal(forms[0].stats.Damage, 5.25);
  assert.equal(forms[1].stats.Damage, 3.5);
  assert.equal(forms[1].stats.Speed, 1.3);
});
test('all character records retain equipment, health, edition and local provenance', () => {
  for (const c of characters) {
    assert.equal(Object.keys(c.startingStats).length, 6);
    assert.ok(c.startingHealth && c.startingPickups && c.specialAbilities);
    assert.ok(c.wikiSources.every(s => s.url.startsWith('https://bindingofisaacrebirth.wiki.gg/wiki/')));
    assert.ok(c.verification.edition.startsWith('Repentance'));
    assert.ok(c.notes.length);
  }
});
