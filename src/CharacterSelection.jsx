import React from 'react';
import {StartingStats, CharacterInfo} from './CharacterStats';

// Original line drawings, not official game sprites. Kept local and vector-based.
export function CharacterPortrait({id, large = false, tainted = false}) {
  const n = Number(id);
  if (n === 14) return <svg className={`character-portrait ${large ? 'large' : ''}`} viewBox="0 0 100 110" fill="none" aria-hidden="true">
    <ellipse cx="50" cy="102" rx="24" ry="4" fill="currentColor" opacity=".12"/>
    <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M49 66 49 88M38 72 30 77 26 87M62 72 69 77 74 87M40 88 38 99 31 100M58 88 61 99 68 100" strokeWidth="5"/>
      <path d="M49 66 49 88M38 72 30 77 26 87M62 72 69 77 74 87M40 88 38 99 31 100M58 88 61 99 68 100" stroke="#eee4ce" strokeWidth="2"/>
      <path d="M38 69Q50 65 62 69L61 84 51 89 38 84Z" fill="#eee4ce"/>
      <path d="M49 70 49 85M40 73 46 75M53 75 60 73M40 79 46 81M53 81 60 79" strokeWidth="2"/>
      <path d="M37 87 49 90 62 87 59 93 51 94 43 93Z" fill="#eee4ce"/>
      <path d="M23 36C23 18 34 10 50 10S78 20 77 39L74 53 65 58 63 67Q50 73 37 67L35 58 26 54Z" fill="#eee4ce"/>
      <path d="M29 38Q34 30 43 35L44 45Q37 51 30 46ZM56 35Q66 30 71 38L70 46Q63 51 56 45Z" fill="currentColor" strokeWidth="1.5"/>
      <path d="m50 46-4 8h8Z" fill="currentColor" strokeWidth="1"/>
      <path d="M38 60Q50 65 63 60M43 60 43 66M50 62 50 68M57 61 57 67M51 11 47 20 53 26" strokeWidth="2"/>
      {tainted && <path d="m28 28 12 5-6 9M65 15 61 27 67 33M38 74l21 7" stroke="#965e51" strokeWidth="2"/>}
    </g>
  </svg>;
  const pale = [4,10,15].includes(n);
  const dark = n === 7 || (tainted && n === 3);
  const hair = [1,2,5,6,8,9,11,13,15,16].includes(n) && !(tainted && n===6);
  return <svg className={`character-portrait ${large ? 'large' : ''}`} viewBox="0 0 100 110" fill="none" aria-hidden="true">
    <ellipse cx="50" cy="99" rx="25" ry="4" fill="currentColor" opacity=".12"/>
    {[7,10].includes(n) && !(tainted && n===7) && <path d="M31 70 8 53 12 76 33 84M69 70 92 53 88 76 67 84" fill={dark?'#62544b':'#eee4d1'} stroke="currentColor" strokeWidth="2.5"/>}
    <path d="M36 75Q29 85 33 96L44 96 48 87 53 96 66 96Q71 84 63 75" fill={dark?'#62544b':n===4?'#8bb6d1':pale?'#e9e6df':'#d4bfa0'} stroke="currentColor" strokeWidth="2.7" strokeLinejoin="round"/>
    <path d="M24 45C23 20 37 13 51 14 72 13 80 31 76 51 74 69 63 78 49 77 32 77 24 65 24 45Z" fill={dark?'#62544b':n===4?'#a2c9e2':pale?'#e9e6df':n===12?'#c4b59c':'#e6d0ae'} stroke="currentColor" strokeWidth="2.7"/>
    {hair && <path d={n===1?'M25 50Q12 11 47 12 85 7 78 57L70 34 62 27 49 33 36 27Z':'M25 36 25 25 33 27 33 16 43 21 49 9 55 21 65 15 65 25 75 22 77 38 65 30 55 33 44 28 33 38Z'} fill={n===1?'#b19862':'#73604d'} stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round"/>}
    {n===3 && <path d="M25 30 28 13 69 13 75 30Z" fill="#86534a" stroke="currentColor" strokeWidth="2.5"/>}
    {n===7 && <path d={tainted?'M29 25 30 17 40 20M62 20 71 16 71 29':'M29 25 24 5 42 18M62 18 77 5 71 29'} fill="#62544b" stroke="currentColor" strokeWidth="2.5"/>}
    {n===11 && <path d="M24 43 76 43 75 55 25 55Z" fill="#594c46" stroke="currentColor" strokeWidth="2"/>}
    {n!==11 && <>{n===2 ? <path d="m30 44 17 4-16 5Z" fill="#594c46"/> : <ellipse cx="38" cy="48" rx="4" ry={n===12?7:5} fill="currentColor"/>}<ellipse cx="62" cy="48" rx="4" ry={n===12?7:5} fill="currentColor"/></>}
    {![7,11,12,14].includes(n) && <path d="M35 54 33 65M65 54 67 64" stroke="#8babb0" strokeWidth="4" strokeLinecap="round"/>}
    <path d={n===4?'M43 65 57 65':n===12?'M41 65Q50 72 59 65':'M43 66Q50 61 57 66'} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
    {n===6 && <path d="M25 34 75 34" stroke="#9a554b" strokeWidth="7"/>}
    {n===10 && <path d="M40 20Q50 13 60 20M28 76 23 83M70 77 78 83" stroke="#a79a88" strokeWidth="2"/>}
    {n===14 && <path d="M33 42 43 42M58 42 68 42M45 69 55 69M49 72 49 77" stroke="currentColor" strokeWidth="4"/>}
    {n===15 && <path d="M46 5 52 1 57 8 52 15Z" fill="#d9a660" stroke="currentColor" strokeWidth="2"/>}
    {n===16 && !tainted && <g transform="translate(59 57) scale(.43)"><path d="M0 33Q-7 14 8 4 32-8 39 18L38 37 32 47 5 47Z" fill="#c39476" stroke="currentColor" strokeWidth="5"/><path d="M5 11 1 0 14 2 20-5 29 2 38 0 40 15" fill="#8c5c44" stroke="currentColor" strokeWidth="4"/><path d="M10 25h3m12 0h3M15 38h9" stroke="currentColor" strokeWidth="5"/></g>}
    {n===9 && <path d="m50 37 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" fill="#d2aa62" opacity=".75"/>}
    {tainted && <g stroke="#985c50" strokeWidth="2.2" strokeLinecap="round">
      {[0,1,2,8,16].includes(n) && <><path d="m29 33 17 5m-12-6-2 6m6-5-2 6m6-5-2 6"/><path d="m62 56 5 7"/></>}
      {n===3 && <path d="M49 29v12m-5-8h10" stroke="#d7a79b"/>}
      {n===4 && <path d="M29 73q22 10 43-1M35 78v8m28-8v8"/>}
      {n===5 && <path d="m35 53-2 12m30-12 3 12M42 79l-5 12m21-12 5 12"/>}
      {n===6 && <path d="M45 17 51 7 56 18M27 36l9 3"/>}
      {n===10 && <path d="M50 16 45 28l8 9-5 9M29 66l10-4"/>}
      {n===11 && <ellipse cx="51" cy="83" rx="9" ry="7" fill="#aa7969"/>}
      {n===12 && <><circle cx="38" cy="48" r="7" fill="#b8a06e"/><circle cx="62" cy="48" r="7" fill="#b8a06e"/></>}
      {n===13 && <path d="M53 17 42 29l14 11-12 15 10 12" strokeWidth="4"/>}
      {n===15 && <path d="m47 6 5 8 6-8M29 68l10-5m21 0 11 5"/>}
    </g>}
  </svg>;
}

const displayName = name => { const base = name.replace(/^Tainted /,''); return base === '??? (Blue Baby)' ? '???' : base === 'The Forgotten / The Soul' || base === 'Forgotten' ? 'The Forgotten' : base === 'Lost' ? 'The Lost' : base; };

export default function CharacterSelection({characters, character, selected, onSelect, onStart, roster='original', onFlip, children}) {
  const tainted = roster==='tainted';
  return <section className={`character-select ${tainted?'tainted-roster':''}`} aria-labelledby="choose-heading">
    <div className="selection-intro"><div><span className="eyebrow">{tainted?'THE OTHER SIDE':'A NEW RUN'}</span><h2 id="choose-heading">{tainted?'A different kind of run.':'Who will you become?'}</h2><p>{tainted?'Familiar faces. Entirely different rules.':'Pick a character. Know your starting point. Build from there.'}</p></div><span className="edition-stamp">REPENTANCE<span>{tainted?'Tainted characters':'Original characters'}</span></span></div>
    <div className="roster-navigation"><div><span className="roster-page-label">{tainted?'02 / TAINTED CHARACTERS':'01 / ORIGINAL CHARACTERS'}</span><span className="roster-page-hint">{tainted?'Character selection & estimated build tracking':'Character selection & build tracking'}</span></div><button className="roster-flip" onClick={onFlip} aria-controls="roster-cards">{tainted?'← Back to original list':'Go to tainted list →'}</button></div>
    <div className="selection-layout">
      <div className="roster-board"><div className="roster-heading"><h3>Choose your character</h3><span>{characters.length} to explore</span></div>
        <div className="roster-page" key={roster} id="roster-cards"><div className="roster-grid" role="group" aria-label={tainted?'Tainted characters':'Original characters'}>{characters.map((c,index) => <button key={c.id} className={`roster-card ${selected===c.id?'is-selected':''}`} aria-label={`Select ${c.name}`} aria-pressed={selected===c.id} onClick={()=>onSelect(c.id)}><span className="roster-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><CharacterPortrait id={c.portraitId ?? c.id} tainted={tainted}/>{tainted && <span className="tainted-card-label">TAINTED</span>}<span className="roster-name">{displayName(c.name)}</span>{selected===c.id && <span className="selected-mark" aria-hidden="true">✓</span>}</button>)}</div></div>
        <div className="roster-footnote"><span aria-hidden="true">✧</span><p>Every run starts with a choice.<br/><span>Select anyone to see their stats, equipment, and special rules.</span></p></div>
      </div>
      <aside className="character-sheet" aria-label="Selected character" key={character.id}>
        <div className="sheet-heading"><div><span className="sheet-kicker">{tainted?'TAINTED CHARACTER':'YOUR CHARACTER'}</span><h2 aria-live="polite">{displayName(character.name)}</h2>{character.name === 'The Forgotten / The Soul' && <p className="form-caption">The Forgotten & The Soul</p>}{character.name.includes('???') && <p className="form-caption">Blue Baby</p>}<span className="sheet-edition">REPENTANCE STARTING PROFILE</span></div><CharacterPortrait id={character.portraitId ?? character.id} large tainted={tainted}/></div>
        {character.previewOnly ? <div className="profile-availability"><strong>Starting profile</strong><p>Browse stats, equipment, and special rules. Tainted build tracking and calculations are coming in a later update.</p></div> : <button className="begin-run" onClick={onStart}>Enter the basement <span aria-hidden="true">→</span></button>}
        <StartingStats character={character} compact/>
        <CharacterInfo character={character}/>
        <details className="selection-reference"><summary>Equipment assumptions & original notes</summary><p>{character.equipmentNote}</p>{children}</details>
        <p className="sheet-footer">Starting profile includes upgrades earned in your tracker. Every character is available to select.</p>
      </aside>
    </div>
  </section>;
}



