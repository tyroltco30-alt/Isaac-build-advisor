import {restore} from './engine.js';

export const MAX_IMPORT_BYTES=1024*1024;
export function exportBuild(file){
  return JSON.stringify({format:'isaac-advisor-build',version:1,build:{name:file.name,run:file.run}},null,2);
}

export function parseBuild(raw,characters,items){
  if(typeof raw!=='string' || new TextEncoder().encode(raw).length>MAX_IMPORT_BYTES)throw Error('Choose a build file smaller than 1 MB.');
  let data;
  try{data=JSON.parse(raw);}catch{throw Error('This file is not valid JSON. Choose an exported build file.');}
  if(data?.format!=='isaac-advisor-build' || data.version!==1)throw Error('This is not a supported Isaac Build Advisor export.');
  const input=data.build?.run;
  if(input?.version!==1 || !characters.some(c=>c.id===input.characterId) || !Array.isArray(input.itemIds))throw Error('This build has an invalid character or inventory.');
  const inventories=[input.itemIds,...Object.values(input.formItemIds??{})];
  const ids=new Set(items.map(item=>item.id));
  if(inventories.some(list=>!Array.isArray(list)||list.some(id=>!ids.has(id))))throw Error('This build contains unknown items. Update the app before importing it.');
  const run=restore(JSON.stringify(input),characters,items);
  if(!run)throw Error('This build could not be read.');
  const name=typeof data.build.name==='string'?data.build.name.trim().slice(0,60):'';
  return {name:name||'Imported build',run};
}

export function importBuild(workspace,build,{id,now}){
  if(!id || workspace.files.some(file=>file.id===id))throw Error('Could not create a new file. Try again.');
  return {...workspace,files:[...workspace.files,{id,name:build.name,createdAt:now,updatedAt:now,run:JSON.parse(JSON.stringify(build.run))}]};
}
