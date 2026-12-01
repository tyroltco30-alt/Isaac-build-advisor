import React from 'react';

export default function ProjectileAttacks({profile,title='Conditional attack damage'}) {
  if(!profile.projectileAttacks?.length) return null;
  return <details><summary>{title}</summary>
    <p className="muted">Damage when the described effect happens, separate from HUD stats. These values do not assume a trigger chance, number of hits or DPS. Unverified combinations show Unmodeled.</p>
    {profile.projectileAttacks.map(attack=><div key={attack.name}><h4>{attack.name}</h4>
      <p>{attack.inactiveLabel ? <strong>{attack.inactiveLabel}</strong> : <><strong>{Number.isFinite(attack.damage) ? attack.damage.toFixed(2)
        : attack.damageRange ? attack.damageRange.map(value=>value.toFixed(2)).join('-') : 'Unmodeled'}</strong> damage {attack.unit}</>}</p>
      <p className="muted">{attack.note}</p>
    </div>)}
  </details>;
}
