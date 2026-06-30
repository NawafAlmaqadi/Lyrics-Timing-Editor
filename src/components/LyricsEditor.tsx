"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { Project } from "@/types";
import { useLyricsEditor } from "@/hooks/useLyricsEditor";
import { useYouTubePlayer } from "@/hooks/useYouTubePlayer";
import { useAutosave } from "@/hooks/useAutosave";
import { formatTime } from "@/lib/utils";
import { YouTubePlayerContainer } from "./YouTubePlayer";
import { LyricRow } from "./LyricRow";
import { KeyboardShortcuts } from "./KeyboardShortcuts";
import { ImportExport } from "./ImportExport";
const PID = "yt-player";
export function LyricsEditor({ project }: { project: Project }) {
  const { state,startRecording,stopRecording,stampNow,setInput,commitLyric,updateLyric,deleteLyric,setActive,moveLyric,mergeLyrics,splitLyric,duplicateLyric,bulkSet,undo,redo,canUndo,canRedo } = useLyricsEditor(project.lyrics);
  const { isReady,isPlaying,currentTime,duration,play,pause,toggle,seekTo,getTime } = useYouTubePlayer({ videoId:project.videoId, containerId:PID });
  const [showShortcuts,setShowShortcuts]=useState(false); const [showIO,setShowIO]=useState(false);
  const [lastSaved,setLastSaved]=useState<Date|null>(null); const [search,setSearch]=useState("");
  const [isPublished,setIsPublished]=useState(project.isPublished??false); const [publishing,setPublishing]=useState(false);
  const togglePublish=async()=>{ setPublishing(true); const next=!isPublished; await fetch(`/api/projects/${project.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({isPublished:next})}); setIsPublished(next); setPublishing(false); };
  const inputRef=useRef<HTMLInputElement>(null);
  const { save } = useAutosave({ projectId:project.id, lyrics:state.lyrics, onSave:(ok)=>{ if(ok) setLastSaved(new Date()); } });
  const activeLyricIndex=(()=>{ for(let i=state.lyrics.length-1;i>=0;i--) if(state.lyrics[i].startTime<=currentTime) return i; return -1; })();
  useEffect(()=>{ if(isPlaying&&activeLyricIndex>=0) setActive(activeLyricIndex); },[activeLyricIndex,isPlaying]);
  useEffect(()=>{ if(state.mode==="typing") setTimeout(()=>inputRef.current?.focus(),0); },[state.mode]);
  const handleKeyDown=useCallback((e:KeyboardEvent)=>{
    const target=e.target as HTMLElement;
    const isOtherInput=target!==inputRef.current&&(target.tagName==="INPUT"||target.tagName==="TEXTAREA"||target.isContentEditable);
    if(isOtherInput)return;
    if(e.key==="?"&&!e.ctrlKey){e.preventDefault();setShowShortcuts(v=>!v);return;}
    if((e.ctrlKey||e.metaKey)&&e.key==="z"){e.preventDefault();undo();return;}
    if((e.ctrlKey||e.metaKey)&&e.key==="y"){e.preventDefault();redo();return;}
    if((e.ctrlKey||e.metaKey)&&e.key==="s"){e.preventDefault();save();toast.success("Saved");return;}
    if(state.mode==="typing"){if(e.key==="Enter"){e.preventDefault();commitLyric(project.id);play();}else if(e.key==="Escape"){e.preventDefault();stopRecording();}return;}
    if(state.mode==="recording"){if(e.key===" "){e.preventDefault();pause();stampNow(getTime());}else if(e.key==="Escape"){e.preventDefault();stopRecording();pause();}return;}
    if(e.key==="ArrowUp"){e.preventDefault();setActive(Math.max(0,state.activeIndex-1));}
    else if(e.key==="ArrowDown"){e.preventDefault();setActive(Math.min(state.lyrics.length-1,state.activeIndex+1));}
    else if(e.key==="Backspace"&&state.activeIndex>=0){e.preventDefault();const l=state.lyrics[state.activeIndex];if(l)deleteLyric(l.id);}
  },[state.mode,state.activeIndex,state.lyrics,commitLyric,stampNow,stopRecording,pause,getTime,undo,redo,save,project.id,setActive,deleteLyric]);
  useEffect(()=>{ window.addEventListener("keydown",handleKeyDown); return ()=>window.removeEventListener("keydown",handleKeyDown); },[handleKeyDown]);
  const filtered=search?state.lyrics.filter(l=>l.text.toLowerCase().includes(search.toLowerCase())):state.lyrics;
  const wordCount=state.lyrics.reduce((n,l)=>n+l.text.split(/\s+/).filter(Boolean).length,0);
  const progress=duration>0?(currentTime/duration)*100:0;
  return (
    <div className="flex flex-col h-screen dark bg-gray-950 text-white">
      <header className="flex items-center gap-3 px-4 py-2 border-b border-gray-800 bg-gray-900/80 backdrop-blur shrink-0">
        <a href="/projects" className="text-gray-400 hover:text-white text-sm">← Projects</a>
        <span className="text-gray-600">|</span>
        <h1 className="text-sm font-semibold truncate max-w-xs">{project.title}</h1>
        <div className="ml-auto flex items-center gap-2">
          {lastSaved&&<span className="text-xs text-gray-500">Saved {lastSaved.toLocaleTimeString()}</span>}
          <button className="px-2 py-1 text-xs text-gray-400 hover:text-white rounded hover:bg-gray-800" onClick={()=>setShowIO(true)}>Import/Export</button>
          <button disabled={publishing} onClick={togglePublish} className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${isPublished?"bg-green-700 hover:bg-green-800 text-white":"bg-brand-600 hover:bg-brand-500 text-white"} disabled:opacity-50`}>{publishing?"…":isPublished?"✓ Published":"Publish"}</button>
          <button className="px-2 py-1 text-xs text-gray-400 hover:text-white rounded hover:bg-gray-800" onClick={()=>setShowShortcuts(true)}>? Help</button>
        </div>
      </header>
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <div className="w-[44%] min-w-[300px] flex flex-col gap-3 p-4 border-r border-gray-800 overflow-y-auto shrink-0">
          <YouTubePlayerContainer containerId={PID} />
          <div className="min-h-[52px] flex items-center justify-center rounded-xl bg-black/60 border border-gray-800 px-4 py-3">
            {state.lyrics[activeLyricIndex]
              ? <p className="text-white text-center text-lg font-semibold leading-snug tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">{state.lyrics[activeLyricIndex].text}</p>
              : <p className="text-gray-600 text-sm italic select-none">No lyric at this time</p>}
          </div>
          <div className="bg-gray-900 rounded-xl p-3 space-y-2">
            <div className="flex items-center gap-2">
              <button className="px-4 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium" onClick={toggle} disabled={!isReady}>{isPlaying?"⏸ Pause":"▶ Play"}</button>
              <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden cursor-pointer" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();seekTo((e.clientX-r.left)/r.width*duration);}}>
                <div className="h-full bg-brand-500" style={{width:`${progress}%`}}/>
              </div>
              <span className="font-mono text-xs text-gray-400 shrink-0">{formatTime(currentTime)}/{formatTime(duration)}</span>
            </div>
            {state.mode==="idle"&&<button className="w-full py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold" onClick={()=>{play();startRecording();}} disabled={!isReady}>▶ Start Editing</button>}
            {state.mode==="recording"&&<div className="flex items-center gap-2 py-2 px-3 bg-green-900/40 border border-green-700/50 rounded-lg"><span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"/><span className="text-green-300 text-sm">Recording — press Space to stamp</span><button className="ml-auto text-xs text-gray-400 hover:text-white" onClick={()=>{stopRecording();pause();}}>Stop</button></div>}
            {state.mode==="typing"&&<div className="py-1.5 px-3 bg-yellow-900/40 border border-yellow-700/50 rounded-lg text-yellow-300 text-sm">Stamped at <span className="font-mono">{formatTime(state.pendingTimestamp??0)}</span></div>}
            {state.mode==="typing"&&<input ref={inputRef} className="w-full bg-gray-800 border border-brand-500/60 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none" placeholder="Type lyric… then Enter" value={state.inputText} onChange={e=>setInput(e.target.value)} autoFocus />}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[{l:"Lines",v:state.lyrics.length},{l:"Words",v:wordCount},{l:"Progress",v:`${progress.toFixed(0)}%`}].map(({l,v})=><div key={l} className="bg-gray-900 rounded-lg py-2"><p className="text-lg font-bold">{v}</p><p className="text-xs text-gray-500">{l}</p></div>)}
          </div>
          <div className="flex gap-2">
            <button disabled={!canUndo} onClick={undo} className="flex-1 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-sm text-gray-300">↩ Undo</button>
            <button disabled={!canRedo} onClick={redo} className="flex-1 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-sm text-gray-300">↪ Redo</button>
          </div>
        </div>
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-800 bg-gray-900/50 shrink-0">
            <span className="text-sm font-medium text-gray-300">Lyrics</span>
            <div className="ml-auto"><input className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1 text-xs text-gray-300 placeholder-gray-500 w-36 focus:outline-none focus:border-brand-500" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} /></div>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
            {filtered.length===0&&<div className="flex flex-col items-center justify-center h-full text-gray-500 gap-2 py-20"><p className="text-4xl">🎵</p>{search?<p className="text-sm">No match for "{search}"</p>:<><p className="text-sm font-medium text-gray-400">No lyrics yet</p><p className="text-xs text-gray-600">Press ▶ Start Editing → Space → type → Enter</p></>}</div>}
            {filtered.map(lyric=>{ const ri=state.lyrics.findIndex(l=>l.id===lyric.id); return <LyricRow key={lyric.id} lyric={lyric} index={ri} isActive={ri===activeLyricIndex} isSelected={ri===state.activeIndex} onSelect={()=>setActive(ri)} onSeek={seekTo} onUpdate={updateLyric} onDelete={deleteLyric} onMoveUp={()=>moveLyric(lyric.id,"up")} onMoveDown={()=>moveLyric(lyric.id,"down")} onMerge={()=>mergeLyrics(lyric.id)} onDuplicate={()=>duplicateLyric(lyric.id)} onSplit={at=>splitLyric(lyric.id,at)} isFirst={ri===0} isLast={ri===state.lyrics.length-1} />; })}
          </div>
          <div className="shrink-0 flex items-center gap-4 px-4 py-1.5 border-t border-gray-800 bg-gray-900/50 text-xs text-gray-500">
            <span>Time: <span className="font-mono text-gray-400">{formatTime(currentTime)}</span></span>
            {state.lyrics[activeLyricIndex]&&<span className="truncate max-w-xs">Now: <span className="text-white">{state.lyrics[activeLyricIndex].text}</span></span>}
            <span className="ml-auto">Press <kbd className="bg-gray-800 border border-gray-700 rounded px-1">?</kbd> for shortcuts</span>
          </div>
        </div>
      </div>
      {showShortcuts&&<KeyboardShortcuts onClose={()=>setShowShortcuts(false)}/>}
      {showIO&&<ImportExport lyrics={state.lyrics} projectId={project.id} projectTitle={project.title} onImport={bulkSet} onClose={()=>setShowIO(false)}/>}
    </div>
  );
}
