// Pure counterpart mapping keeps the same character selected when turning a page.
export function flipRoster(selectedId, originals, tainted) {
  const taintedCharacter = tainted.find(c=>c.id===selectedId);
  if(taintedCharacter) return {roster:'original',selectedId:taintedCharacter.originalId};
  const counterpart = tainted.find(c=>c.originalId===selectedId);
  return {roster:'tainted',selectedId:(counterpart || tainted[0]).id};
}
