import React from 'react';

export default function ShotEffects({profile,title='Shot effects'}) {
  if(!profile.shotNote) return null;
  return <details><summary>{title}</summary><p className="muted">{profile.shotNote}</p>
    {profile.shotVariants?.map(shot=><div key={shot.name}><h4>{shot.name}</h4>
      <dl className="baseline-grid">{Object.entries(shot.stats).map(([stat,value])=><div key={stat}><dt>{stat}</dt><dd>{Number.isFinite(value)?`≈${value.toFixed(2)}`:shot.ranges?.[stat]?shot.ranges[stat].map(v=>v.toFixed(2)).join('–'):'Unverified'}</dd></div>)}</dl>
    </div>)}
  </details>;
}
