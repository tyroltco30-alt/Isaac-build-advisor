export const PROGRESS_KEY='isaac-advisor-character-progress-v1';
export const PROGRESS_EDITION='Repentance';
export const PROGRESS_CHECKED='2026-12-02';
export const PROGRESS_SOURCES=[
  ['Completion marks','https://bindingofisaacrebirth.wiki.gg/wiki/Completion_Marks'],
  ['Character requirements','https://bindingofisaacrebirth.wiki.gg/wiki/Characters'],
  ['Greed donations','https://bindingofisaacrebirth.wiki.gg/wiki/Greed_mode'],
  ['Keeper starting upgrades','https://bindingofisaacrebirth.wiki.gg/wiki/Keeper'],
  ['Magdalene starting pill','https://bindingofisaacrebirth.wiki.gg/wiki/Magdalene'],
  ['Samson starting trinket','https://bindingofisaacrebirth.wiki.gg/wiki/Samson'],
  ['Lazarus starting upgrade','https://bindingofisaacrebirth.wiki.gg/wiki/Lazarus'],
  ['The Lost','https://bindingofisaacrebirth.wiki.gg/wiki/The_Lost'],
  ['The Forgotten quest','https://bindingofisaacrebirth.wiki.gg/wiki/The_Forgotten'],
  ['Tainted characters and Home','https://bindingofisaacrebirth.wiki.gg/wiki/Tainted_Characters']
];

// One official completion mark per route; 2 includes the lower difficulty.
export const MILESTONES=[
  {id:'heart',boss:"Mom's Heart / It Lives!",floor:'Womb / Utero / Scarred Womb II',symbol:'♥'},
  {id:'isaac',boss:'Isaac',floor:'Cathedral',symbol:'✝'},
  {id:'satan',boss:'Satan',floor:'Sheol',symbol:'♆'},
  {id:'blueBaby',boss:'??? (Blue Baby)',floor:'Chest',symbol:'?Ⅲ'},
  {id:'lamb',boss:'The Lamb',floor:'Dark Room',symbol:'λ'},
  {id:'bossRush',boss:'Boss Rush',floor:'After Mom · Depths / Necropolis / Dank Depths II',symbol:'★'},
  {id:'megaSatan',boss:'Mega Satan',floor:'Chest / Dark Room · key door',symbol:'♈'},
  {id:'hush',boss:'Hush',floor:'Blue Womb (???)',symbol:'◉'},
  {id:'delirium',boss:'Delirium',floor:'The Void',symbol:'≈'},
  {id:'mother',boss:'Mother',floor:'Corpse II',symbol:'♧'},
  {id:'beast',boss:'The Beast',floor:'Home · after Dogma',symbol:'†'},
  {id:'greed',boss:'Ultra Greed / Ultra Greedier',floor:'Greed / Greedier mode · final arena',symbol:'¢',normal:'Greed',hard:'Greedier'}
];
export const CHALLENGES=[
  {id:'backasswards',name:'#31 Backasswards',reward:'Lazarus starts with Anemic; his risen form has the permanent effect.'},
  {id:'aprilsFool',name:'#32 Aprils Fool',reward:'Magdalene starts with a Full Health pill in Repentance.'},
  {id:'ultraHard',name:'#34 Ultra Hard',reward:"Samson starts with Child's Heart."}
];
export const emptyProgress=()=>({version:1,marks:{},closets:{},confirmedCharacters:{},challenges:{},greedDonations:0,heartWins:0});
const bounded=(value,max)=>typeof value==='number' && Number.isFinite(value)?Math.max(0,Math.min(max,Math.trunc(value))):0;

export function sanitizeProgress(input,characters){
  if(input?.version!==1)throw Error('Unknown progress version');
  const result=emptyProgress();
  for(const character of characters){
    const id=character.id;
    const marks=Object.fromEntries(MILESTONES.flatMap(({id:key})=>{
      const value=input.marks?.[id]?.[key];
      return value===1||value===2?[[key,value]]:[];
    }));
    if(Object.keys(marks).length)result.marks[id]=marks;
    if(input.confirmedCharacters?.[id]===true)result.confirmedCharacters[id]=true;
    if(!id.startsWith('tainted-') && input.closets?.[id]===true)result.closets[id]=true;
  }
  for(const {id} of CHALLENGES)if(input.challenges?.[id]===true)result.challenges[id]=true;
  result.greedDonations=bounded(input.greedDonations,1000);
  result.heartWins=bounded(input.heartWins,999);
  return result;
}

export function readProgress(storage,characters){
  try{
    const raw=storage.getItem(PROGRESS_KEY);
    return {progress:raw===null?emptyProgress():sanitizeProgress(JSON.parse(raw),characters),warning:''};
  }catch{return {progress:emptyProgress(),warning:'Character progress could not be read. Existing browser data has not been changed.'};}
}
export function writeProgress(storage,progress){
  try{storage.setItem(PROGRESS_KEY,JSON.stringify(progress));return true;}catch{return false;}
}
export function setCompletion(progress,characterId,milestoneId,difficulty,checked){
  if(!MILESTONES.some(m=>m.id===milestoneId) || ![1,2].includes(difficulty))return progress;
  const previous=progress.marks[characterId]?.[milestoneId]??0;
  const value=checked?Math.max(previous,difficulty):difficulty===1?0:Math.min(previous,1);
  return {...progress,marks:{...progress.marks,[characterId]:{...progress.marks[characterId],[milestoneId]:value}}};
}
export const completed=(progress,characterId,id,min=1)=>(progress.marks[characterId]?.[id]??0)>=min;
const anyMark=(progress,id)=>Object.keys(progress.marks).some(characterId=>completed(progress,characterId,id));
export function markCounts(progress,characterId){
  return {normal:MILESTONES.filter(m=>completed(progress,characterId,m.id)).length,hard:MILESTONES.filter(m=>completed(progress,characterId,m.id,2)).length};
}

export const CHARACTER_REQUIREMENTS={
  '0':'Available from the start.',
  '1':'Have at least 7 Red Heart containers at once in one run.',
  '2':'Hold at least 55 coins at once.',
  '3':'Defeat Satan.',
  '4':"Defeat Mom's Heart 10 times across your runs.",
  '5':'Finish 2 consecutive floors without picking up any hearts.',
  '6':'Finish 2 consecutive floors without taking damage.',
  '7':'Make 3 Devil Deals in one run.',
  '8':'Have at least 4 Soul Hearts or Black Hearts at once in one run.',
  '9':"Complete chapter 4 (Mom's Heart / It Lives!). Playing Eden also uses an Eden token, which is not tracked here.",
  '10':'Die inside a Sacrifice Room while holding Missing Poster. Unlock Missing Poster by defeating The Lamb as Isaac first.',
  '11':'Defeat Ultra Greed as Azazel (Greedier also counts).',
  '12':'Donate a total of 1,000 coins to the Greed Donation Machine, including the final coin that makes it explode.',
  '13':'Defeat Mega Satan.',
  '14':"Complete the shovel quest: after The Lamb has been defeated once, beat the first-floor boss within 1 minute, bomb the starting room to get Broken Shovel, finish Boss Rush while holding it, then use Mom's Shovel on the dirt patch in the Dark Room grave room. The steps must be done in one run.",
  '15':"As Lazarus, defeat Mom's Heart / It Lives! on Hard without dying at all. A Hard mark alone does not prove the no-death condition.",
  '16':'Defeat Mother.'
};
export function playableRequirement(character,characters){
  if(character.id.startsWith('tainted-')){
    const original=characters.find(c=>c.id===(character.originalId??character.id.replace('tainted-','')));
    return `As ${original.name}, open Home's hidden closet with Red Key, Cracked Key or Soul of Cain and touch the tainted character. Defeating The Beast is not required.`;
  }
  return CHARACTER_REQUIREMENTS[character.id];
}
export function playableUnlocked(progress,character){
  if(character.id==='0'||progress.confirmedCharacters[character.id])return true;
  if(character.id.startsWith('tainted-'))return progress.closets[character.originalId??character.id.replace('tainted-','')]===true;
  switch(character.id){
    case '3':return anyMark(progress,'satan');
    case '4':return progress.heartWins>=10;
    case '9':return progress.heartWins>0||anyMark(progress,'heart');
    case '11':return completed(progress,'7','greed');
    case '12':return progress.greedDonations>=1000;
    case '13':return anyMark(progress,'megaSatan');
    case '16':return anyMark(progress,'mother');
    default:return false;
  }
}

// Only character starting upgrades, not general item-pool unlock rewards.
export const STARTING_UPGRADES=[
  {id:'isaacD6',characterId:'0',name:'The D6 starting active',requirement:'Defeat Isaac as ??? (Blue Baby).',mark:{characterId:'4',id:'isaac'}},
  {id:'maggyPill',characterId:'1',name:'Full Health starting pill',requirement:'Complete challenge #32 Aprils Fool.',challenge:'aprilsFool'},
  {id:'cainClip',characterId:'2',name:'Paper Clip starting trinket',requirement:'Donate 68 coins to the Greed Donation Machine.',coins:68},
  {id:'eveRazor',characterId:'5',name:'Razor Blade starting active',requirement:'Donate 439 coins to the Greed Donation Machine.',coins:439},
  {id:'samsonHeart',characterId:'6',name:"Child's Heart starting trinket",requirement:'Complete challenge #34 Ultra Hard.',challenge:'ultraHard'},
  {id:'lazAnemic',characterId:'8',name:'Anemic starting effect',requirement:'Complete challenge #31 Backasswards.',challenge:'backasswards'},
  {id:'lostMantle',characterId:'10',name:'Innate Holy Mantle shield',requirement:'Donate 879 coins to the Greed Donation Machine. This is an innate effect in Repentance, not an inventory item.',coins:879},
  {id:'keeperNickel',characterId:'12',name:'Wooden Nickel starting active',requirement:'Defeat Isaac as Keeper.',mark:{characterId:'12',id:'isaac'}},
  {id:'keeperKey',characterId:'12',name:'Store Key starting trinket',requirement:'Defeat Satan as Keeper.',mark:{characterId:'12',id:'satan'}},
  {id:'keeperHush',characterId:'12',name:'Third Coin Heart and starting coin',requirement:'Defeat Hush as Keeper. Repentance raises starting health from 2 Coin Hearts to 3 and adds a starting coin.',mark:{characterId:'12',id:'hush'}}
];
export function startingUpgradeUnlocked(progress,upgrade){
  if(upgrade.mark)return completed(progress,upgrade.mark.characterId,upgrade.mark.id);
  if(upgrade.challenge)return progress.challenges[upgrade.challenge]===true;
  return progress.greedDonations>=upgrade.coins;
}
