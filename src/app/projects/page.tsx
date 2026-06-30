"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { ProjectSummary } from "@/types";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchProjects = useCallback((q: string) => {
    fetch(`/api/projects${q ? `?search=${encodeURIComponent(q)}` : ""}`)
      .then(r => r.json())
      .then(setProjects)
      .finally(() => setLoading(false));
  }, []);

  // Initial load
  useEffect(() => { fetchProjects(""); }, [fetchProjects]);

  // Debounced search — 300 ms
  const handleSearch = (val: string) => {
    setSearch(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchProjects(val), 300);
  };

  const del = async (id: string) => {
    if (!confirm("Delete?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    setProjects(p => p.filter(x => x.id !== id));
  };

  const fav = async (id: string, f: boolean) => {
    await fetch(`/api/projects/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isFavorite: f }) });
    setProjects(p => p.map(x => x.id === id ? { ...x, isFavorite: f } : x));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center gap-4">
        <a href="/" className="text-gray-400 hover:text-white text-sm">← Home</a>
        <h1 className="text-xl font-bold">My Projects</h1>
        <div className="ml-auto flex items-center gap-3">
          <input
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-300 placeholder-gray-500 w-48 focus:outline-none"
            placeholder="Search…"
            value={search}
            onChange={e => handleSearch(e.target.value)}
          />
          <a href="/" className="px-4 py-1.5 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-lg">+ New</a>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 animate-pulse">
                <div className="aspect-video rounded-lg bg-gray-800 mb-3" />
                <div className="h-4 bg-gray-800 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-800 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-24 text-gray-500">
            <p className="text-5xl mb-4">🎵</p>
            <p>{search ? `No projects match "${search}"` : <>No projects yet. <a href="/" className="text-brand-400">Create one →</a></>}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {projects.map(p => (
              <a key={p.id} href={`/editor/${p.id}`} className="group relative bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-brand-500/40 rounded-2xl p-4 flex flex-col gap-3 transition-all">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-800">
                  <img
                    src={`https://img.youtube.com/vi/${p.videoId}/mqdefault.jpg`}
                    alt={p.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {p.isPublished && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-green-600/90 text-white text-[10px] font-semibold rounded">Published</span>
                  )}
                </div>
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white truncate">{p.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{p._count.lyrics} lines · {new Date(p.updatedAt).toLocaleDateString()}</p>
                  </div>
                  <button onClick={e => { e.preventDefault(); fav(p.id, !p.isFavorite); }} className="text-lg shrink-0">{p.isFavorite ? "★" : "☆"}</button>
                </div>
                <button
                  onClick={e => { e.preventDefault(); del(p.id); }}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-red-900/60 hover:bg-red-700 text-red-300 text-xs"
                >🗑</button>
              </a>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
