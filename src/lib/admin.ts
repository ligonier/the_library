import type { User } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// The four top-level buckets under the Iconik Products collection, and the series an admin may sync and publish.
// Ids are Iconik collections. A series can point at a format folder (e.g. FullResTexted) when that folder holds the
// copy to use; its title here replaces the folder's name.
// shortcut: a hand-picked list while the POC covers a few series; list each bucket's sub-collections from Iconik to open it up.
export const CATEGORIES = [
  {
    id: "e205349e-df86-11f1-a4a6-1a154ef48198",
    title: "Teaching Series",
    series: [
      { id: "2d9962e6-e4f4-11f1-bea4-daa704e2c5a4", title: "CAL14 Calvinism" },
      { id: "70f4b2c6-e4f3-11f1-a239-1e7b44c6e8f0", title: "BLE02 Blessings" },
      { id: "54774c60-bc4b-11f1-8039-662b80825544", title: "GOD14 - God Alone" },
      { id: "8381f74c-e4f7-11f1-946b-cec4ccf74c2d", title: "CHO02 - Chosen By God" },
      { id: "ab2e380e-e511-11f1-933c-f61ad3a60e26", title: "MYS01 - Mystery of the Trinity" },
    ],
  },
  {
    id: "6bff9d60-e018-11f1-8d66-9649691f4a3b",
    title: "National",
    series: [
      { id: "abdacc34-ae5e-11f1-b458-0217f4b7285b", title: "2024" },
      { id: "b4263714-e4ed-11f1-b246-caaf2784f41b", title: "2025" },
    ],
  },
  { id: "6feedd00-e018-11f1-974f-a6986631ea28", title: "Regional", series: [] },
  { id: "7511ddc8-e018-11f1-846e-ee4a4a75a13d", title: "Always Ready", series: [] },
];

export const isAdmin = (user: User | null) => user?.app_metadata?.role === "admin";

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!isAdmin(user)) notFound(); // hide the page from non-admins
}

// Guards the server actions: only listed series can be synced.
export function findSeries(id: string) {
  const series = CATEGORIES.flatMap((c) => c.series).find((s) => s.id === id);
  if (!series) throw new Error("That series isn't on the admin list");
  return series;
}
