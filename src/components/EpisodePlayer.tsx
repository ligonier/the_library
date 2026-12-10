"use client";

import { useRef, useState } from "react";

type Segment = { start_ms: number; end_ms: number; text: string };

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function EpisodePlayer({ src, poster, segments }: { src: string; poster: string | null; segments: Segment[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <video
        ref={video}
        src={src}
        poster={poster ?? undefined}
        controls
        preload="metadata"
        onTimeUpdate={(e) => setNow(e.currentTarget.currentTime * 1000)}
        className="aspect-video w-full rounded bg-black"
      />
      {/* On wide screens the transcript is pinned to the video's height, so the row doesn't grow past the player. */}
      <div className="relative">
        <section aria-label="Transcript" className="max-h-[60vh] overflow-y-auto rounded border border-line p-3 lg:absolute lg:inset-0 lg:max-h-none">
          {segments.length === 0 && <p className="p-2 text-sm text-[#6B655B]">No transcript yet.</p>}
          {segments.map((s) => {
            const active = now >= s.start_ms && now < s.end_ms;
            return (
              <button
                key={s.start_ms}
                type="button"
                aria-current={active || undefined}
                onClick={() => {
                  if (!video.current) return;
                  video.current.currentTime = s.start_ms / 1000;
                  void video.current.play();
                }}
                className={`flex w-full gap-3 rounded px-2 py-1.5 text-left text-sm hover:bg-cream ${active ? "bg-cream font-semibold text-ink" : ""}`}
              >
                <span className="w-10 shrink-0 tabular-nums text-olive">{clock(s.start_ms)}</span>
                <span>{s.text}</span>
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
}
