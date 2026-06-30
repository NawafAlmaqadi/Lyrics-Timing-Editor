import { LyricEntry, ParsedLyric, ExportFormat } from "@/types";
export function formatTime(s: number): string {
  const m = Math.floor(s/60); const sec = (s%60).toFixed(2).padStart(5,"0");
  return `${m}:${sec}`;
}
export function formatTimeLRC(s: number): string {
  const m = Math.floor(s/60); const sec = (s%60).toFixed(2).padStart(5,"0");
  return `${String(m).padStart(2,"0")}:${sec}`;
}
export function formatTimeSRT(s: number): string {
  const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=Math.floor(s%60),ms=Math.round((s%1)*1000);
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")},${String(ms).padStart(3,"0")}`;
}
export function extractVideoId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?/\s]{11})/);
  return m ? m[1] : (url.match(/^([a-zA-Z0-9_-]{11})$/) ? url : null);
}
export function exportLyrics(lyrics: LyricEntry[], format: ExportFormat, title = "lyrics"): void {
  const sorted = [...lyrics].sort((a,b)=>a.orderIndex-b.orderIndex);
  let content="", mime="text/plain", ext="txt";
  if (format==="lrc") { content=sorted.map(l=>`[${formatTimeLRC(l.startTime)}]${l.text}`).join("\n"); ext="lrc"; }
  else if (format==="srt") { content=sorted.map((l,i)=>`${i+1}\n${formatTimeSRT(l.startTime)} --> ${formatTimeSRT(l.endTime??l.startTime+5)}\n${l.text}\n`).join("\n"); ext="srt"; }
  else if (format==="json") { content=JSON.stringify(sorted.map(l=>({startTime:l.startTime,endTime:l.endTime,text:l.text})),null,2); mime="application/json"; ext="json"; }
  else if (format==="txt") { content=sorted.map(l=>l.text).join("\n"); }
  else if (format==="csv") { content="startTime,endTime,text\n"+sorted.map(l=>`${l.startTime},${l.endTime??""},${JSON.stringify(l.text)}`).join("\n"); mime="text/csv"; ext="csv"; }
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([content],{type:mime})); a.download=`${title}.${ext}`; a.click();
}
export function importLRC(text: string): ParsedLyric[] {
  return text.split("\n").flatMap(l=>{ const m=l.match(/\[(\d{2}:\d{2}(?:\.\d+)?)\](.*)/); return m?[{startTime:parseFloat(m[1].split(":")[0])*60+parseFloat(m[1].split(":")[1]),text:m[2].trim()}]:[]; }).sort((a,b)=>a.startTime-b.startTime);
}
export function importSRT(text: string): ParsedLyric[] {
  return text.trim().split(/\n\n+/).flatMap(block=>{ const lines=block.split("\n"); if(lines.length<3)return []; const m=lines[1].match(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->/); if(!m)return []; const [h,min,s]=m[1].split(":"); const [sec,ms]=s.split(","); return [{startTime:+h*3600+ +min*60+ +sec+ +ms/1000,text:lines.slice(2).join(" ").trim()}]; });
}
export function importTXT(text: string): ParsedLyric[] {
  return text.split("\n").map((l,i)=>({startTime:i*3,text:l.trim()})).filter(l=>l.text);
}
export function importJSON(text: string): ParsedLyric[] {
  try { const d=JSON.parse(text); return Array.isArray(d)?d.filter((x:any)=>typeof x.startTime==="number"&&typeof x.text==="string"):[];} catch{return [];}
}
export function generateId(): string { return Math.random().toString(36).slice(2,11); }
