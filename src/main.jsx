import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import items from './data/items.json';
import characters from './data/characters.json';
import taintedCharacters from './data/tainted-characters.json';
import {flipRoster} from './roster';
import {sanitizeAbilityState,withInventory,switchInventory,resetTrackedRun} from './character-abilities';
import { itemEffect, restore } from './engine';
import './style.css';
import RunDashboard from './RunDashboard';
import CharacterSelection from './CharacterSelection';
import './character-selection.css';

const KEY = 'isaac-advisor-v1';
const supportedItemCount = items.filter(itemEffect).length;
const allCharacters = [...characters,...taintedCharacters];
function load() { try { return restore(localStorage.getItem(KEY), allCharacters, items); } catch { return null; } }
function App() {
  const [run, setRun] = useState(load);
  const [selected, setSelected] = useState(characters[0].id);
  const [roster, setRoster] = useState('original');
  const [query, setQuery] = useState('');
  const [numericOnly, setNumericOnly] = useState(false);
  const [notice, setNotice] = useState('');
  const [storageWarning, setStorageWarning] = useState('');
  useEffect(() => { try { if (run) localStorage.setItem(KEY, JSON.stringify(run)); else localStorage.removeItem(KEY); } catch { setStorageWarning('Browser storage is unavailable. This run will not survive refresh.'); } }, [run]);
  const character = allCharacters.find(c => c.id === (run?.characterId ?? selected));
  const starting = items.filter(i => character.startingItems.includes(i.name));
  const collected = items.filter(i => run?.itemIds.includes(i.id) && !starting.some(start => start.id === i.id));
  const all = [...starting, ...collected];
  const brotherInventories = run?.characterId === '16'
    ? [0, 1].map(index => items.filter(item => run.formItemIds[index].includes(item.id)))
    : undefined;
  const filtered = items.filter(i => (!numericOnly || itemEffect(i)) && `${i.name} ${i.id} ${i.tagline} ${i.description}`.toLowerCase().includes(query.toLowerCase()));
  function add(item) { if (all.some(i => i.id === item.id)) return; setRun(r => withInventory(r,[...r.itemIds,item.id])); setNotice(`${item.name} added.`); }
  function start() { setRun(resetTrackedRun({version:1,characterId:selected,itemIds:[]})); setQuery(''); }
  function turnPage() { const next = flipRoster(selected,characters,taintedCharacters); setRoster(next.roster); setSelected(next.selectedId); }
  return <div className={`app ${!run ? 'choosing' : 'in-run'}`}><header><div className="sigil" aria-hidden="true">✧</div><div><span className="eyebrow">REPENTANCE · BUILD COMPANION</span><h1>Isaac Build Advisor</h1><p>A little room for questionable combinations.</p></div></header>
    {storageWarning && <p role="alert" className="warning">{storageWarning}</p>}
    {!run ? <CharacterSelection roster={roster} onFlip={turnPage} characters={roster === 'tainted' ? taintedCharacters : characters} character={character} selected={selected} onSelect={setSelected} onStart={start}><SourceNotes character={character}/></CharacterSelection> : <RunDashboard sharedItemIds={Object.values(run.formItemIds ?? {}).flat()} catalog={items} brotherInventories={brotherInventories} abilityState={run.abilityState} activeProfile={run.activeProfile} onAbilityChange={(key,value)=>setRun(r=>({...r,abilityState:sanitizeAbilityState(r.characterId,{...r.abilityState,[key]:value})}))} onFormChange={index=>setRun(r=>switchInventory(r,index))} character={character} starting={starting} collected={collected} all={all} filtered={filtered} query={query} numericOnly={numericOnly} onQuery={setQuery} onNumericOnly={setNumericOnly} onAdd={add} onRemove={item=>{setRun(r=>withInventory(r,r.itemIds.filter(id=>id!==item.id)));setNotice(`${item.name} removed.`);}} onReset={()=>{setRun(resetTrackedRun);setNotice('Build reset to starting equipment.');}} onChangeCharacter={()=>{setRun(null);setSelected(character.id);setRoster(character.roster === 'tainted' ? 'tainted' : 'original');}} notice={notice} supportedItemCount={supportedItemCount}><SourceNotes character={character}/></RunDashboard>}
    <footer>College prototype · Items: supplied documents · Starting stats: Binding of Isaac Wiki (wiki.gg) · No network services</footer></div>;
}

function SourceNotes({character}) {return <details className="source-notes"><summary>Read character source notes, equipment & conditions</summary><p className="muted">Source text may include other editions. Follow explicitly marked Repentance rules; conditional unlocks are not automatically equipped.</p>{character.notes.map(n => <p key={n.paragraph}>{n.text}</p>)}</details>;}
createRoot(document.getElementById('root')).render(<App/>);








