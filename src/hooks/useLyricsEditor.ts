"use client";
import { useCallback, useReducer } from "react";
import { LyricEntry, EditorMode, EditorState } from "@/types";
import { generateId } from "@/lib/utils";
type Action =
  | { type:"SET_MODE"; mode:EditorMode } | { type:"SET_PENDING"; timestamp:number }
  | { type:"SET_INPUT"; text:string } | { type:"COMMIT_LYRIC"; projectId:string }
  | { type:"UPDATE_LYRIC"; id:string; changes:Partial<Pick<LyricEntry,"text"|"startTime"|"endTime">> }
  | { type:"DELETE_LYRIC"; id:string } | { type:"SET_ACTIVE"; index:number }
  | { type:"MOVE_LYRIC"; id:string; direction:"up"|"down" } | { type:"MERGE_LYRICS"; id:string }
  | { type:"SPLIT_LYRIC"; id:string; splitAt:number } | { type:"DUPLICATE_LYRIC"; id:string }
  | { type:"BULK_SET"; lyrics:LyricEntry[] } | { type:"UNDO" } | { type:"REDO" };
function recalc(l: LyricEntry[]): LyricEntry[] { return l.map((x,i)=>({...x,endTime:l[i+1]?.startTime??x.endTime,orderIndex:i})); }
function hist(s: EditorState) { return { history:[...s.history.slice(-100),s.lyrics], future:[] as LyricEntry[][] }; }
function init(lyrics: LyricEntry[]): EditorState { return {lyrics,mode:"idle",pendingTimestamp:null,activeIndex:-1,inputText:"",history:[],future:[]}; }
function reducer(s: EditorState, a: Action): EditorState {
  switch(a.type){
    case "SET_MODE": return {...s,mode:a.mode};
    case "SET_PENDING": return {...s,pendingTimestamp:a.timestamp,mode:"typing",inputText:""};
    case "SET_INPUT": return {...s,inputText:a.text};
    case "COMMIT_LYRIC": {
      if(!s.pendingTimestamp||!s.inputText.trim()) return {...s,mode:"recording",pendingTimestamp:null,inputText:""};
      const n: LyricEntry = {id:generateId(),projectId:a.projectId,startTime:s.pendingTimestamp,endTime:null,text:s.inputText.trim(),orderIndex:s.lyrics.length};
      const l = recalc([...s.lyrics,n]);
      return {...s,...hist(s),lyrics:l,mode:"recording",pendingTimestamp:null,inputText:"",activeIndex:l.length-1};
    }
    case "UPDATE_LYRIC": return {...s,...hist(s),lyrics:recalc(s.lyrics.map(l=>l.id===a.id?{...l,...a.changes}:l))};
    case "DELETE_LYRIC": { const idx=s.lyrics.findIndex(l=>l.id===a.id); return {...s,...hist(s),lyrics:recalc(s.lyrics.filter(l=>l.id!==a.id)),activeIndex:Math.max(0,idx-1)}; }
    case "SET_ACTIVE": return {...s,activeIndex:a.index};
    case "MOVE_LYRIC": {
      const i=s.lyrics.findIndex(l=>l.id===a.id); if(i<0)return s;
      const t=a.direction==="up"?i-1:i+1; if(t<0||t>=s.lyrics.length)return s;
      const l=[...s.lyrics]; [l[i],l[t]]=[l[t],l[i]];
      return {...s,...hist(s),lyrics:recalc(l),activeIndex:t};
    }
    case "MERGE_LYRICS": {
      const i=s.lyrics.findIndex(l=>l.id===a.id); if(i<0||i>=s.lyrics.length-1)return s;
      const m={...s.lyrics[i],text:s.lyrics[i].text+" "+s.lyrics[i+1].text,endTime:s.lyrics[i+1].endTime};
      return {...s,...hist(s),lyrics:recalc([...s.lyrics.slice(0,i),m,...s.lyrics.slice(i+2)])};
    }
    case "SPLIT_LYRIC": {
      const i=s.lyrics.findIndex(l=>l.id===a.id); if(i<0)return s;
      const l=s.lyrics[i]; const words=l.text.split(" "); const at=Math.max(1,Math.min(a.splitAt,words.length-1));
      const half=((l.endTime??l.startTime+5)-l.startTime)/2;
      const a2:LyricEntry={...l,text:words.slice(0,at).join(" "),endTime:l.startTime+half};
      const b:LyricEntry={...l,id:generateId(),text:words.slice(at).join(" "),startTime:l.startTime+half};
      return {...s,...hist(s),lyrics:recalc([...s.lyrics.slice(0,i),a2,b,...s.lyrics.slice(i+1)])};
    }
    case "DUPLICATE_LYRIC": { const i=s.lyrics.findIndex(l=>l.id===a.id); if(i<0)return s; const d={...s.lyrics[i],id:generateId()}; return {...s,...hist(s),lyrics:recalc([...s.lyrics.slice(0,i+1),d,...s.lyrics.slice(i+1)])}; }
    case "BULK_SET": return {...s,...hist(s),lyrics:recalc(a.lyrics)};
    case "UNDO": { if(!s.history.length)return s; const prev=s.history[s.history.length-1]; return {...s,lyrics:prev,history:s.history.slice(0,-1),future:[s.lyrics,...s.future]}; }
    case "REDO": { if(!s.future.length)return s; const next=s.future[0]; return {...s,lyrics:next,history:[...s.history,s.lyrics],future:s.future.slice(1)}; }
    default: return s;
  }
}
export function useLyricsEditor(initialLyrics: LyricEntry[]=[]) {
  const [state,dispatch]=useReducer(reducer,init(initialLyrics));
  return {
    state,
    startRecording: useCallback(()=>dispatch({type:"SET_MODE",mode:"recording"}),[]),
    stopRecording: useCallback(()=>dispatch({type:"SET_MODE",mode:"idle"}),[]),
    stampNow: useCallback((t:number)=>dispatch({type:"SET_PENDING",timestamp:t}),[]),
    setInput: useCallback((text:string)=>dispatch({type:"SET_INPUT",text}),[]),
    commitLyric: useCallback((pid:string)=>dispatch({type:"COMMIT_LYRIC",projectId:pid}),[]),
    updateLyric: useCallback((id:string,c:any)=>dispatch({type:"UPDATE_LYRIC",id,changes:c}),[]),
    deleteLyric: useCallback((id:string)=>dispatch({type:"DELETE_LYRIC",id}),[]),
    setActive: useCallback((i:number)=>dispatch({type:"SET_ACTIVE",index:i}),[]),
    moveLyric: useCallback((id:string,d:"up"|"down")=>dispatch({type:"MOVE_LYRIC",id,direction:d}),[]),
    mergeLyrics: useCallback((id:string)=>dispatch({type:"MERGE_LYRICS",id}),[]),
    splitLyric: useCallback((id:string,at:number)=>dispatch({type:"SPLIT_LYRIC",id,splitAt:at}),[]),
    duplicateLyric: useCallback((id:string)=>dispatch({type:"DUPLICATE_LYRIC",id}),[]),
    bulkSet: useCallback((l:LyricEntry[])=>dispatch({type:"BULK_SET",lyrics:l}),[]),
    undo: useCallback(()=>dispatch({type:"UNDO"}),[]),
    redo: useCallback(()=>dispatch({type:"REDO"}),[]),
    canUndo: state.history.length>0, canRedo: state.future.length>0,
  };
}
