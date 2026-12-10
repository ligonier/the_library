"use client";

import { Tabs } from "@heroui/react";
import { useRef, useState } from "react";
import { addNote, deleteNote } from "@/app/(library)/watch/[id]/actions";

type Segment = { start_ms: number; end_ms: number; text: string };
type Note = { id: string; at_ms: number; body: string };
type Clip = { id: string; title: string; start_ms: number; end_ms: number };

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// Beside the video: a Transcript / Moments / Discussion / Details panel. children (the summary and topics) sit between the player and the clips, which close the page.
export function EpisodePlayer({ src, poster, segments, clips, details, episodeId, notes, children }: { src: string; poster: string | null; segments: Segment[]; clips: Clip[]; details: [string, string][]; episodeId: string; notes: Note[]; children?: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState<Clip | null>(null); // the clip being played, which stops at its out point
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const shown = query ? segments.filter((s) => s.text.toLowerCase().includes(query.toLowerCase())) : segments;

  function seek(ms: number) {
    if (!video.current) return;
    setPlaying(null);
    video.current.currentTime = ms / 1000;
    void video.current.play();
  }

  function playClip(c: Clip) {
    if (!video.current) return;
    setPlaying(c);
    video.current.currentTime = c.start_ms / 1000;
    void video.current.play();
    video.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,400px)]">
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
      {/* On wide screens the panel is pinned to the video's height, so the row doesn't grow past the player. */}
      <div className="relative min-h-[60vh] lg:min-h-0">
        <Tabs variant="secondary" aria-label="About this message" className="absolute inset-0 flex flex-col rounded border border-line bg-white">
          <Tabs.ListContainer className="border-b border-line px-2">
            <Tabs.List className="w-full">
              {["Transcript", "Moments", "Discussion", "Details"].map((t) => (
                <Tabs.Tab key={t} id={t} className="h-11 flex-1 px-2 text-[11px] font-extrabold uppercase tracking-[.08em] text-[#6B655B]">
                  {t}
                  <Tabs.Indicator className="bg-olive" />
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.ListContainer>

          <Tabs.Panel id="Transcript" className="min-h-0 flex-1 overflow-y-auto p-3">
            {segments.length === 0 ? (
              <p className="p-2 text-sm text-[#6B655B]">No transcript yet.</p>
            ) : (
              <input
                type="search"
                aria-label="Search this transcript"
                placeholder="Search what was said"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="mb-2 h-9 w-full rounded-full border border-line px-4 text-sm outline-none focus:border-olive"
              />
            )}
            {shown.map((s) => {
              const active = now >= s.start_ms && now < s.end_ms;
              return (
                <button
                  key={s.start_ms}
                  type="button"
                  aria-current={active || undefined}
                  onClick={() => seek(s.start_ms)}
                  className={`flex w-full gap-3 rounded px-2 py-1.5 text-left text-sm hover:bg-cream ${active ? "bg-cream font-semibold text-ink" : ""}`}
                >
                  <span className="w-10 shrink-0 tabular-nums text-olive">{clock(s.start_ms)}</span>
                  <span>{s.text}</span>
                </button>
              );
            })}
            {query && shown.length === 0 && <p className="p-2 text-sm text-[#6B655B]">Nothing matches “{query}”.</p>}
          </Tabs.Panel>

          <Tabs.Panel id="Moments" className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            {clips.length === 0 ? (
              <p className="py-4 text-sm text-[#6B655B]">No moments marked in this message yet.</p>
            ) : (
              <>
                <p className="mt-3 mb-1 text-xs text-[#6B655B]">Marked by Ligonier editors. Play a moment to hear just that part.</p>
                <ul>
                  {clips.map((c) => (
                    <li key={c.id} className="flex items-center gap-3 border-b border-[#F0ECE3] py-3">
                      <span className="w-11 shrink-0 text-xs font-extrabold tabular-nums text-olive">{clock(c.start_ms)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] text-ink">{c.title}</p>
                        <p className="text-xs text-[#6B655B]">{clock(c.end_ms - c.start_ms)}{playing?.id === c.id && " · Playing"}</p>
                      </div>
                      <button type="button" onClick={() => playClip(c)} aria-label={`Play moment: ${c.title}`} className="h-8 rounded-sm border border-[#768D2F] px-3 text-[10.5px] font-extrabold uppercase tracking-[.1em] text-olive hover:bg-cream">
                        Play
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Tabs.Panel>

          <Tabs.Panel id="Discussion" className="flex min-h-0 flex-1 flex-col px-4 pb-4">
            <p className="mt-3 mb-1 text-xs text-[#6B655B]">My notes: only you can see them. Each one is pinned to where the video is when you save it.</p>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {notes.length === 0 && <li className="py-6 text-center text-sm text-[#6B655B]">No notes on this message yet.</li>}
              {notes.map((n) => (
                <li key={n.id} className="flex gap-3 border-b border-[#F0ECE3] py-3">
                  <button type="button" onClick={() => seek(n.at_ms)} aria-label={`Play from ${clock(n.at_ms)}`} className="h-6 shrink-0 text-xs font-extrabold tabular-nums text-olive hover:underline">
                    {clock(n.at_ms)}
                  </button>
                  <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm leading-relaxed">{n.body}</p>
                  <form action={deleteNote}>
                    <input type="hidden" name="id" value={n.id} />
                    <button type="submit" className="text-xs text-[#6B655B] hover:text-ink">Delete</button>
                  </form>
                </li>
              ))}
            </ul>
            <form
              action={async (fd) => {
                await addNote(fd);
                setDraft("");
              }}
              className="mt-3 flex gap-2"
            >
              <input type="hidden" name="episode_id" value={episodeId} />
              <input type="hidden" name="at_ms" value={Math.floor(now)} />
              <input
                name="body"
                required
                maxLength={2000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label={`Note at ${clock(now)}`}
                placeholder={`Note at ${clock(now)}`}
                className="h-10 min-w-0 flex-1 rounded-sm border border-line px-3 text-sm outline-none focus:border-olive"
              />
              <button type="submit" className="h-10 rounded-sm bg-accent px-4 text-[11.5px] font-extrabold uppercase tracking-[.1em] text-white">Save</button>
            </form>
          </Tabs.Panel>

          <Tabs.Panel id="Details" className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 text-sm">
            <dl>
              {details.map(([k, v]) => (
                <div key={k} className="flex gap-3 border-b border-[#F0ECE3] py-3">
                  <dt className="w-28 shrink-0 text-[#6B655B]">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Tabs.Panel>
        </Tabs>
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
