import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import {filterItems} from './item-search.js';
import {itemEffect} from './engine.js';

test('catalog types cover every item and preserve source active/passive categories',()=>{
  assert.equal(items.filter(i=>i.type==='active').length,171);
  assert.equal(items.filter(i=>i.type==='passive').length,548);
  for(const [name,type] of [['The D6','active'],['A Pony','active'],['Broken Glass Cannon','active'],['Yuck Heart','active'],['The Sad Onion','passive'],['Mom\'s Ring','passive']]) {
    assert.equal(items.find(i=>i.name===name)?.type,type,name);
  }
});

for(const itemType of ['both','active','passive']) {
  for(const numericOnly of [false,true]) {
    test(`${itemType} search composes with numeric-only ${numericOnly}`,()=>{
      const result=filterItems(items,{itemType,numericOnly});
      assert.ok(result.length>0);
      assert.ok(result.every(i=>itemType==='both'||i.type===itemType));
      assert.ok(!numericOnly || result.every(itemEffect));
      const other=itemType==='both'?[]:items.filter(i=>i.type!==itemType);
      assert.ok(other.every(i=>!result.includes(i)));
      assert.equal(result.length,items.filter(i=>(itemType==='both'||i.type===itemType)&&(!numericOnly||itemEffect(i))).length);
    });
  }
}

test('text search works alongside both filters and defaults restore the complete catalog',()=>{
  assert.equal(filterItems(items,{query:'a PONY',itemType:'active',numericOnly:true})[0]?.name,'A Pony');
  assert.deepEqual(filterItems(items,{query:'a PONY',itemType:'passive'}),[]);
  assert.equal(filterItems(items,{query:'105',itemType:'active'})[0]?.name,'The D6');
  assert.ok(filterItems(items,{query:'homing',itemType:'passive',numericOnly:true}).length>0);
  assert.deepEqual(filterItems(items),items);
});
