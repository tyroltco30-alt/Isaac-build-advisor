import React,{useState} from 'react';
import {CharacterPortrait} from './CharacterSelection';
import {runItemCount,hasUnsavedChanges} from './saved-runs';
import './file-selection.css';

function BuildStamp({run,characters}){
  const character=characters.find(c=>c.id===run.characterId);
  const count=runItemCount(run);
  return <><span className="file-portrait"><CharacterPortrait id={character.portraitId??character.id} tainted={character.roster==='tainted'}/></span><span className="file-character">{character.name}</span><span className="file-item-count">{count} collected item{count===1?'':'s'}{run.formItemIds?' across both inventories':''}</span></>;
}

export default function FileSelection({workspace,characters,onNew,onContinue,onOpen,onRename,onDelete}){
  const [editing,setEditing]=useState(null);
  const [name,setName]=useState('');
  const [deleting,setDeleting]=useState(null);
  return <main className="file-selection" aria-labelledby="files-title">
    <div className="file-intro"><span className="eyebrow">BACK TO THE BASEMENT</span><h2 id="files-title">Select a file</h2><p>A blank page. A familiar face. One more run.</p></div>
    <div className="file-grid">
      <article className="save-file blank-file"><button className="file-open" onClick={onNew}><span className="file-number">NEW FILE</span><span className="blank-file-sketch" aria-hidden="true">?<span>+</span></span><h3>A fresh start</h3><p>Choose a character and build something new.</p><span className="file-enter">Start a new build <span aria-hidden="true">→</span></span></button></article>
      {workspace.files.map((file,index)=><article className="save-file" key={file.id}>
        <button className="file-open" onClick={()=>onOpen(file.id)} aria-label={`Open ${file.name}`}><span className="file-number">FILE {String(index+1).padStart(2,'0')}</span><BuildStamp run={file.run} characters={characters}/><h3>{file.name}</h3><span className="file-date">{file.updatedAt?`Saved ${new Date(file.updatedAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}`:'Saved build'}</span><span className="file-enter">Open build <span aria-hidden="true">→</span></span></button>
        <div className="file-tools">{editing===file.id ? <form onSubmit={event=>{event.preventDefault();onRename(file.id,name);setEditing(null);}}><label htmlFor={`rename-${file.id}`}>File name</label><input id={`rename-${file.id}`} value={name} onChange={event=>setName(event.target.value)} maxLength={60} required autoFocus/><div><button type="submit" disabled={!name.trim()}>Rename</button><button type="button" onClick={()=>setEditing(null)}>Cancel</button></div></form>
          : deleting===file.id ? <div className="delete-file-prompt"><p>Delete “{file.name}”?</p><p>Your current working copy will stay.</p><div><button onClick={()=>{onDelete(file.id);setDeleting(null);}}>Delete file</button><button onClick={()=>setDeleting(null)}>Keep file</button></div></div>
          : <><button aria-label={`Rename ${file.name}`} onClick={()=>{setEditing(file.id);setName(file.name);setDeleting(null);}}>Rename</button><button aria-label={`Delete ${file.name}`} onClick={()=>{setDeleting(file.id);setEditing(null);}}>Delete</button></>}</div>
      </article>)}
    </div>
    {!workspace.files.length && <p className="no-files-note">Your saved builds will appear here. Use <strong>Save build</strong> during a run to keep one.</p>}
    {workspace.draft && <section className="working-copy" aria-labelledby="working-title"><div><span className="eyebrow">WHERE YOU LEFT OFF</span><h3 id="working-title">Continue current build</h3><p>{characters.find(c=>c.id===workspace.draft.characterId).name} · {runItemCount(workspace.draft)} collected items · {hasUnsavedChanges(workspace)?'Unsaved working copy':'Matches your saved file'}</p></div><button onClick={onContinue}>Continue build <span aria-hidden="true">→</span></button></section>}
    <p className="file-storage-note">Files stay in this browser on this device. Your working copy is kept automatically; named files change only when you save.</p>
  </main>;
}

export function SaveBuildBar({workspace,character,onSave,onFiles}){
  const file=workspace.files.find(file=>file.id===workspace.activeFileId);
  const [naming,setNaming]=useState(false);
  const [name,setName]=useState('');
  const [asNew,setAsNew]=useState(false);
  function askName(newFile){setAsNew(newFile);setName(newFile?`${character.name} build`:file?.name??`${character.name} build`);setNaming(true);}
  return <section className="save-build-bar" aria-label="Save and manage build">
    <div><span className="eyebrow">{file?'SAVED FILE':'WORKING COPY'}</span><h2>{file?.name??'An unwritten run'}</h2><p>{hasUnsavedChanges(workspace)?'Changes not saved to a file':'Saved build is up to date'}</p></div>
    <div className="save-build-actions"><button onClick={onFiles}>File select</button><button className="primary" onClick={()=>file?onSave(file.name,false):askName(true)}>Save build</button>{file && <button onClick={()=>askName(true)}>Save as new file</button>}</div>
    {naming && <form className="save-name-form" onSubmit={event=>{event.preventDefault();onSave(name,asNew);setNaming(false);}}><label htmlFor="build-file-name">Name your build</label><input id="build-file-name" value={name} onChange={event=>setName(event.target.value)} placeholder="A questionable combination" maxLength={60} required autoFocus/><button className="primary" type="submit" disabled={!name.trim()}>Save file</button><button type="button" onClick={()=>setNaming(false)}>Cancel</button></form>}
  </section>;
}
