"use client";
const sc=[["Space","Stamp timestamp (Recording)"],["Enter","Save lyric (Typing)"],["Esc","Cancel / stop recording"],["↑ / ↓","Navigate lyrics"],["Backspace","Delete selected lyric"],["Ctrl+Z","Undo"],["Ctrl+Y","Redo"],["Ctrl+S","Save now"],["?","Toggle this help"]];
export function KeyboardShortcuts({ onClose }: { onClose:()=>void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-white">Keyboard Shortcuts</h2><button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">&times;</button></div>
        <ul className="space-y-2">{sc.map(([k,d])=><li key={k} className="flex items-center gap-3"><kbd className="bg-gray-700 border border-gray-600 text-gray-200 rounded px-2 py-0.5 text-xs font-mono shrink-0">{k}</kbd><span className="text-gray-400 text-sm">{d}</span></li>)}</ul>
      </div>
    </div>
  );
}
