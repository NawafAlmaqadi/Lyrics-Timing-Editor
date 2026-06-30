export interface LyricEntry {
  id: string; projectId: string; startTime: number;
  endTime: number | null; text: string; orderIndex: number;
}
export interface Project {
  id: string; title: string; youtubeUrl: string; videoId: string;
  language: string | null; author: string | null; notes: string | null;
  isFavorite: boolean; isPublished: boolean; userId: string; lyrics: LyricEntry[];
  createdAt: string; updatedAt: string;
}
// Lightweight shape returned by the projects list API (no full lyrics array)
// isPublished is derived server-side from the notes JSON field — no migration needed
export interface ProjectSummary {
  id: string; title: string; youtubeUrl: string; videoId: string;
  language: string | null; author: string | null;
  isFavorite: boolean; isPublished: boolean; userId: string;
  createdAt: string; updatedAt: string;
  _count: { lyrics: number };
}
export type EditorMode = "idle" | "recording" | "typing" | "reviewing";
export interface EditorState {
  lyrics: LyricEntry[]; mode: EditorMode; pendingTimestamp: number | null;
  activeIndex: number; inputText: string;
  history: LyricEntry[][]; future: LyricEntry[][];
}
export type ExportFormat = "lrc"|"srt"|"json"|"txt"|"csv";
export type ImportFormat = "lrc"|"srt"|"txt"|"json";
export interface ParsedLyric { startTime: number; text: string; }
export interface YTPlayer {
  playVideo(): void; pauseVideo(): void; seekTo(s:number,a?:boolean): void;
  getCurrentTime(): number; getDuration(): number; getPlayerState(): number; destroy(): void;
}
export interface YTPlayerEvent { target: YTPlayer; data: number; }
declare global {
  interface Window {
    YT: { Player: new (id:string, opts:any) => YTPlayer; PlayerState: any; };
    onYouTubeIframeAPIReady: () => void;
  }
}
