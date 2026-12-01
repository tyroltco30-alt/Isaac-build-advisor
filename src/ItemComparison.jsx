import React from 'react';
import ShotEffects from './ShotEffects';
import ActiveAttacks from './ActiveAttacks';
import ProjectileAttacks from './ProjectileAttacks';
import {compareItem} from './item-comparison';
import {itemEffect} from './engine';
import {pickupAdvice} from './pickup-advice';

const number=value=>`≈${value.toFixed(2)}`;
const range=values=>values.map(value=>value.toFixed(2)).join('–');
function value(row,side) {
  if(row.kind==='number') return number(row[side]);
  if(row.kind==='range') return <><small>Random</small>{range(row[side])}</>;
  return row.kind==='na'?'N/A':row.kind==='unmodeled'?'Unmodeled':'Unverified';
}
function change(row,supported) {
  if(!supported) return 'Not modeled';
  if(row.kind==='range') return 'Varies';
  if(row.kind!=='number') return '—';
  if(row.delta===0) return 'No change';
  if(Math.abs(row.delta)<.005) return row.delta>0?'+<0.01':'−<0.01';
  return `${row.delta>0?'+':'−'}${Math.abs(row.delta).toFixed(2)}`;
}

export default function ItemComparison({character,inventory,item,abilityState,activeProfile,brotherInventories,onAdd,onClose,panelRef}) {
  const comparison=compareItem(character,inventory,item,{abilityState,activeProfile,brotherInventories});
  const advice=pickupAdvice(character,inventory,item,{abilityState,activeProfile,brotherInventories},comparison);
  const effect=itemEffect(item);
  return <section className="item-comparison" aria-labelledby="comparison-title" ref={panelRef} tabIndex={-1} onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();onClose();}}}>
    <div className="comparison-heading"><div><span className="eyebrow">WHAT IF I TAKE THIS?</span><h3 id="comparison-title">{item.name}</h3></div><button onClick={onClose} aria-label="Close item comparison">Close ×</button></div>
    <p className="comparison-intro">{character.name}{character.id==='tainted-8'?` · ${comparison.profiles[0].name}`:''} · Current character state · Estimated stats</p>
    <p className="comparison-help">Preview only. Your inventory stays the same until you add this item. Tears / second · Range in tiles.</p>
    {advice && <p className="warning"><strong>{advice.level}</strong> · {advice.reason}</p>}
    {!comparison.supported && <p className="warning">This item is not modeled. Its real effects may change your stats; the preview cannot estimate them.</p>}
    {comparison.supported && comparison.partial && <p className="warning">Partial comparison: your inventory contains unmodeled items. Their interactions may change the real result.</p>}
    {comparison.profiles.map(profile=><div key={profile.name}>
      {comparison.profiles.length>1 && <h4>{profile.name}</h4>}
      <table><caption className="comparison-caption">{profile.name}: estimated pickup comparison</caption><thead><tr><th scope="col">Stat</th><th scope="col">Current</th><th scope="col">With item</th><th scope="col">Change</th></tr></thead><tbody>{profile.rows.map(row=><tr key={row.stat}><th scope="row">{row.stat}</th><td>{value(row,'before')}</td><td>{comparison.supported?value(row,'after'):'Unknown'}</td><td className={comparison.supported&&row.kind==='number'&&row.delta!==0?(row.delta>0?'stat-increase':'stat-decrease'):''}>{change(row,comparison.supported)}</td></tr>)}</tbody></table>
      <ShotEffects profile={profile.shotsBefore} title="Current shot effects"/>
      <ShotEffects profile={profile.shotsAfter} title="Shot effects with this item"/>
      <ActiveAttacks profile={profile.shotsBefore} title="Current active-item attacks"/>
      <ActiveAttacks profile={profile.shotsAfter} title="Active-item attacks with this item"/>
      <ProjectileAttacks profile={profile.shotsBefore} title="Current conditional attack damage"/>
      <ProjectileAttacks profile={profile.shotsAfter} title="Conditional attack damage with this item"/>
    </div>)}
    {comparison.profiles.some(profile=>profile.rows.some(row=>row.kind==='range')) && <p className="comparison-help">Random values are possible ranges, not your observed run stats. The change depends on the actual roll.</p>}
    {effect?.note && <p className="effect-note">{effect.note}</p>}
    {brotherInventories && <p className="comparison-help">Pickup recipient: {activeProfile===1?'Esau':'Jacob'}. The table includes any shared Speed change.</p>}
    {comparison.paired && <p className="warning">Shared sandbox assumption: this preview applies the item to both brothers. Their in-game inventories are separate.</p>}
    {comparison.trackingNote && <p className="comparison-help">{comparison.trackingNote}</p>}
    <p className="comparison-help">Includes supported stats and separate attack estimates. Unchanged HUD totals can reflect a cap or a separate attack effect. Health, unverified attacks and most synergies may be missing.</p>
    <button className="comparison-add" disabled={comparison.owned} onClick={()=>onAdd(item)}>{comparison.owned?'Already in your build':`Add ${item.name} to build`}</button>
  </section>;
}
