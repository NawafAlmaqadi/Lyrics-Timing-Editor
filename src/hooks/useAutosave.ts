"use client";
import { useEffect, useRef, useCallback } from "react";
import { LyricEntry } from "@/types";
export function useAutosave({ projectId, lyrics, intervalMs=5000, onSave }: { projectId:string; lyrics:LyricEntry[]; intervalMs?:number; onSave?:(ok:boolean)=>void; }) {
  const dirty=useRef(false); const lRef=useRef(lyrics); const saving=useRef(false);
  useEffect(()=>{ lRef.current=lyrics; dirty.current=true; },[lyrics]);
  const save=useCallback(async()=>{
    if(!dirty.current||saving.current)return; saving.current=true;
    try{ const r=await fetch(`/api/projects/${projectId}/lyrics`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lyrics:lRef.current.map(l=>({startTime:l.startTime,endTime:l.endTime,text:l.text,orderIndex:l.orderIndex}))})}); dirty.current=false; onSave?.(r.ok); }
    catch{ onSave?.(false); } finally{ saving.current=false; }
  },[projectId,onSave]);
  useEffect(()=>{ const id=setInterval(save,intervalMs); return ()=>clearInterval(id); },[save,intervalMs]);
  useEffect(()=>{ const h=(e:BeforeUnloadEvent)=>{ if(dirty.current){e.preventDefault();e.returnValue="";} }; window.addEventListener("beforeunload",h); return ()=>window.removeEventListener("beforeunload",h); },[]);
  return {save};
}
