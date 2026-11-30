import items from './src/data/items.json' with {type:'json'};
import characters from './src/data/characters.json' with {type:'json'};
import tainted from './src/data/tainted-characters.json' with {type:'json'};

const catalog = new Map(items.map(item => [item.id, item]));
const roster = new Map([...characters, ...tainted].map(character => [character.id, character]));
const error = (message, status) => Response.json({error: message}, {status});
const validIds = (ids, limit) => Array.isArray(ids) && ids.length <= limit && ids.every(id => catalog.has(id));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/pickup-advice') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return error('Use POST.', 405);
    if (request.headers.get('Origin') !== url.origin) return error('Open the advisor to request suggestions.', 403);
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return error('Expected JSON.', 415);

    let build;
    try {
      const reader = request.body.getReader();
      const decoder = new TextDecoder();
      let body = '';
      let size = 0;
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 8192) {
          await reader.cancel();
          return error('Build request is too large.', 413);
        }
        body += decoder.decode(value, {stream: true});
      }
      build = JSON.parse(body + decoder.decode());
    } catch {
      return error('Invalid build request.', 400);
    }

    const character = roster.get(build?.characterId);
    if (!character || !validIds(build.inventory, catalog.size) ||
        !validIds(build.candidates, 12) || build.candidates.length === 0 ||
        ![0, 1].includes(build.activeProfile)) return error('Invalid build or pickup list.', 400);

    const owned = new Set(build.inventory);
    const candidates = [...new Set(build.candidates)].map(id => catalog.get(id))
      .filter(item => !owned.has(item.id) && !character.startingItems.includes(item.name));
    if (candidates.length === 0) return Response.json({suggestions: []});

    const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
    const {success} = await env.ADVICE_LIMIT.limit({key: ip});
    if (!success) return error('Too many requests. Try again in a minute.', 429);

    const recipient = character.id === '16' ? (build.activeProfile ? 'Esau' : 'Jacob')
      : character.id === 'tainted-8' ? (build.activeProfile ? 'Dead form' : 'Living form') : character.name;
    try {
      const result = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
        messages: [
          {role: 'system', content: 'Advise on Binding of Isaac Repentance pickups. Use the supplied character, owned items and candidate effects. Flag only meaningful downside or self-damage risk, accounting for explosion immunity from Host Hat or Pyromaniac and how dangerous one unshielded hit is to either Lost. If uncertain, omit the item. Return only JSON of the form {"suggestions":[{"id":"149","reason":"One short sentence."}]} with at most five supplied candidate IDs. An empty array is valid.'},
          {role: 'user', content: JSON.stringify({
            character: character.name, recipient,
            inventory: [...character.startingItems, ...[...owned].map(id => catalog.get(id).name)],
            candidates: candidates.map(({id, name, description}) => ({id, name, description})),
          })},
        ],
        max_tokens: 350,
        temperature: 0.1,
      });
      const output = JSON.parse(result.response.trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
      if (!Array.isArray(output.suggestions)) throw new Error('Invalid AI response');
      const allowed = new Set(candidates.map(item => item.id));
      const suggestions = [];
      for (const entry of output.suggestions) {
        if (!entry || typeof entry.reason !== 'string' || !entry.reason.trim() || !allowed.delete(String(entry.id))) continue;
        suggestions.push({id: String(entry.id), reason: entry.reason.trim().slice(0, 300)});
        if (suggestions.length === 5) break;
      }
      return Response.json({suggestions});
    } catch {
      return error('Online advice is unavailable. You can still use the local pickup warnings.', 503);
    }
  },
};
