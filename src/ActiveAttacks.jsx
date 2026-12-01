import React from 'react';

export default function ActiveAttacks({profile,title='Active-item attacks'}) {
  if(!profile.activeAttacks?.length) return null;
  return <details><summary>{title}</summary>
    <p className="muted">Damage on use, separate from HUD stats. These estimates do not include enemy defenses, hit counts, recharge time or DPS. Carrying multiple active items here does not simulate active slots.</p>
    {profile.activeAttacks.map(attack=><div key={attack.name}><h4>{attack.name}</h4>
      <p><strong>{Number.isFinite(attack.damage) ? attack.damage.toFixed(2)
        : attack.damageRange ? attack.damageRange.map(value=>value.toFixed(2)).join('–') : 'Unmodeled'}</strong> damage {attack.unit}</p>
      <p className="muted">{attack.note}</p>
    </div>)}
  </details>;
}
