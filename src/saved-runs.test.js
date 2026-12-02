import {test} from 'node:test';
import assert from 'node:assert/strict';
import items from './data/items.json' with {type:'json'};
import originals from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import {FILES_KEY,LEGACY_KEY,emptyFiles,readFiles,writeFiles,restoreFiles,saveFile,openFile,renameFile,deleteFile,hasUnsavedChanges,runItemCount} from './saved-runs.js';
import {withInventory,switchInventory} from './character-abilities.js';
import {calculateBuild} from './engine.js';

const characters=[...originals,...tainted];
const now='2026-12-02T17:00:00.000Z';
const draft=(characterId='0',itemIds=['1'])=>({version:1,characterId,itemIds});
const save=(workspace,id='first',name='Basement notes')=>saveFile(workspace,{id,name,now},characters,items);
const storage=initial=>{const data=new Map(initial);return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};};

test('new installs stay empty and the old single autosave becomes a recoverable working copy',()=>{
  assert.deepEqual(readFiles(storage(),characters,items),{workspace:emptyFiles(),warning:''});
  const old=draft('0',['1','99999','1']);
  const local=storage([[LEGACY_KEY,JSON.stringify(old)]]);
  const recovered=readFiles(local,characters,items).workspace;
  assert.deepEqual(recovered.draft,draft());assert.deepEqual(recovered.files,[]);
  assert.equal(recovered.activeFileId,null);assert.equal(hasUnsavedChanges(recovered),true);
  assert.equal(writeFiles(local,recovered),true);
  assert.deepEqual(JSON.parse(local.getItem(LEGACY_KEY)),old);
  assert.deepEqual(readFiles(local,characters,items).workspace,recovered);
});

test('named saves are explicit snapshots and editing the working copy does not overwrite them',()=>{
  const workspace={...emptyFiles(),draft:draft()};
  const original=JSON.stringify(workspace);
  const saved=save(workspace);
  assert.equal(JSON.stringify(workspace),original);assert.equal(hasUnsavedChanges(saved),false);
  const changed={...saved,draft:withInventory(saved.draft,['1','4'])};
  assert.equal(hasUnsavedChanges(changed),true);
  assert.deepEqual(changed.files[0].run.itemIds,['1']);
  const updated=save(changed);
  assert.equal(updated.files.length,1);assert.equal(hasUnsavedChanges(updated),false);
  assert.deepEqual(updated.files[0].run.itemIds,['1','4']);
  const another=save(changed,'second','Different path');
  assert.equal(another.files.length,2);
  assert.deepEqual(another.files[0].run.itemIds,['1']);
  assert.deepEqual(another.files[1].run.itemIds,['1','4']);
  const opened=openFile(another,'first');
  opened.draft.itemIds.push('12');
  assert.deepEqual(opened.files[0].run.itemIds,['1']);
});

test('all roster builds and manual settings survive a named file round trip',()=>{
  for(const character of characters){
    const run=withInventory(draft(character.id,[]),['261','51']);
    run.abilityState={...run.abilityState,'item-0-261':32};
    const saved=save({...emptyFiles(),draft:run});
    const restored=restoreFiles(JSON.stringify(saved),characters,items);
    const opened=openFile(restored,'first');
    assert.deepEqual(opened.draft,saved.files[0].run);
    const added=ids=>ids.map(id=>items.find(i=>i.id===id));
    assert.deepEqual(calculateBuild(character,added(opened.draft.itemIds),{abilityState:opened.draft.abilityState,activeProfile:opened.draft.activeProfile}),calculateBuild(character,added(saved.files[0].run.itemIds),{abilityState:saved.files[0].run.abilityState,activeProfile:saved.files[0].run.activeProfile}));
  }
});

test('both recipient inventories and active forms stay independent across files',()=>{
  for(const characterId of ['16','tainted-8']){
    let run=withInventory(draft(characterId,[]),['51','261']);
    run=switchInventory(run,1);run=withInventory(run,['1','680']);
    const saved=save({...emptyFiles(),draft:run});
    const restored=restoreFiles(JSON.stringify(saved),characters,items);
    assert.deepEqual(restored.draft.formItemIds,{'0':['51','261'],'1':['1','680']});
    assert.equal(restored.draft.activeProfile,1);
    assert.equal(runItemCount(restored.draft),4);
    assert.deepEqual(switchInventory(openFile(restored,'first').draft,0).itemIds,['51','261']);
  }
});

test('rename and deletion do not erase a draft or affect other saved snapshots',()=>{
  let workspace=save({...emptyFiles(),draft:draft()});
  workspace=save({...workspace,draft:draft('2',['51'])},'second','Cain');
  const renamed=renameFile(workspace,'first','  A new name  ');
  assert.equal(renamed.files[0].name,'A new name');
  assert.equal(renamed.files[0].updatedAt,workspace.files[0].updatedAt);
  const removed=deleteFile(renamed,'second');
  assert.equal(removed.files.length,1);assert.equal(removed.activeFileId,null);
  assert.deepEqual(removed.draft,draft('2',['51']));
  assert.equal(hasUnsavedChanges(removed),true);
  assert.equal(openFile(removed,'missing'),removed);
  assert.equal(deleteFile(renamed,'first').activeFileId,'second');
});

test('restore sanitizes bad saves and keeps valid files when neighbors are damaged',()=>{
  const valid=save({...emptyFiles(),draft:draft()}).files[0];
  const raw={version:1,files:[valid,{...valid},{...valid,id:'bad',run:{...draft(),characterId:'missing'}},{...valid,id:'second',name:' '.repeat(70),createdAt:'bad',updatedAt:123}],draft:draft('missing'),activeFileId:'first'};
  const restored=restoreFiles(JSON.stringify(raw),characters,items);
  assert.equal(restored.files.length,2);assert.equal(restored.files[1].name,'Untitled build');
  assert.equal(restored.files[1].createdAt,null);assert.equal(restored.files[1].updatedAt,null);
  assert.equal(restored.draft,null);assert.equal(restored.activeFileId,null);
  const read=readFiles(storage([[FILES_KEY,JSON.stringify(raw)]]),characters,items);
  assert.match(read.warning,/Some saved files/);
  assert.equal(save({...emptyFiles(),draft:draft()},'test','a'.repeat(100)).files[0].name.length,60);
});

test('corrupt, unavailable and full storage report failure without deleting existing data',()=>{
  const local=storage([[FILES_KEY,'broken'],[LEGACY_KEY,JSON.stringify(draft())]]);
  assert.match(readFiles(local,characters,items).warning,/could not be read/);
  assert.equal(local.getItem(FILES_KEY),'broken');
  const failed={getItem(){throw Error('disabled');},setItem(){throw Error('quota');}};
  assert.match(readFiles(failed,characters,items).warning,/could not be read/);
  assert.equal(writeFiles(failed,emptyFiles()),false);
  assert.throws(()=>save(emptyFiles()));
});

test('an empty new-format workspace does not resurrect the old autosave',()=>{
  const local=storage([[FILES_KEY,JSON.stringify(emptyFiles())],[LEGACY_KEY,JSON.stringify(draft())]]);
  assert.deepEqual(readFiles(local,characters,items).workspace,emptyFiles());
});
