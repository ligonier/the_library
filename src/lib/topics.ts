import { createClient } from "@/lib/supabase/server";

// Topics are the "Episode Search Tags" of published episodes (row-level security hides the rest).
// shortcut: loads every published episode's tags and counts them here; move to a SQL view once there are thousands of episodes.
export type TaggedEpisode = {
  id: string;
  episode_number: number | null;
  episode_title: string;
  speaker: string | null;
  duration_ms: number | null;
  search_tags: string[];
  series: { id: string; series_title: string | null; collection_name: string } | null;
};

export async function getTaggedEpisodes() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("episodes")
    .select("id, episode_number, episode_title, speaker, duration_ms, search_tags, series(id, series_title, collection_name)")
    .order("episode_number");
  return (data ?? []) as unknown as TaggedEpisode[]; // series is one row per episode (many-to-one)
}

type Tagged = { search_tags: string[] };

// Tags that differ only by case count as one topic, shown as first seen.
export function countTopics(episodes: Tagged[]) {
  const topics = new Map<string, { name: string; count: number }>();
  for (const e of episodes)
    for (const t of e.search_tags) {
      const topic = topics.get(t.toLowerCase()) ?? { name: t, count: 0 };
      topic.count++;
      topics.set(t.toLowerCase(), topic);
    }
  return [...topics.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const hasTopic = (e: Tagged, topic: string) => e.search_tags.some((t) => t.toLowerCase() === topic.toLowerCase());
