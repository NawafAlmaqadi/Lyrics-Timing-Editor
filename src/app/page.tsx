"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { extractVideoId } from "@/lib/utils";
export default function Home() {
  const router = useRouter();
  const [url, setUrl] = useState(""); const [title, setTitle] = useState(""); const [loading, setLoading] = useState(false);
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractVideoId(url.trim())) { toast.error("Invalid YouTube URL"); return; }
    setLoading(true);
    const res = await fetch("/api/projects", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ title:title||"Untitled", youtubeUrl:url.trim() }) });
    if (res.ok) { const p = await res.json(); router.push(`/editor/${p.id}`); }
    else { toast.error("Failed — are you signed in?"); setLoading(false); }
  };
  return (
    <main className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4">
      {loading && (
        <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-300 text-sm font-medium">Creating project…</p>
        </div>
      )}
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center"><div className="text-5xl">🎵</div><h1 className="text-3xl font-bold text-white mt-3">Lyrics Timing Editor</h1><p className="text-gray-400 mt-1">Sync lyrics to YouTube — keyboard-first</p></div>
        <form onSubmit={handleCreate} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div><label className="text-sm text-gray-400">YouTube URL</label><input type="url" className="w-full mt-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 text-sm" placeholder="https://youtube.com/watch?v=..." value={url} onChange={e=>setUrl(e.target.value)} required autoFocus /></div>
          <div><label className="text-sm text-gray-400">Project title <span className="text-gray-600">(optional)</span></label><input type="text" className="w-full mt-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 text-sm" placeholder="Song — Artist" value={title} onChange={e=>setTitle(e.target.value)} /></div>
          <button type="submit" disabled={loading||!url} className="w-full py-3 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white font-semibold rounded-xl transition-all">
            {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block"/>Creating…</span> : "▶ Open Editor"}
          </button>
        </form>
        <div className="text-center"><a href="/projects" className="text-brand-400 hover:text-brand-300 text-sm">View all projects →</a></div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 text-xs text-gray-500 space-y-1">
          <p className="text-gray-400 font-medium mb-1">How it works</p>
          <p>1. Paste a YouTube URL and open the editor</p><p>2. Press ▶ Start Editing</p><p>3. Press Space to stamp the time · type lyric · press Enter</p><p>4. Repeat — auto-saves every 5s</p>
        </div>
      </div>
    </main>
  );
}
