import React, { useState } from 'react';
import items from './data/items.json';
import {importBuild} from './build-transfer.js';
import {filterItems} from './item-search.js';
import characters from './data/characters.json';
import taintedCharacters from './data/tainted-characters.json';
import {flipRoster} from './roster';
import {sanitizeAbilityState,withInventory,switchInventory,resetTrackedRun} from './character-abilities';
import { itemEffect } from './engine';
import FileSelection,{SaveBuildBar} from './FileSelection';
import {readFiles,writeFiles,saveFile,openFile,renameFile,deleteFile,hasUnsavedChanges} from './saved-runs';
import RunDashboard from './RunDashboard';
import CharacterProgress,{CharacterUnlockSummary} from './CharacterProgress';
import {readProgress,writeProgress,sanitizeProgress,emptyProgress} from './character-progress';
import CharacterSelection from './CharacterSelection';
import {startingLoadout} from './starting-loadout';
import './character-selection.css';

const supportedItemCount = items.filter(itemEffect).length;
const allCharacters = [...characters,...taintedCharacters];
function load(){try{return readFiles(localStorage,allCharacters,items);}catch{return {workspace:{version:1,files:[],draft:null,activeFileId:null},warning:'Browser storage is unavailable. Builds can only be kept for this visit.'};}}
export default function App() {
  const [initial] = useState(load);
  const [workspace,setWorkspace] = useState(initial.workspace);
  const [screen,setScreen] = useState('files');
  const [returnScreen,setReturnScreen] = useState('files');
  const [progressCharacter,setProgressCharacter] = useState('0');
  const [progressInitial] = useState(()=>{try{return readProgress(localStorage,allCharacters);}catch{return {progress:emptyProgress(),warning:'Character progress storage is unavailable.'};}});
  const [progress,setProgress] = useState(progressInitial.progress);
  const [progressWarning,setProgressWarning] = useState(progressInitial.warning);
  const [progressNotice,setProgressNotice] = useState('');
  function changeProgress(next){
    const clean=sanitizeProgress(next,allCharacters);
    let persisted=false;try{persisted=writeProgress(localStorage,clean);}catch{}
    setProgress(clean);
    setProgressWarning(persisted?'':'Character progress is kept for this visit only. Browser storage is unavailable or full.');
    setProgressNotice(persisted?'Progress saved in this browser.':'Progress updated for this visit.');
  }
  function openProgress(characterId){setReturnScreen(screen);setProgressCharacter(characterId);setPending(null);setScreen('progress');}

  const [selected,setSelected] = useState(characters[0].id);
  const [roster,setRoster] = useState('original');
  const [query,setQuery] = useState('');
  const [numericOnly,setNumericOnly] = useState(false);
  const [itemType,setItemType] = useState('both');
  const [notice,setNotice] = useState('');
  const [storageWarning,setStorageWarning] = useState(initial.warning);
  const [pending,setPending] = useState(null);
  const run=workspace.draft;
  function commit(next){
    let persisted=false;
    try{persisted=writeFiles(localStorage,next);}catch{}
    setStorageWarning(persisted?'':'Browser storage is unavailable or full. Changes are kept for this visit only; saved files may not survive refresh.');
    setWorkspace(next);
    return persisted;
  }
  function setRun(update){commit({...workspace,draft:typeof update==='function'?update(run):update});}
  function perform(action){
    if(action.kind==='start')commit({...workspace,draft:resetTrackedRun({version:1,characterId:selected,itemIds:[]}),activeFileId:null});
    else commit(openFile(workspace,action.id));
    setScreen('run');setQuery('');setNumericOnly(false);setItemType('both');setNotice('');setPending(null);
  }
  function request(action){if(hasUnsavedChanges(workspace))setPending(action);else perform(action);}
  function saveBuild(name,asNew){
    const id=!asNew&&workspace.activeFileId?workspace.activeFileId:crypto.randomUUID();
    const next=saveFile(workspace,{id,name,now:new Date().toISOString()},allCharacters,items);
    const persisted=commit(next);
    setNotice(persisted?'Build saved. It is ready in File select.':'Build kept for this visit only. Browser storage could not save it.');
  }
  const baseCharacter = allCharacters.find(c => c.id === (screen==='characters' ? selected : run?.characterId ?? selected));
  const character = startingLoadout(baseCharacter,progress);
  const starting = items.filter(i => character.startingItems.includes(i.name));
  const collected = items.filter(i => run?.itemIds.includes(i.id) && !starting.some(start => start.id === i.id));
  const all = [...starting, ...collected];
  const brotherInventories = run?.characterId === '16'
    ? [0, 1].map(index => items.filter(item => run.formItemIds[index].includes(item.id)))
    : undefined;
  const filtered = filterItems(items,{query,numericOnly,itemType});
  function add(item) { if (all.some(i => i.id === item.id)) return; setRun(r => withInventory(r,[...r.itemIds,item.id])); setNotice(`${item.name} added.`); }
  function start() { request({kind:'start'}); }
  function turnPage() { const next = flipRoster(selected,characters,taintedCharacters); setRoster(next.roster); setSelected(next.selectedId); }
  return <div className={`app ${screen==='run' ? 'in-run' : 'choosing'}`}><header><div className="sigil" aria-hidden="true">✧</div><div><span className="eyebrow">REPENTANCE · BUILD COMPANION</span><h1>Isaac Build Advisor</h1><p>A little room for questionable combinations.</p></div></header>
    <nav className="app-navigation" aria-label="Main pages"><button aria-current={screen==='files'?'page':undefined} onClick={()=>{setPending(null);setScreen('files');}}>Saved files</button><button aria-current={screen==='progress'?'page':undefined} onClick={()=>{if(screen!=='progress')openProgress(character.id);}}>Unlock tracker</button>{screen!=='run' && run && <button onClick={()=>{setPending(null);setScreen('run');}}>Return to build</button>}</nav>
    {storageWarning && <p role="alert" className="warning">{storageWarning}</p>}
    {screen!=='run' && notice && <p role="status" className="files-notice">{notice}</p>}
    {pending && <section className="replace-working-copy" role="alert" aria-labelledby="replace-title"><h2 id="replace-title">Replace your working copy?</h2><p>Your current build has changes that are not in a saved file. Opening another build or starting fresh will replace those changes. Existing saved files will stay.</p><div><button onClick={()=>{setPending(null);setScreen('run');setNotice('Save your current build before switching files.');}}>Go back and save</button><button onClick={()=>perform(pending)}>Continue without saving</button><button autoFocus onClick={()=>setPending(null)}>Cancel</button></div></section>}
    {screen==='progress' ? <CharacterProgress characters={allCharacters} progress={progress} onChange={changeProgress} initialCharacterId={progressCharacter} onBack={()=>setScreen(returnScreen)} storageWarning={progressWarning} notice={progressNotice}/> : screen==='files' ? <FileSelection workspace={workspace} characters={allCharacters} onImport={build=>{const next=importBuild(workspace,build,{id:crypto.randomUUID(),now:new Date().toISOString()});const ok=commit(next);setNotice(ok?'Build imported as a new saved file.':'Build imported for this visit only. Export it before leaving.');}} onNew={()=>{setSelected(characters[0].id);setRoster('original');setScreen('characters');setNotice('');}} onContinue={()=>{setScreen('run');setNotice('');}} onOpen={id=>request({kind:'open',id})} onRename={(id,name)=>{const ok=commit(renameFile(workspace,id,name));setNotice(ok?'File renamed.':'Renamed for this visit only.');}} onDelete={id=>{const ok=commit(deleteFile(workspace,id));setNotice(ok?'Saved file deleted.':'File removed for this visit only.');}}/> : screen==='characters' ? <><button className="back-to-files" onClick={()=>setScreen('files')}>← Back to file select</button><CharacterUnlockSummary character={character} progress={progress} onOpen={()=>openProgress(character.id)}/><CharacterSelection roster={roster} onFlip={turnPage} characters={roster === 'tainted' ? taintedCharacters : characters} character={character} selected={selected} onSelect={setSelected} onStart={start}><SourceNotes character={character}/></CharacterSelection></> : <><SaveBuildBar key={`${workspace.activeFileId??'draft'}-${run.characterId}`} workspace={workspace} character={character} onSave={saveBuild} onFiles={()=>{setScreen('files');setNotice('');}}/><RunDashboard sharedItemIds={Object.values(run.formItemIds ?? {}).flat()} catalog={items} brotherInventories={brotherInventories} abilityState={run.abilityState} activeProfile={run.activeProfile} onAbilityChange={(key,value)=>setRun(r=>({...r,abilityState:sanitizeAbilityState(r.characterId,{...r.abilityState,[key]:value})}))} onFormChange={index=>setRun(r=>switchInventory(r,index))} character={character} starting={starting} collected={collected} all={all} filtered={filtered} query={query} numericOnly={numericOnly} itemType={itemType} onItemType={setItemType} onQuery={setQuery} onNumericOnly={setNumericOnly} onAdd={add} onRemove={item=>{setRun(r=>withInventory(r,r.itemIds.filter(id=>id!==item.id)));setNotice(`${item.name} removed.`);}} onReset={()=>{setRun(resetTrackedRun);setNotice('Build reset to starting equipment.');}} onChangeCharacter={()=>{setScreen('characters');setSelected(character.id);setRoster(character.roster === 'tainted' ? 'tainted' : 'original');}} notice={notice} supportedItemCount={supportedItemCount}><SourceNotes character={character}/></RunDashboard></>}
    <footer>College prototype · Items: supplied documents · Starting stats: Binding of Isaac Wiki (wiki.gg) · No network services</footer></div>;
}

function SourceNotes({character}) {return <details className="source-notes"><summary>Read character source notes, equipment & conditions</summary><p className="muted">Source text may include other editions. Follow explicitly marked Repentance rules; starting upgrades earned in your tracker are included in the character loadout. Other conditions are not assumed.</p>{character.notes.map(n => <p key={n.paragraph}>{n.text}</p>)}</details>;}
