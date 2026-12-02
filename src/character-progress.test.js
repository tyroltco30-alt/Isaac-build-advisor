import {test} from 'node:test';
import assert from 'node:assert/strict';
import originals from './data/characters.json' with {type:'json'};
import tainted from './data/tainted-characters.json' with {type:'json'};
import {PROGRESS_KEY,MILESTONES,STARTING_UPGRADES,emptyProgress,sanitizeProgress,readProgress,writeProgress,setCompletion,completed,markCounts,playableRequirement,playableUnlocked,startingUpgradeUnlocked} from './character-progress.js';

const characters=[...originals,...tainted];
const character=id=>characters.find(c=>c.id===id);
const upgrade=id=>STARTING_UPGRADES.find(u=>u.id===id);
const storage=()=>{const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};};

test('twelve Repentance routes support Normal, Hard and predictable checkbox removal',()=>{
  assert.equal(MILESTONES.length,12);
  assert.equal(new Set(MILESTONES.map(m=>m.id)).size,12);
  for(const milestone of MILESTONES){
    const empty=emptyProgress();const original=JSON.stringify(empty);
    const hard=setCompletion(empty,'0',milestone.id,2,true);
    assert.equal(completed(hard,'0',milestone.id),true);
    assert.equal(completed(hard,'0',milestone.id,2),true);
    assert.deepEqual(markCounts(hard,'0'),{normal:1,hard:1});
    const downgraded=setCompletion(hard,'0',milestone.id,2,false);
    assert.equal(completed(downgraded,'0',milestone.id),true);
    assert.equal(completed(downgraded,'0',milestone.id,2),false);
    assert.deepEqual(markCounts(setCompletion(hard,'0',milestone.id,1,false),'0'),{normal:0,hard:0});
    assert.equal(JSON.stringify(empty),original);
  }
  const base=emptyProgress();assert.equal(setCompletion(base,'0','unknown',1,true),base);
});

test('original, tainted and paired character completion records stay independent',()=>{
  let progress=emptyProgress();
  for(const c of characters)progress=setCompletion(progress,c.id,'isaac',c.id.startsWith('tainted-')?2:1,true);
  assert.equal(Object.keys(progress.marks).length,34);
  const changed=setCompletion(progress,'16','isaac',1,false);
  assert.equal(completed(changed,'16','isaac'),false);
  assert.equal(completed(changed,'tainted-16','isaac',2),true);
  assert.equal(completed(changed,'0','isaac'),true);
  assert.equal(completed(changed,'0','satan'),false);
});

test('starting rewards use the correct character and donation thresholds including final Keeper coin',()=>{
  let progress=setCompletion(emptyProgress(),'0','isaac',2,true);
  assert.equal(startingUpgradeUnlocked(progress,upgrade('isaacD6')),false);
  progress=setCompletion(progress,'4','isaac',1,true);
  assert.equal(startingUpgradeUnlocked(progress,upgrade('isaacD6')),true);
  assert.equal(startingUpgradeUnlocked(progress,upgrade('keeperNickel')),false);
  progress=setCompletion(progress,'12','isaac',1,true);
  progress=setCompletion(progress,'12','satan',2,true);
  progress=setCompletion(progress,'12','hush',1,true);
  for(const id of ['keeperNickel','keeperKey','keeperHush'])assert.equal(startingUpgradeUnlocked(progress,upgrade(id)),true);
  for(const [id,threshold] of [['cainClip',68],['eveRazor',439],['lostMantle',879]]){
    assert.equal(startingUpgradeUnlocked({...progress,greedDonations:threshold-1},upgrade(id)),false);
    assert.equal(startingUpgradeUnlocked({...progress,greedDonations:threshold},upgrade(id)),true);
  }
  assert.equal(playableUnlocked({...progress,greedDonations:999},character('12')),false);
  assert.equal(playableUnlocked({...progress,greedDonations:1000},character('12')),true);
  assert.equal(STARTING_UPGRADES.length,10);
});

test('challenge upgrades are shared account achievements and use Repentance starting rewards',()=>{
  const progress={...emptyProgress(),challenges:{aprilsFool:true,backasswards:true,ultraHard:true}};
  for(const id of ['maggyPill','lazAnemic','samsonHeart'])assert.equal(startingUpgradeUnlocked(progress,upgrade(id)),true);
  assert.match(upgrade('maggyPill').name,/Full Health/);
  assert.match(upgrade('lostMantle').requirement,/innate effect/);
  assert.match(upgrade('keeperHush').requirement,/3/);
});

test('boss marks unlock qualifying characters without inventing no-death or repeated-kill conditions',()=>{
  const initial=emptyProgress();
  assert.equal(characters.filter(c=>playableUnlocked(initial,c)).length,1);
  let progress=setCompletion(initial,'8','heart',2,true);
  assert.equal(playableUnlocked(progress,character('15')),false);
  assert.equal(playableUnlocked(progress,character('4')),false);
  assert.equal(playableUnlocked(progress,character('9')),true);
  progress=setCompletion(progress,'0','satan',1,true);
  assert.equal(playableUnlocked(progress,character('3')),true);
  progress=setCompletion(progress,'tainted-7','greed',2,true);
  assert.equal(playableUnlocked(progress,character('11')),false);
  progress=setCompletion(progress,'7','greed',2,true);
  assert.equal(playableUnlocked(progress,character('11')),true);
  progress=setCompletion(progress,'0','megaSatan',1,true);
  progress=setCompletion(progress,'0','mother',1,true);
  assert.equal(playableUnlocked(progress,character('13')),true);
  assert.equal(playableUnlocked(progress,character('16')),true);
  assert.equal(playableUnlocked({...progress,heartWins:10},character('4')),true);
  assert.equal(playableUnlocked({...progress,confirmedCharacters:{15:true}},character('15')),true);
});

test('Home closet confirmation is independent of Beast clears and tainted completion marks',()=>{
  let progress=setCompletion(emptyProgress(),'0','beast',2,true);
  assert.equal(playableUnlocked(progress,character('tainted-0')),false);
  progress={...progress,closets:{0:true}};
  assert.equal(playableUnlocked(progress,character('tainted-0')),true);
  assert.equal(playableUnlocked(progress,character('tainted-1')),false);
  assert.deepEqual(markCounts(progress,'tainted-0'),{normal:0,hard:0});
  assert.match(playableRequirement(character('tainted-0'),characters),/As Isaac/);
  assert.match(playableRequirement(character('15'),characters),/without dying/);
});

test('progress round trips sanitize unknown characters, invalid flags and counter values',()=>{
  const input={version:1,marks:{0:{heart:2,isaac:'2',fake:2},unknown:{heart:2}},closets:{0:true,'tainted-0':true},confirmedCharacters:{1:true,2:'true',unknown:true},challenges:{aprilsFool:true,fake:true},greedDonations:Infinity,heartWins:12.7,run:{characterId:'0',itemIds:['1']}};
  const clean=sanitizeProgress(input,characters);
  assert.deepEqual(clean.marks,{'0':{heart:2}});
  assert.deepEqual(clean.closets,{'0':true});assert.deepEqual(clean.confirmedCharacters,{'1':true});
  assert.deepEqual(clean.challenges,{aprilsFool:true});assert.equal(clean.greedDonations,0);assert.equal(clean.heartWins,12);
  assert.equal(clean.run,undefined);
  assert.equal(sanitizeProgress({...input,greedDonations:1100},characters).greedDonations,1000);
  assert.equal(sanitizeProgress({...input,heartWins:-2},characters).heartWins,0);
  const local=storage();assert.equal(writeProgress(local,clean),true);
  assert.deepEqual(readProgress(local,characters),{progress:clean,warning:''});
});

test('missing, corrupt and unavailable progress storage are handled without touching run saves',()=>{
  const local=storage();local.setItem('isaac-advisor-files-v1','saved runs');
  assert.deepEqual(readProgress(local,characters),{progress:emptyProgress(),warning:''});
  local.setItem(PROGRESS_KEY,'broken');assert.match(readProgress(local,characters).warning,/could not be read/);
  assert.equal(local.getItem(PROGRESS_KEY),'broken');
  local.setItem(PROGRESS_KEY,'{"version":9}');assert.match(readProgress(local,characters).warning,/could not be read/);
  assert.equal(writeProgress(local,emptyProgress()),true);
  assert.equal(local.getItem('isaac-advisor-files-v1'),'saved runs');
  const failed={getItem(){throw Error('disabled');},setItem(){throw Error('quota');}};
  assert.match(readProgress(failed,characters).warning,/could not be read/);assert.equal(writeProgress(failed,emptyProgress()),false);
});
