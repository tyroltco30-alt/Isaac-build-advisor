import {itemEffect} from './engine.js';

export function filterItems(items,{query='',numericOnly=false,itemType='both'}={}) {
  const search=query.toLowerCase();
  return items.filter(item =>
    (itemType==='both' || item.type===itemType) &&
    (!numericOnly || itemEffect(item)) &&
    `${item.name} ${item.id} ${item.tagline} ${item.description}`.toLowerCase().includes(search)
  );
}
