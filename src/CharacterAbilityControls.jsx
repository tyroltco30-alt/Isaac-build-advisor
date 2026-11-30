import React from 'react';
import {itemControls} from './item-state';
import {ABILITY_CONTROLS,sanitizeAbilityState} from './character-abilities';

export default function CharacterAbilityControls({character,inventory=[],abilityState,activeProfile,brotherInventories,sharedItemIds,onAbilityChange,onFormChange}) {
  const controls=[...(ABILITY_CONTROLS[character.id] || []), ...itemControls(character,inventory,activeProfile,abilityState,sharedItemIds)];
  const state=sanitizeAbilityState(character.id,abilityState);
  if(!controls.length && character.id!=='tainted-8' && !brotherInventories) return null;
  return <section className="run-ability-controls" aria-label="Character ability state"><div><span className="eyebrow">CHARACTER STATE</span><h3>Keep the run in sync</h3><p>Update these controls to match your game. Triggers and timers are manual.</p></div>
    {brotherInventories && <div className="ability-control">
      <label htmlFor="pickup-recipient">Pickup recipient</label>
      <select id="pickup-recipient" value={activeProfile} onChange={event=>onFormChange(Number(event.target.value))}>
        <option value={0}>Jacob ({brotherInventories[0].length} items)</option>
        <option value={1}>Esau ({brotherInventories[1].length} items)</option>
      </select>
      <small>The selected brother’s inventory is shown below. Both stat profiles stay visible. Older shared saves assign existing pickups to Jacob.</small>
    </div>}
    {character.id==='tainted-8' && <div className="ability-control"><label htmlFor="lazarus-form">Active Lazarus form</label><select id="lazarus-form" value={activeProfile===1?1:0} onChange={e=>onFormChange(Number(e.target.value))}><option value={0}>Tainted Lazarus · living</option><option value={1}>Dead Tainted Lazarus</option></select><small>Items you add belong to this form. Dogma’s stat bonuses apply to both forms. Switching preserves the other inventory; update room changes and Flip manually. Other shared quest effects and Birthright are outside the model.</small></div>}
    {controls.map(control=><div className="ability-control" key={control.key}>
      {control.type==='toggle' ? <label className="ability-toggle"><input type="checkbox" checked={state[control.key] ?? control.default} onChange={e=>onAbilityChange(control.key,e.target.checked)}/>{control.label}</label> : control.type==='select' ? <><label htmlFor={`ability-${control.key}`}>{control.label}</label><select id={`ability-${control.key}`} value={state[control.key] ?? control.default} onChange={e=>onAbilityChange(control.key,Number(e.target.value))}>{control.options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></> : <><label htmlFor={`ability-${control.key}`}>{control.label}</label><input id={`ability-${control.key}`} type="number" min={control.min} max={control.max} step={control.step} value={state[control.key] ?? control.default} onChange={e=>onAbilityChange(control.key,e.target.value===''?control.default:Number(e.target.value))}/></>}
      <small>{control.help}</small>
    </div>)}
  </section>;
}
