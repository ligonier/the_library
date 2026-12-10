"use client";

import { useRef, useState } from "react";

type Segment = { start_ms: number; end_ms: number; text: string };
type Clip = { id: string; title: string; start_ms: number; end_ms: number };

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// children (the summary and topics) sit between the player and the clips, which close the page.
export function EpisodePlayer({ src, poster, segments, clips, children }: { src: string; poster: string | null; segments: Segment[]; clips: Clip[]; children?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState<Clip | null>(null); // the clip being played, which stops at its out point

  function playClip(c: Clip) {
    if (!video.current) return;
    setPlaying(c);
    video.current.currentTime = c.start_ms / 1000;
    void video.current.play();
    video.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <video
        ref={video}
        src={src}
        poster={poster ?? undefined}
        controls
        preload="metadata"
        onTimeUpdate={(e) => {
          const ms = e.currentTarget.currentTime * 1000;
          setNow(ms);
          if (!playing) return;
          if (ms >= playing.end_ms) e.currentTarget.pause();
          // Reaching the out point, or seeking away from the clip, goes back to the whole message.
          if (ms >= playing.end_ms || ms < playing.start_ms - 1000) setPlaying(null);
        }}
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
                  setPlaying(null);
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

    {children}

    {clips.length > 0 && (
      <section className="mt-12 border-t border-line pt-8">
        <h2 className="mb-5 font-serif text-3xl text-ink">Clips from this message</h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
          {clips.map((c) => (
            <li key={c.id} className={`overflow-hidden rounded border bg-white ${playing?.id === c.id ? "border-olive" : "border-line"}`}>
              <button type="button" onClick={() => playClip(c)} aria-label={`Play clip: ${c.title}`} className="relative block aspect-video w-full bg-[#16130E]">
                {/* The frame at the clip's in point. shortcut: each card loads a little of the full MP4; store a thumbnail per clip in the sync once pages have many clips. */}
                <video src={`${src}#t=${c.start_ms / 1000}`} preload="metadata" muted playsInline tabIndex={-1} aria-hidden="true" className="pointer-events-none size-full object-cover" />
                <span className="absolute bottom-2 right-2 rounded-sm bg-ink/80 px-1.5 py-0.5 text-[11px] font-extrabold text-white">{clock(c.end_ms - c.start_ms)}</span>
                {playing?.id === c.id && <span className="absolute left-2 top-2 rounded-sm bg-olive px-2 py-1 text-[11px] font-extrabold uppercase tracking-[.08em] text-white">Playing</span>}
              </button>
              <div className="p-4">
                <h3 className="font-serif text-xl leading-snug text-ink">{c.title}</h3>
                <p className="mt-1 text-[13px] tabular-nums text-[#6B655B]">{clock(c.start_ms)}–{clock(c.end_ms)}</p>
                <button
                  type="button"
                  onClick={() => playClip(c)}
                  className="mt-4 h-10 rounded-sm border border-[#768D2F] px-4 text-[11.5px] font-extrabold uppercase tracking-[.1em] text-olive hover:bg-cream"
                >
                  Play
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    )}
    </>
  );
}
