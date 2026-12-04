import React, {useEffect, useRef, useState} from 'react';
import {CurrentStats, CharacterInfo} from './CharacterStats';
import {CharacterPortrait} from './CharacterSelection';
import {itemEffect} from './engine';
import CharacterAbilityControls from './CharacterAbilityControls';
import ItemComparison from './ItemComparison';
import BuildInsights from './BuildInsights';
import PickupAdvice from './PickupAdvice';
import './run-dashboard.css';

function InventoryItem({item, fixed, onRemove}) {
  const effect = itemEffect(item);
  return <article className="inventory-card">
    <div className="inventory-card-top"><span className="run-item-number">#{item.id}</span><span className={`effect-label ${effect?'has-stats':''}`}>{fixed?'Starting item':effect?'Stat effects':'Description only'}</span>{!fixed && <button className="remove-pickup" onClick={onRemove} aria-label={`Remove ${item.name}`} title={`Remove ${item.name}`}>×</button>}</div>
    <h3>{item.name}</h3><p className="pickup-quote">{item.tagline}</p>
    <details><summary>Item details</summary><p>{item.description}</p>{effect?.note && <p className="effect-note">{effect.note}</p>}{!effect && <p className="effect-note">Not included in calculated totals.</p>}</details>
  </article>;
}

export default function RunDashboard({character,starting,collected,all,catalog,filtered,query,numericOnly,itemType,onItemType,onQuery,onNumericOnly,onAdd,onRemove,onReset,onChangeCharacter,notice,supportedItemCount,abilityState,activeProfile,brotherInventories,sharedItemIds,onAbilityChange,onFormChange,children}) {
  const searchInput = useRef(null);
  const [visibleCount,setVisibleCount] = useState(30);
  const [comparisonItem,setComparisonItem] = useState(null);
  const comparisonRef=useRef(null);
  useEffect(()=>{if(comparisonItem) comparisonRef.current?.focus();},[comparisonItem]);
  function closeComparison(){setComparisonItem(null);searchInput.current?.focus();}
  function addPickup(item){onAdd(item);if(comparisonItem?.id===item.id) closeComparison();}
  const modeled = collected.filter(itemEffect).length;
  return <div className="run-dashboard">
    <section className="run-heading" aria-labelledby="run-title">
      <div className="run-identity"><div className="run-portrait"><CharacterPortrait id={character.portraitId ?? character.id} tainted={character.roster==='tainted'}/></div><div><span className="eyebrow">IN THE BASEMENT</span><h2 id="run-title">{character.name}</h2><p>{character.id==='tainted-8'?`Active form: ${activeProfile===1?'Dead Tainted Lazarus':'Tainted Lazarus · living'}`:'Your items. Your build. One questionable run.'}</p></div></div>
      <div className="run-actions"><button onClick={onChangeCharacter}>Change character</button></div>
    </section>
    <div className="run-overview"><div><span>TRACKED ITEMS</span><strong>{all.length}<small>{starting.length} starting · {collected.length} collected</small></strong></div><div><span>NUMERIC COVERAGE</span><strong>{modeled}<small>of {collected.length} collected items modeled</small></strong></div><div><span>STARTING HEALTH</span><strong className="run-health">{character.startingHealth}</strong><small>Reference only · health changes aren’t tracked</small></div></div>
    {(character.startingTrinkets?.length>0 || character.startingEffects?.length>0) && <section className="run-loadout-extras" aria-label="Unlocked starting trinkets and effects">{character.startingTrinkets?.length>0 && <p><strong>Starting trinkets:</strong> {character.startingTrinkets.join(', ')}</p>}{character.startingEffects?.length>0 && <p><strong>Starting effects:</strong> {character.startingEffects.join(' ')}</p>}</section>}
    <details className="run-character-notes"><summary>Character rules & starting loadout</summary><CharacterInfo character={character}/><p className="muted">{character.equipmentNote}</p>{children}</details>
    <CharacterAbilityControls sharedItemIds={sharedItemIds} inventory={all} character={character} abilityState={abilityState} activeProfile={activeProfile} brotherInventories={brotherInventories} onAbilityChange={onAbilityChange} onFormChange={index=>{if(brotherInventories)setComparisonItem(null);onFormChange(index);}}/>
    <nav className="run-jump-bar" aria-label="Run sections">
      <a href="#coverage-heading">Coverage</a>
      <a href="#inventory-heading">Build</a>
      <a href="#stats-heading">Stats</a>
      <a href="#catalog-heading">Items</a>
    </nav>
    <main className="run-workspace">
      <section className="run-panel coverage-panel"><span className="eyebrow">WHAT’S INCLUDED</span><h3 id="coverage-heading">Effects & coverage</h3><p>Stats are calculated from supported effects. Special attacks, health changes, and character triggers may be missing.</p>{collected.length>0 && <details><summary>Review {collected.length} collected item{collected.length===1?'':'s'}</summary>{collected.map(item=><div className="coverage-entry" key={item.id}><strong>{item.name}</strong><p>{itemEffect(item)?.note || (itemEffect(item)?'Stat modifiers included; secondary effects may be omitted.':'Not modeled in totals. See item details for its described effects.')}</p></div>)}</details>}<details><summary>About the data & current limits</summary><p>719 unique IDs from 720 source records. ID 474 conflicts between Broken Glass Cannon and Tonsil; the Tonsil record was excluded. A truncated item name and mixed-version descriptions are retained from the original source.</p><p>{supportedItemCount} items have numeric stat or attack support. Supported character effects can be set manually. Other character mechanics and conditional unlocks are documented rather than simulated. Pickup advice covers selected interactions and stat trade-offs.</p></details></section>
      <section className="run-panel inventory-panel" aria-labelledby="inventory-heading"><div className="run-panel-heading"><div><span className="eyebrow">01 / INVENTORY</span><h2 id="inventory-heading">{brotherInventories ? (activeProfile===1?'Esau’s inventory':'Jacob’s inventory') : 'Your build'}</h2></div><div className="build-tools"><button className="text-action" onClick={()=>searchInput.current?.focus()}>Find an item <span aria-hidden="true">↗</span></button><button className="reset-run" onClick={()=>{setComparisonItem(null);onReset();}}>Reset build</button></div></div>
        {starting.length>0 && <><div className="inventory-subheading"><h3>Starting equipment</h3><span>Always included</span></div><div className="inventory-grid">{starting.map(item=><InventoryItem key={item.id} item={item} fixed/>)}</div></>}
        {collected.length>0 ? <><div className="inventory-subheading"><h3>Collected items</h3><span>{collected.length} in your inventory</span></div><div className="inventory-grid">{collected.map(item=><InventoryItem key={item.id} item={item} onRemove={()=>onRemove(item)}/>)}</div></> : <div className="inventory-empty"><span aria-hidden="true">✧</span><h3>A fresh start.</h3><p>Find an item below to add your first pickup.<br/>Your totals will update as the build takes shape.</p><button onClick={()=>searchInput.current?.focus()}>Add your first item →</button></div>}
      </section>
      <section className="run-panel run-stats-panel"><div className="run-panel-heading"><div><span className="eyebrow">YOUR BUILD AT A GLANCE</span><h2 id="stats-heading">Total stats</h2></div><span className="estimate-badge">Estimated</span></div><CurrentStats character={character} items={collected} abilityState={abilityState} activeProfile={activeProfile} brotherInventories={brotherInventories}/>
        <details className="insights-disclosure"><summary>Build insights <span>Gains, trade-offs and coverage</span></summary><BuildInsights character={character} inventory={collected} abilityState={abilityState} activeProfile={activeProfile} brotherInventories={brotherInventories}/></details>
      </section>
      <section className="run-panel run-catalog" aria-labelledby="catalog-heading"><div className="run-panel-heading"><div><span className="eyebrow">02 / ITEM ARCHIVE</span><h2 id="catalog-heading">{character.id==='tainted-2'?'What did you craft?':'What did you find?'}</h2></div><span className="catalog-count">719 items</span></div><p className="catalog-intro">{character.id==='tainted-2'?'Search an item you crafted in game and add it here. Recipes are not generated.':'Search a pickup and add it to your build.'}</p>
        <label htmlFor="run-item-search" className="run-search-label">Find items by name, ID, or effect</label><div className="run-search"><span aria-hidden="true">⌕</span><input ref={searchInput} id="run-item-search" type="search" value={query} placeholder="Try Pentagram, homing, or 51…" onChange={e=>{onQuery(e.target.value);setVisibleCount(30);}}/></div>
        <div className="run-catalog-tools"><label htmlFor="run-item-type">Item type <select id="run-item-type" value={itemType} onChange={e=>{onItemType(e.target.value);setVisibleCount(30);}}><option value="both">Both</option><option value="active">Active</option><option value="passive">Passive</option></select></label><label><input type="checkbox" checked={numericOnly} onChange={e=>{onNumericOnly(e.target.checked);setVisibleCount(30);}}/> Numeric effects only</label><span>{filtered.length} results</span></div>
        <PickupAdvice character={character} inventory={all} catalog={catalog} filtered={filtered} query={query} context={{abilityState,activeProfile,brotherInventories}} onCompare={setComparisonItem}/>
        {comparisonItem && !all.some(item=>item.id===comparisonItem.id) && <ItemComparison character={character} inventory={collected} item={comparisonItem} abilityState={abilityState} activeProfile={activeProfile} brotherInventories={brotherInventories} onAdd={addPickup} onClose={closeComparison} panelRef={comparisonRef}/>}
        <div className="run-search-results">{filtered.length===0 ? <div className="search-empty"><h3>No items found.</h3><p>Try a different name, ID, or effect.</p><button onClick={()=>{onQuery('');onNumericOnly(false);onItemType('both');setVisibleCount(30);}}>Clear filters</button></div> : filtered.slice(0,visibleCount).map(item=>{
          const effect=itemEffect(item), added=all.some(i=>i.id===item.id);
          return <article className="catalog-pickup" key={item.id}><span className="catalog-item-id">{item.id}</span><div className="catalog-pickup-copy"><h3>{item.name}</h3><p className="pickup-quote">{item.tagline}</p><span className={`effect-label ${effect?'has-stats':''}`}>{effect?'Stat effects supported':'Description only'}</span><details><summary>Effects & details</summary><p>{item.description}</p>{effect?.note && <p className="effect-note">{effect.note}</p>}</details></div><div className="catalog-pickup-actions"><button className="pickup-compare" disabled={added} onClick={()=>setComparisonItem(item)} aria-label={`Compare ${item.name}`} aria-expanded={comparisonItem?.id===item.id}>Compare</button><button className={`pickup-add ${added?'is-added':''}`} disabled={added} onClick={()=>addPickup(item)} aria-label={added?`${item.name} is in your build`:`Add ${item.name}`}>{added?'✓ Added':'+ Add'}</button></div></article>;
        })}</div>
        {visibleCount<filtered.length && <button className="more-items" onClick={()=>setVisibleCount(n=>n+30)}>Show more items <span>Showing {Math.min(visibleCount,filtered.length)} of {filtered.length}</span></button>}
        <p className="catalog-coverage-note">{supportedItemCount} items currently have stat support. Other effects remain available as descriptions.</p>
      </section>
    </main>
    <p role="status" aria-live="polite" className="run-notice">{notice}</p>
  </div>;
}
