"use client";
import { useState, useRef, useEffect } from "react";
import { LyricEntry } from "@/types";
import { formatTime } from "@/lib/utils";
interface Props { lyric:LyricEntry; index:number; isActive:boolean; isSelected:boolean; onSelect:()=>void; onSeek:(t:number)=>void; onUpdate:(id:string,c:any)=>void; onDelete:(id:string)=>void; onMoveUp:()=>void; onMoveDown:()=>void; onMerge:()=>void; onDuplicate:()=>void; onSplit:(at:number)=>void; isFirst:boolean; isLast:boolean; }
export function LyricRow({ lyric,index,isActive,isSelected,onSelect,onSeek,onUpdate,onDelete,onMoveUp,onMoveDown,onMerge,onDuplicate,onSplit,isFirst,isLast }:Props) {
  const [editText,setEditText]=useState(false); const [textVal,setTextVal]=useState(lyric.text);
  const [showMenu,setShowMenu]=useState(false); const rowRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{ if(!editText) setTextVal(lyric.text); },[lyric.text,editText]);
  useEffect(()=>{ if(isActive&&rowRef.current) rowRef.current.scrollIntoView({block:"nearest",behavior:"smooth"}); },[isActive]);
  const commitText=()=>{ setEditText(false); if(textVal.trim()&&textVal!==lyric.text) onUpdate(lyric.id,{text:textVal.trim()}); else setTextVal(lyric.text); };
  const dur=lyric.endTime!=null?lyric.endTime-lyric.startTime:null;
  return (
    <div ref={rowRef} className={`group relative flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer select-none border transition-all ${isActive?"bg-brand-500/20 border-brand-500/50":isSelected?"bg-white/10 border-white/20":"border-transparent hover:bg-white/5"}`} onClick={onSelect}>
      <span className="w-6 text-right text-xs text-gray-500 shrink-0">{index+1}</span>
      {isActive&&<span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse shrink-0"/>}
      <button className="font-mono text-xs text-brand-400 hover:underline shrink-0" onClick={e=>{e.stopPropagation();onSeek(lyric.startTime);}} title="Click to seek">{formatTime(lyric.startTime)}</button>
      <div className="flex-1 min-w-0">
        {editText?(
          <input className="w-full bg-black/40 text-white text-sm rounded px-2 py-0.5 outline outline-1 outline-brand-500" value={textVal} onChange={e=>setTextVal(e.target.value)} onBlur={commitText} onKeyDown={e=>{if(e.key==="Enter")commitText();if(e.key==="Escape"){setEditText(false);setTextVal(lyric.text);}}} autoFocus onClick={e=>e.stopPropagation()} />
        ):(
          <p className={`text-sm truncate ${isActive?"text-white font-medium":"text-gray-300"}`} onDoubleClick={e=>{e.stopPropagation();setEditText(true);}}>{lyric.text||<span className="text-gray-500 italic">empty</span>}</p>
        )}
      </div>
      <span className="shrink-0 text-xs text-gray-500 font-mono w-12 text-right">{dur!=null?`${dur.toFixed(1)}s`:"—"}</span>
      <div className={`shrink-0 flex gap-1 ${isSelected||isActive?"opacity-100":"opacity-0 group-hover:opacity-100"} transition-opacity`}>
        <button className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 text-xs" onClick={e=>{e.stopPropagation();setEditText(true);}}>✏️</button>
        <button className="p-1 rounded text-gray-400 hover:text-red-400 hover:bg-red-400/10 text-xs" onClick={e=>{e.stopPropagation();onDelete(lyric.id);}}>🗑️</button>
        <div className="relative">
          <button className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 text-xs" onClick={e=>{e.stopPropagation();setShowMenu(v=>!v);}}>⋯</button>
          {showMenu&&<div className="absolute right-0 top-7 z-50 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 w-44" onMouseLeave={()=>setShowMenu(false)}>
            {[!isFirst&&{l:"↑ Move up",f:()=>{onMoveUp();setShowMenu(false);}},!isLast&&{l:"↓ Move down",f:()=>{onMoveDown();setShowMenu(false);}},!isLast&&{l:"⚡ Merge with next",f:()=>{onMerge();setShowMenu(false);}},{l:"✂ Split in half",f:()=>{onSplit(Math.ceil(lyric.text.split(" ").length/2));setShowMenu(false);}},{l:"⎘ Duplicate",f:()=>{onDuplicate();setShowMenu(false);}}].filter(Boolean).map((item:any)=><button key={item.l} className="w-full text-left px-3 py-1.5 text-sm text-gray-300 hover:bg-white/10" onClick={e=>{e.stopPropagation();item.f();}}>{item.l}</button>)}
          </div>}
        </div>
      </div>
    </div>
  );
}
