import {restore} from './engine.js';

export const FILES_KEY='isaac-advisor-files-v1';
export const LEGACY_KEY='isaac-advisor-v1';
export const emptyFiles=()=>({version:1,files:[],draft:null,activeFileId:null});
const copy=value=>JSON.parse(JSON.stringify(value));
const nameFor=value=>typeof value==='string' ? value.trim().slice(0,60) || 'Untitled build' : 'Untitled build';
const dateFor=value=>typeof value==='string' && Number.isFinite(Date.parse(value)) ? value : null;

export function restoreFiles(raw,characters,items){
  const input=JSON.parse(raw);
  if(input?.version!==1 || !Array.isArray(input.files))throw Error('Unknown save format');
  const ids=new Set();
  const files=input.files.flatMap(file=>{
    if(!file || typeof file.id!=='string' || !file.id || file.id.length>100 || ids.has(file.id))return [];
    const run=restore(JSON.stringify(file.run),characters,items);
    if(!run)return [];
    ids.add(file.id);
    return [{id:file.id,name:nameFor(file.name),createdAt:dateFor(file.createdAt),updatedAt:dateFor(file.updatedAt),run}];
  });
  const draft=restore(JSON.stringify(input.draft),characters,items);
  return {version:1,files,draft,activeFileId:draft && ids.has(input.activeFileId) ? input.activeFileId : null};
}

export function readFiles(storage,characters,items){
  try {
    const raw=storage.getItem(FILES_KEY);
    if(raw!==null){
      const workspace=restoreFiles(raw,characters,items);
      const count=JSON.parse(raw).files.length;
      return {workspace,warning:workspace.files.length<count ? 'Some saved files could not be read. Their original data stays in browser storage until you make a change.' : ''};
    }
    // Preserve the old single-run autosave as a working copy, not a named file.
    const draft=restore(storage.getItem(LEGACY_KEY),characters,items);
    return {workspace:{...emptyFiles(),draft},warning:''};
  } catch {
    return {workspace:emptyFiles(),warning:'Saved files could not be read. Existing browser data has not been changed. New changes can only be kept if browser storage works.'};
  }
}

export function writeFiles(storage,workspace){
  try {storage.setItem(FILES_KEY,JSON.stringify(workspace));return true;}catch{return false;}
}

export function saveFile(workspace,{id,name,now},characters,items){
  const run=restore(JSON.stringify(workspace.draft),characters,items);
  if(!run || !id)throw Error('No valid build to save');
  const existing=workspace.files.find(file=>file.id===id);
  const file={id,name:nameFor(name),createdAt:existing?.createdAt ?? now,updatedAt:now,run};
  return {...workspace,activeFileId:id,files:existing ? workspace.files.map(old=>old.id===id?file:old) : [...workspace.files,file]};
}

export function openFile(workspace,id){
  const file=workspace.files.find(file=>file.id===id);
  return file ? {...workspace,draft:copy(file.run),activeFileId:id} : workspace;
}

export function renameFile(workspace,id,name){
  return {...workspace,files:workspace.files.map(file=>file.id===id ? {...file,name:nameFor(name)} : file)};
}

export function deleteFile(workspace,id){
  return {...workspace,files:workspace.files.filter(file=>file.id!==id),activeFileId:workspace.activeFileId===id?null:workspace.activeFileId};
}

export function hasUnsavedChanges(workspace){
  const saved=workspace.files.find(file=>file.id===workspace.activeFileId);
  return !!workspace.draft && (!saved || JSON.stringify(saved.run)!==JSON.stringify(workspace.draft));
}

export function runItemCount(run){
  return new Set(run.formItemIds ? Object.values(run.formItemIds).flat() : run.itemIds).size;
}
