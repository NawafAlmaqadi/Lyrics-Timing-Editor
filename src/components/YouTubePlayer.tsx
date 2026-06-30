"use client";
export function YouTubePlayerContainer({ containerId }: { containerId: string }) {
  return (
    <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-xl">
      <div id={containerId} className="absolute inset-0" />
    </div>
  );
}
