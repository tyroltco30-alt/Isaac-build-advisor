import {compareItem} from './item-comparison.js';

const explosivePickups = new Map([
  ['52', 'Its fired bombs can catch you in the blast.'],
  ['149', 'Its shots can explode close enough to hit you.'],
  ['168', 'Its guided missiles can catch you in the blast.'],
  ['257', 'Its tears can explode on impact with a nearby enemy.'],
  ['401', 'Its attached tears can explode close enough to hurt you.'],
]);
const blastProtection = new Set(['223', '375']);
const lostCharacters = new Set(['10', 'tainted-10']);

export function pickupAdvice(character, inventory, item, context = {}, preview) {
  if (character.startingItems.includes(item.name) || inventory.some(owned => owned.id === item.id)) return null;

  const nextIds = new Set([...inventory.map(owned => owned.id), item.id]);
  const bombPair = nextIds.has('52') && nextIds.has('149');
  const splitRisk = ['229','224','104','169','220','366'].some(id => nextIds.has(id));
  const protectedMainBomb = bombPair && !splitRisk && ['52','149'].includes(item.id);
  const removesBombProtection = bombPair && item.id === '229';
  const blastRisk = protectedMainBomb ? null : removesBombProtection
    ? 'Monstro’s Lung removes the self-damage protection from the Dr. Fetus and Ipecac combination.'
    : explosivePickups.get(item.id);
  if (blastRisk && !inventory.some(owned => blastProtection.has(owned.id))) {
    const vulnerable = lostCharacters.has(character.id);
    return {
      level: vulnerable ? 'Avoid' : 'Use caution',
      reason: vulnerable
        ? `${blastRisk} ${character.name} can lose the run to a single unshielded hit.`
        : blastRisk,
    };
  }

  if (item.id === '341') {
    const comparison = preview ?? compareItem(character, inventory, item, context);
    const profile = comparison.profiles[context.brotherInventories && context.activeProfile === 1 ? 1 : 0];
    const tears = profile.rows.find(row => row.stat === 'Tears');
    const shotSpeed = profile.rows.find(row => row.stat === 'Shot Speed');
    if (tears.kind === 'number' && tears.delta === 0 && shotSpeed.delta > 0) {
      return {
        level: 'Low priority',
        reason: 'In the current estimate, Torn Photo increases Shot Speed and gives no extra Tears. Skip it if you only want faster firing.',
      };
    }
  }

  return null;
}
