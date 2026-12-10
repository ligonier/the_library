// Server-only: looks up a video's playable sources in Brightcove by reference id (e.g. CAL14MI.01).
type Source = { container?: string; src?: string; height?: number };

export async function getBrightcovePlayback(referenceId: string) {
  const res = await fetch(
    `https://edge.api.brightcove.com/playback/v1/accounts/${process.env.BRIGHTCOVE_ACCOUNT_ID}/videos/ref:${encodeURIComponent(referenceId)}`,
    { headers: { "BCOV-Policy": process.env.BRIGHTCOVE_POLICY_KEY ?? "" }, cache: "no-store" },
  );
  if (!res.ok) return null;
  const video: { sources?: Source[]; poster?: string } = await res.json();
  // shortcut: plays the best progressive MP4 (1080p) in a plain <video>; move to HLS or Mux for adaptive streaming and clipping.
  const mp4 = (video.sources ?? [])
    .filter((s) => s.container === "MP4" && s.src?.startsWith("https://"))
    .sort((a, b) => (b.height ?? 0) - (a.height ?? 0))[0];
  return mp4?.src ? { src: mp4.src, poster: video.poster ?? null } : null;
}
