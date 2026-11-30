import React, {useState} from 'react';

export default function OnlinePickupAdvice({build, candidates, onCompare}) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function requestAdvice() {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('/api/pickup-advice', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(build),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.headers.get('Content-Type')?.includes('application/json')) throw new Error();
      const data = await response.json();
      setResult(response.ok && Array.isArray(data.suggestions) ? data : {
        error: data.error || 'Online advice is unavailable. Local warnings are still available.',
      });
    } catch {
      setResult({error: 'Online advice is unavailable. Local warnings are still available.'});
    } finally {
      setLoading(false);
    }
  }

  return <div className="online-pickup-advice" aria-busy={loading}>
    <button className="pickup-compare" disabled={loading || candidates.length === 0} onClick={requestAdvice}>
      {loading ? 'Checking pickups…' : 'Ask AI about these pickups'}
    </button>
    <p>Checks {candidates.length} pickups. Search to choose which items to check. Sends your current character and item list to Cloudflare.</p>
    <div aria-live="polite">
      {result?.error && <p>{result.error}</p>}
      {result?.suggestions?.length === 0 && <p>The AI flagged no pickups in this selection.</p>}
      {result?.suggestions?.length > 0 && <ul>{result.suggestions.map(({id, reason}) => {
        const item = candidates.find(candidate => candidate.id === id);
        return item && <li key={id}>
          <strong>{item.name}</strong>
          <p>{reason}</p>
          <button className="text-action" onClick={() => onCompare(item)}>Compare {item.name}</button>
        </li>;
      })}</ul>}
    </div>
  </div>;
}
