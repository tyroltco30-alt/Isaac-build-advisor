import React from 'react';
import {pickupAdvice} from './pickup-advice';
import OnlinePickupAdvice from './OnlinePickupAdvice';

const defaultCandidates = new Set(['5', '52', '149', '168', '257', '341']);

export default function PickupAdvice({character, inventory, catalog, filtered, query, context, onCompare}) {
  const warnings = catalog.flatMap(item => {
    const advice = pickupAdvice(character, inventory, item, context);
    return advice ? [{item, ...advice}] : [];
  });
  warnings.sort((left, right) => Number(right.level === 'Avoid') - Number(left.level === 'Avoid'));

  const owned = new Set(inventory.map(item => item.id));
  const pool = query.trim() ? filtered : catalog.filter(item => defaultCandidates.has(item.id));
  const candidates = pool.filter(item => !owned.has(item.id)).slice(0, 12);
  const build = {
    characterId: character.id,
    activeProfile: context.activeProfile === 1 ? 1 : 0,
    inventory: [...owned],
    candidates: candidates.map(item => item.id),
  };

  return <details className="insights-disclosure pickup-advice">
    <summary>Pickup advisor <span>{warnings.length} flagged for this build</span></summary>
    <p>Suggestions use your current character, inventory, and tracked stats. Coverage is limited to supported pickup rules.</p>
    {warnings.length === 0 && <p>No warnings from the current pickup rules.</p>}
    <ul>{warnings.map(({item, level, reason}) => <li key={item.id}>
      <strong>{level} · {item.name}</strong>
      <p>{reason}</p>
      <button className="text-action" onClick={() => onCompare(item)}>Compare {item.name}</button>
    </li>)}</ul>
    {import.meta.env.VITE_ENABLE_ONLINE_ADVICE === 'true' && <OnlinePickupAdvice key={JSON.stringify(build)} build={build} candidates={candidates} onCompare={onCompare}/>}
  </details>;
}
