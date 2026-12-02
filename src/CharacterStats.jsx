import React from 'react';
import ShotEffects from './ShotEffects';
import ActiveAttacks from './ActiveAttacks';
import ProjectileAttacks from './ProjectileAttacks';
import { STATS, calculateBuild } from './engine';
import statModel from './data/stat-model.json' with { type: 'json' };

export function CurrentStats({character, items, abilityState, activeProfile, brotherInventories}) {
  const build = calculateBuild(character, items,{abilityState,activeProfile,brotherInventories});
  return <section className="starting-stats" aria-label={`${character.name} total stats`}>
    <span className="eyebrow">CURRENT BUILD · ESTIMATED TOTALS</span>
    <p className="muted">Starting stats, supported items and selected character state combined. Tears is attacks/second; Range is tiles.</p>
    {build.profiles.map(profile => <div key={profile.name}>
      {build.profiles.length > 1 && <h3>{profile.name}</h3>}
      <dl className="baseline-grid">{STATS.map(stat => <div key={stat}><dt>{stat}</dt><dd>{profile.notApplicableStats?.includes(stat)?'N/A':profile.unmodeledStats?.includes(stat)?<small>Unmodeled</small>:Number.isFinite(profile.stats[stat]) ? `≈${profile.stats[stat].toFixed(2)}` : profile.ranges?.[stat] ? <><span>Random</span><small>{profile.ranges[stat].map(v => v.toFixed(2)).join('–')}</small></> : 'Unverified'}</dd></div>)}</dl>
      <ShotEffects profile={profile}/>
      <ActiveAttacks profile={profile}/>
      <ProjectileAttacks profile={profile}/>
    </div>)}
    {build.unsupported.length > 0 ? <p className="warning">Partial estimate: {build.unsupported.length} item{build.unsupported.length === 1 ? ' is' : 's are'} not modeled. Their effects may change these totals.</p> : <p className="muted">{build.modeled.length} added item{build.modeled.length === 1 ? '' : 's'} modeled. Update supported character and item effects with the manual controls. Timers and game triggers are manual.</p>}
    {build.paired && <p className="warning">Shared sandbox assumption: every added item is applied to both brothers for comparison. In-game they have separate inventories; shared Speed mechanics are not modeled.</p>}
    {build.trackingNote && <p className="warning">{build.trackingNote}</p>}
    {character.id === '9' && <p className="muted">Eden has no generated seed or starting items here. Ranges estimate the random base plus your added items.</p>}
    <details><summary>Calculation details & limitations</summary>
      <p>Regular damage upgrades use the wiki’s square-root formula with the character multiplier. Sacred Heart multiplies damage by 2.3, then adds 1. Cricket’s Head applies its multiplier after that. Item order does not change the result.</p>
      <p>Tears uses the internal Tears formula and character fire-rate multiplier, with the regular Tears cap. Speed is limited to 0.1–2; Shot Speed has a 0.6 minimum. Fixed starting equipment is included once.</p>
      <p>Damage is the damage stat, not DPS. Supported character effects use the manual controls above; triggers and timers are not automatic. Special attacks, health changes and other unsupported effects remain outside this model. Starting upgrades earned in your tracker are included.</p>
      <p>For replacement weapons, Damage shows the underlying tear-damage stat. Firing-rate estimates cover supported combinations. Bomb damage, beam ticks, projectile counts and attack geometry require separate calculations.</p>
      {build.unsupported.length > 0 && <p><strong>Not modeled:</strong> {build.unsupported.map(i => i.name).join(', ')}.</p>}
      {statModel.sources.map(source => <p key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></p>)}
    </details>
  </section>;
}

function valueText(value, stat) {
  if (!Number.isFinite(value)) return 'Unverified';
  return stat === 'Tears' ? `≈${value.toFixed(2)}` : String(value);
}
export function StartingStats({character, compact = false}) {
  const profiles = character.statProfiles || [{name:character.name,stats:character.startingStats,mechanics:character.statMechanics}];
  return <section className="starting-stats" aria-label={`${character.name} starting stats`}>
    <span className="eyebrow">REPENTANCE STARTING SNAPSHOT</span>
    <p className="muted">{compact ? 'Tears / second · Range in tiles · ≈ calculated value' : 'Starting profile, including earned tracker upgrades. Damage includes the character multiplier; Tears is attacks/second; Range is tiles. Calculated fire rates are marked ≈.'}</p>
    {profiles.map(profile => <div key={profile.name}>
      {profiles.length > 1 && <h3>{profile.name}</h3>}
      <dl className="baseline-grid">{STATS.map(stat => <div key={stat}><dt>{stat}</dt><dd>{profile.notApplicableStats?.includes(stat) ? <span title="Not applicable to this form">N/A</span> : Number.isFinite(profile.stats[stat]) ? valueText(profile.stats[stat],stat) : character.statRanges?.[stat] ? <><span>Random</span><small>{character.statRanges[stat].map(v => v.toFixed(2)).join('–')}{stat === 'Tears' ? ' ≈ attacks/s' : ''}</small></> : 'Unverified'}</dd></div>)}</dl>
      {profile.health && <p className="muted">Starting health: {profile.health}</p>}
      {!compact && <details><summary>{profile.name} internal mechanics</summary><p>Base damage: {profile.mechanics.baseDamage ?? 'Random'} · character multiplier: ×{profile.mechanics.damageMultiplier} · fixed damage adjustment: {profile.mechanics.flatDamage ?? 'Random'}.</p><p>Internal Tears modifier: {profile.mechanics.tearsModifier ?? 'Random'} · fire-rate multiplier: ×{profile.mechanics.fireRateMultiplier}. These are not displayed starting Damage or attacks/second.</p></details>}
    </div>)}
    {compact ? <details><summary>How these stats are calculated</summary>{character.statNotes.map(note => <p key={note}>{note}</p>)}{profiles.map(profile => <p key={profile.name}><strong>{profile.name}:</strong> Base damage {profile.mechanics.baseDamage ?? 'Random'} · damage multiplier ×{profile.mechanics.damageMultiplier} · fixed damage adjustment {profile.mechanics.flatDamage ?? 'Random'} · internal Tears {profile.mechanics.tearsModifier ?? 'Random'} · fire-rate multiplier ×{profile.mechanics.fireRateMultiplier}.</p>)}</details> : character.statNotes.map(note => <p className="muted" key={note}>{note}</p>)}
    <details><summary>Wiki sources · checked {character.verification.checked}</summary><p>{character.verification.edition}. Data is stored locally; these optional reference links require internet.</p>{character.wikiSources.map(source => <p key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></p>)}</details>
  </section>;
}
export function CharacterInfo({character}) {
  return <section className="character-info"><h3>Starting health</h3><p>{character.startingHealth}</p><h3>Starting equipment & abilities</h3><p><strong>Fixed items:</strong> {character.startingItems.join(', ') || (character.id === '9' ? 'Random active and passive item (not generated)' : 'None')}</p><p><strong>Pickups:</strong> {character.startingPickups}</p><p>{character.specialAbilities}</p>{character.startingTrinkets?.length>0 && <><h3>Starting trinkets</h3><p>{character.startingTrinkets.join(', ')}</p></>}{character.startingEffects?.length>0 && <><h3>Starting effects</h3><ul>{character.startingEffects.map(effect=><li key={effect}>{effect}</li>)}</ul></>}{character.appliedStartingUpgrades?.length>0 && <><h3>Applied starting upgrades</h3><ul>{character.appliedStartingUpgrades.map(upgrade=><li key={upgrade.id}>{upgrade.name}</li>)}</ul></>}{character.conditionalEquipment.length > 0 && <><h3>Starting upgrade requirements</h3><ul>{character.conditionalEquipment.map(note => <li key={note}>{note}</li>)}</ul></>}</section>;
}
