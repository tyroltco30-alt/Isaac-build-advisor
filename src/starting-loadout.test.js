import {test} from 'node:test';
import assert from 'node:assert/strict';
import originals from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import items from './data/items.json' with {type:'json'};
import {emptyProgress,setCompletion,readProgress,writeProgress} from './character-progress.js';
import {startingLoadout} from './starting-loadout.js';
import {calculateBuild} from './engine.js';
import {compareItem} from './item-comparison.js';
import {withInventory,resetTrackedRun} from './character-abilities.js';
import {emptyFiles,saveFile,restoreFiles,openFile} from './saved-runs.js';

const characters=[...originals,...tainted];
const character=id=>characters.find(c=>c.id===id);
const item=id=>items.find(i=>i.id===id);
function fullProgress(){
  let progress={...emptyProgress(),greedDonations:1000,challenges:{aprilsFool:true,backasswards:true,ultraHard:true}};
  for(const [id,boss] of [['4','isaac'],['12','isaac'],['12','satan'],['12','hush']])progress=setCompletion(progress,id,boss,1,true);
  return progress;
}

test('Blue Baby Isaac clear equips Isaac D6 in selection and calculations without a HUD bonus',()=>{
  const base=character('0');const before=JSON.stringify(base);
  const progress=setCompletion(emptyProgress(),'4','isaac',1,true);
  const unlocked=startingLoadout(base,progress);
  assert.deepEqual(unlocked.startingItems,['The D6']);
  assert.deepEqual(calculateBuild(unlocked,[]).profiles[0].stats,calculateBuild(base,[]).profiles[0].stats);
  assert.equal(compareItem(unlocked,[],item('105')).owned,true);
  assert.deepEqual(startingLoadout(unlocked,progress).startingItems,['The D6']);
  assert.deepEqual(startingLoadout(base,emptyProgress()).startingItems,[]);
  assert.equal(JSON.stringify(base),before);
});

test('earned loadouts apply actives, trinkets, pills, innate shield and Keeper health appropriately',()=>{
  const progress=fullProgress();
  assert.ok(startingLoadout(character('5'),progress).startingItems.includes('Razor Blade'));
  assert.deepEqual(startingLoadout(character('2'),progress).startingTrinkets,['Paper Clip']);
  assert.deepEqual(startingLoadout(character('6'),progress).startingTrinkets,["Child's Heart"]);
  const maggy=startingLoadout(character('1'),progress);
  assert.equal(maggy.startingPickups,'1 Full Health pill');assert.equal(maggy.startingStats.Speed,.85);
  const lost=startingLoadout(character('10'),progress);
  assert.deepEqual(lost.startingItems,['Eternal D6']);
  assert.match(lost.startingEffects.join(' '),/Innate Holy Mantle shield/);
  const keeper=startingLoadout(character('12'),progress);
  assert.deepEqual(keeper.startingItems,['Wooden Nickel']);assert.deepEqual(keeper.startingTrinkets,['Store Key']);
  assert.equal(keeper.startingHealth,'3 Coin Hearts');assert.equal(keeper.startingPickups,'1 Bomb; 1 Coin');
  const noHush=startingLoadout(character('12'),setCompletion(progress,'12','hush',1,false));
  assert.equal(noHush.startingHealth,'2 Coin Hearts');assert.equal(noHush.startingPickups,'1 Bomb');
});

test('Lazarus starting Anemic has exactly one Range bonus through pickups, previews and reset',()=>{
  const progress=fullProgress();const base=character('8');const unlocked=startingLoadout(base,progress);
  assert.equal(base.startingStats.Range,4.5);assert.equal(unlocked.startingStats.Range,6);
  assert.ok(unlocked.startingItems.includes('Anemic'));
  assert.equal(calculateBuild(unlocked,[]).profiles[0].stats.Range,6);
  assert.equal(calculateBuild(unlocked,[item('214')]).profiles[0].stats.Range,6);
  assert.equal(startingLoadout(unlocked,progress).startingStats.Range,6);
  const preview=compareItem(unlocked,[],item('341'));
  const actual=calculateBuild(unlocked,[item('341')]);
  assert.deepEqual(preview.profiles[0].shotsAfter.stats,actual.profiles[0].stats);
  const run=withInventory({version:1,characterId:'8',itemIds:[]},['214','341']);
  const reset=resetTrackedRun(run);
  assert.deepEqual(reset.itemIds,[]);
  assert.equal(calculateBuild(startingLoadout(base,progress),reset.itemIds).profiles[0].stats.Range,6);
});

test('account progress survives refresh and changes reopened loadouts without rewriting saved pickups',()=>{
  const progress=fullProgress();const data=new Map();
  const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
  assert.equal(writeProgress(storage,progress),true);
  const restoredProgress=readProgress(storage,characters).progress;
  const workspace=saveFile({...emptyFiles(),draft:{version:1,characterId:'0',itemIds:['341']}},{id:'example',name:'Saved build',now:'2026-12-02T18:00:00Z'},characters,items);
  const untouched=JSON.stringify(workspace);
  const reopened=openFile(restoreFiles(JSON.stringify(workspace),characters,items),'example');
  const unlocked=startingLoadout(character(reopened.draft.characterId),restoredProgress);
  assert.deepEqual(unlocked.startingItems,['The D6']);assert.deepEqual(reopened.draft.itemIds,['341']);
  assert.equal(calculateBuild(unlocked,reopened.draft.itemIds.map(item)).profiles[0].stats.Damage,3.5);
  assert.equal(JSON.stringify(workspace),untouched);
  assert.deepEqual(startingLoadout(character('0'),emptyProgress()).startingItems,[]);
});

test('loadout overlays never gate characters or leak original upgrades into tainted counterparts',()=>{
  const progress=fullProgress();const original=JSON.stringify(characters);
  for(const base of characters){
    assert.equal(startingLoadout(base,emptyProgress()),base);
    const unlocked=startingLoadout(base,progress);
    assert.equal(unlocked.id,base.id);assert.equal(unlocked.previewOnly,base.previewOnly);
    if(base.id.startsWith('tainted-'))assert.equal(unlocked,base);
  }
  assert.equal(JSON.stringify(characters),original);
});

test('unearned requirements cannot grant starting equipment through an unrelated character or boss',()=>{
  let progress=setCompletion(emptyProgress(),'0','isaac',2,true);
  progress=setCompletion(progress,'tainted-4','isaac',2,true);
  progress=setCompletion(progress,'12','mother',2,true);
  assert.deepEqual(startingLoadout(character('0'),progress).startingItems,[]);
  assert.deepEqual(startingLoadout(character('12'),progress).startingItems,[]);
  assert.deepEqual(startingLoadout(character('8'),progress).startingItems,[]);
  assert.deepEqual(startingLoadout(character('5'),{...progress,greedDonations:438}).startingItems,character('5').startingItems);
});
