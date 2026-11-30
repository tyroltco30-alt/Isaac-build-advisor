import React from 'react';
import {buildInsights} from './build-insights';

export default function BuildInsights({character,inventory,abilityState,activeProfile,brotherInventories}) {
  const insights=buildInsights(character,inventory,{abilityState,activeProfile,brotherInventories});
  return <section className="build-insights" aria-labelledby="insights-title">
    <div className="insights-heading"><div><span className="eyebrow">READ YOUR RUN</span><h2 id="insights-title">Build insights</h2></div><span className="estimate-badge">Supported effects only</span></div>
    <p className="insights-intro">Compared with this character’s starting stats{character.id==='tainted-8'?' in the selected form':''}. Includes your tracked items and selected manual effects. This is a stat summary, not a build rating.</p>
    <div className="insights-grid">
      <article className="insight-card insight-gains"><span className="insight-symbol" aria-hidden="true">↗</span><h3>Stat gains</h3>{insights.gains.length?<ul>{insights.gains.map(text=><li key={text}>{text}</li>)}</ul>:<p>No supported stat increases yet. Add a pickup or update the character controls to see changes.</p>}</article>
      <article className="insight-card insight-tradeoffs"><span className="insight-symbol" aria-hidden="true">↘</span><h3>Trade-offs</h3>{insights.tradeoffs.length?<ul>{insights.tradeoffs.map(text=><li key={text}>{text}</li>)}</ul>:<p>No supported stats are below their starting values. Unmodeled effects may still introduce trade-offs.</p>}</article>
      <article className="insight-card insight-coverage"><span className="insight-symbol" aria-hidden="true">◌</span><h3>What’s accounted for</h3><p>{insights.modeledCount} collected item{insights.modeledCount===1?'':'s'} with stat support · {insights.unsupportedCount} unmodeled.</p><p>Starting equipment is included in the baseline. Bonuses already at a stat cap may leave the displayed value unchanged.</p><details><summary>Read the limits of these insights</summary>{insights.limits.map(text=><p key={text}>{text}</p>)}</details></article>
    </div>
  </section>;
}
