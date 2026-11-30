import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildInsights} from './build-insights.js';
import characters from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import items from './data/items.json' with {type:'json'};
const insights=(id,ids=[],context={})=>buildInsights([...characters,...tainted].find(c=>c.id===id),ids.map(id=>items.find(item=>item.id===id)),context);

test('insights summarize nonlinear gains and real tradeoffs relative to the start',()=>{
  assert.deepEqual(insights('0').gains,[]);
  assert.deepEqual(insights('0').tradeoffs,[]);
  const build=insights('0',['182']);
  assert.ok(build.gains.some(text=>text.includes('Damage +5.55')));
  assert.ok(build.tradeoffs.some(text=>text.includes('Shot Speed −0.25')));
  assert.equal(build.modeledCount,1);
  assert.equal(build.unsupportedCount,0);
  const eve=insights('5',[],{abilityState:{babylonActive:true}});
  assert.ok(eve.gains.some(text=>text.includes('Speed +0.30')));
});

test('insights keep uncertainty and role-specific stats explicit',()=>{
  const eden=insights('9',['51']);
  assert.ok(eden.gains.some(text=>text.includes('possible range')));
  assert.ok(eden.limits.some(text=>text.includes('not measurements')));
  const unknown=insights('0',['3']);
  assert.equal(unknown.unsupportedCount,1);
  assert.equal(unknown.gains.length,0);
  assert.ok(unknown.limits.some(text=>text.includes('Spoon Bender')));
  assert.ok(insights('tainted-6',[],{abilityState:{berserkActive:true}}).limits.some(text=>text.includes('Tears cannot be estimated')));
  const forgotten=insights('tainted-14',['345']);
  assert.ok(forgotten.gains.every(text=>!text.includes('Soul · Damage')));
  assert.ok(insights('16',['51']).limits.some(text=>text.includes('both brothers')));
});

test('insights use active form and Bethany suppression without mutating a build',()=>{
  const context={activeProfile:1};
  const snapshot=JSON.stringify({characters,tainted,items,context});
  assert.ok(insights('tainted-8',['51'],context).gains.some(text=>text.includes('Damage +2.54')));
  assert.ok(insights('tainted-15',['345']).gains.some(text=>text.includes('Range +1.88')));
  assert.equal(JSON.stringify({characters,tainted,items,context}),snapshot);
});
