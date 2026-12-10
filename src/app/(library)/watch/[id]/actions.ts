"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Notes go through the signed-in user's client, so row-level security keeps each note to its author.
export async function addNote(formData: FormData) {
  const body = String(formData.get("body") ?? "").trim();
  const atMs = Math.max(0, Math.floor(Number(formData.get("at_ms")) || 0));
  if (!body || body.length > 2000) return;
  const { error } = await (await createClient())
    .from("notes")
    .insert({ episode_id: String(formData.get("episode_id")), at_ms: atMs, body });
  if (error) throw error;
  refresh();
}

export async function deleteNote(formData: FormData) {
  const { error } = await (await createClient()).from("notes").delete().eq("id", String(formData.get("id")));
  if (error) throw error;
  refresh();
}

export async function saveClip(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const start = Math.max(0, Math.floor(Number(formData.get("start_ms")) || 0));
  const end = Math.floor(Number(formData.get("end_ms")) || 0);
  if (!title || title.length > 200 || end <= start) return;
  const { error } = await (await createClient())
    .from("user_clips")
    .insert({ episode_id: String(formData.get("episode_id")), title, start_ms: start, end_ms: end });
  if (error) throw error;
  refresh();
}

export async function deleteClip(formData: FormData) {
  const { error } = await (await createClient()).from("user_clips").delete().eq("id", String(formData.get("id")));
  if (error) throw error;
  refresh();
}
