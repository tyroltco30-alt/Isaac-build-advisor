import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import originals from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import {exportBuild,parseBuild,importBuild,MAX_IMPORT_BYTES} from './build-transfer.js';
import {restore} from './engine.js';
const characters=[...originals,...tainted];
const file={name:'My build',run:{version:1,characterId:'0',itemIds:['1','4']}};
const parse=raw=>parseBuild(raw,characters,items);

test('export/import round trips every character including paired inventories and manual settings',()=>{
  for(const character of characters){
    const run=restore(JSON.stringify({version:1,characterId:character.id,itemIds:['1','4'],activeProfile:1,formItemIds:{0:['1'],1:['4']},abilityState:{}}),characters,items);
    assert.deepEqual(parse(exportBuild({name:'Test',run})),{name:'Test',run});
  }
});
test('imports append independent files without touching working copy or existing saves',()=>{
  const workspace={version:1,files:[{...file,id:'old'}],draft:file.run,activeFileId:'old'};
  const before=JSON.stringify(workspace),build=parse(exportBuild(file));
  const imported=importBuild(workspace,build,{id:'new',now:'2026-12-04T12:00:00Z'});
  assert.equal(JSON.stringify(workspace),before);
  assert.equal(imported.files.length,2);assert.equal(imported.activeFileId,'old');assert.equal(imported.draft,workspace.draft);
  imported.files[1].run.itemIds.push('2');assert.deepEqual(build.run.itemIds,['1','4']);
  assert.throws(()=>importBuild(workspace,build,{id:'old'}));
});
test('invalid or newer exports and unknown inventory data fail before importing',()=>{
  for(const raw of ['bad','null','{}',JSON.stringify({...JSON.parse(exportBuild(file)),version:2})])assert.throws(()=>parse(raw));
  for(const run of [{...file.run,characterId:'unknown'},{...file.run,itemIds:['99999']},{...file.run,itemIds:null},{...file.run,formItemIds:{0:'bad'}}])assert.throws(()=>parse(exportBuild({...file,run})));
  assert.throws(()=>parse(' '.repeat(MAX_IMPORT_BYTES+1)));
});
test('untrusted fields are stripped and names are bounded without importing account progress',()=>{
  const payload=JSON.parse(exportBuild({...file,name:'x'.repeat(100)}));
  payload.progress={};payload.build.run.secret='ignored';
  const clean=parse(JSON.stringify(payload));
  assert.equal(clean.name.length,60);assert.equal(clean.run.secret,undefined);assert.equal(clean.progress,undefined);
});
