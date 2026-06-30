"use client";
import { useRef, useState } from "react";
import { LyricEntry, ExportFormat, ImportFormat, ParsedLyric } from "@/types";
import { exportLyrics, importLRC, importSRT, importTXT, importJSON, generateId } from "@/lib/utils";
export function ImportExport({ lyrics, projectId, projectTitle, onImport, onClose }:{ lyrics:LyricEntry[]; projectId:string; projectTitle:string; onImport:(l:LyricEntry[])=>void; onClose:()=>void; }) {
  const fileRef=useRef<HTMLInputElement>(null); const [tab,setTab]=useState<"export"|"import">("export");
  const [fmt,setFmt]=useState<ImportFormat>("lrc"); const [text,setText]=useState(""); const [preview,setPreview]=useState<ParsedLyric[]>([]);
  const parse=(t:string,f:ImportFormat)=>({lrc:importLRC,srt:importSRT,txt:importTXT,json:importJSON}[f](t));
  const confirm=()=>{ onImport(preview.map((p,i)=>({id:generateId(),projectId,startTime:p.startTime,endTime:preview[i+1]?.startTime??null,text:p.text,orderIndex:i}))); onClose(); };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700"><h2 className="text-lg font-semibold text-white">Import / Export</h2><button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button></div>
        <div className="flex border-b border-gray-700">{(["export","import"] as const).map(t=><button key={t} className={`flex-1 py-2 text-sm capitalize ${tab===t?"text-brand-400 border-b-2 border-brand-400":"text-gray-400 hover:text-white"}`} onClick={()=>setTab(t)}>{t}</button>)}</div>
        <div className="flex-1 overflow-y-auto p-6">
          {tab==="export"?(
            <div className="grid grid-cols-2 gap-3">
              {(["lrc","srt","json","txt","csv"] as ExportFormat[]).map(f=><button key={f} className="p-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl text-left" onClick={()=>exportLyrics(lyrics,f,projectTitle)}><span className="font-semibold text-white text-sm uppercase">{f}</span></button>)}
            </div>
          ):(
            <div className="space-y-4">
              <div className="flex gap-2">{(["lrc","srt","txt","json"] as ImportFormat[]).map(f=><button key={f} className={`px-3 py-1 rounded-lg text-sm uppercase ${fmt===f?"bg-brand-500 text-white":"bg-gray-800 text-gray-400"}`} onClick={()=>{setFmt(f);if(text)setPreview(parse(text,f));}}>{f}</button>)}</div>
              <div className="flex items-center gap-3"><input ref={fileRef} type="file" accept=".lrc,.srt,.txt,.json" className="hidden" onChange={e=>{const f=e.target.files?.[0];if(!f)return;const ext=f.name.split(".").pop() as ImportFormat;setFmt(ext);const r=new FileReader();r.onload=ev=>{const t=ev.target?.result as string;setText(t);setPreview(parse(t,ext));};r.readAsText(f);}} /><button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm text-gray-300" onClick={()=>fileRef.current?.click()}>Upload file</button></div>
              <textarea className="w-full h-32 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 font-mono resize-none focus:outline-none focus:border-brand-500" placeholder={`Paste ${fmt.toUpperCase()}…`} value={text} onChange={e=>{setText(e.target.value);setPreview(parse(e.target.value,fmt));}} />
              {preview.length>0&&<div className="bg-gray-800 border border-gray-700 rounded-lg max-h-32 overflow-y-auto divide-y divide-gray-700/50">{preview.slice(0,15).map((p,i)=><div key={i} className="flex gap-3 px-3 py-1.5 text-xs"><span className="font-mono text-brand-400 shrink-0">{p.startTime.toFixed(2)}s</span><span className="text-gray-300 truncate">{p.text}</span></div>)}{preview.length>15&&<p className="px-3 py-1.5 text-xs text-gray-500">…and {preview.length-15} more</p>}</div>}
            </div>
          )}
        </div>
        {tab==="import"&&<div className="px-6 py-4 border-t border-gray-700 flex justify-end gap-3"><button onClick={onClose} className="px-4 py-2 text-sm text-gray-400">Cancel</button><button disabled={!preview.length} onClick={confirm} className="px-4 py-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white text-sm rounded-lg font-medium">Import {preview.length>0?`${preview.length} lines`:""}</button></div>}
      </div>
    </div>
  );
}
