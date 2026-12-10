// node --test scripts/*.test.mjs  (fixtures trimmed from the CAL14 Calvinism collection in Iconik)
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickEpisodes, tags, toClip, toEpisode, toSegments, toSeries } from "./sync-iconik.mjs";

test("maps a collection", () => {
  assert.deepEqual(toSeries({ id: "c1", title: "CAL14 Calvinism", metadata: { Description: ["It is impossible…"] } }), {
    iconik_collection_id: "c1",
    collection_name: "CAL14 Calvinism",
    description: "It is impossible…",
  });
});

test("maps an episode's Products metadata", () => {
  const ep = toEpisode(
    {
      id: "a1",
      title: "01 - What Is Calvinism?",
      duration_milliseconds: 1418851,
      metadata: {
        EpisodeNumber: [1],
        Product_Code: ["CAL14"],
        ReleaseDate: ["2015-07-07T00:00:00"],
        SeriesTitle: ["Calvinism and the Christian Life"],
        Speaker: ["Ian Hamilton"],
        TeachingTitle: ["What Is Calvinism?"],
        TranscriptionSummary: ["The first lecture…"],
        TranscriptionTopics: ["John Calvin’s life and ministry", "Romans 11:33–36 and Romans 12"],
        BrightCoveReferenceID: ["CAL14MI.01"],
      },
    },
    "s1",
  );
  assert.equal(ep.episode_title, "What Is Calvinism?");
  assert.equal(ep.episode_number, 1);
  assert.equal(ep.product_code, "CAL14");
  assert.equal(ep.release_date, "2015-07-07");
  assert.deepEqual(ep.topics, ["John Calvin’s life and ministry", "Romans 11:33–36 and Romans 12"]);
  assert.equal(ep.brightcove_reference_id, "CAL14MI.01");
});

test("episode falls back to asset title when metadata is empty", () => {
  const ep = toEpisode({ id: "a2", title: "Untitled", metadata: {} }, "s1");
  assert.equal(ep.episode_title, "Untitled");
  assert.equal(ep.episode_number, null);
  assert.deepEqual(ep.topics, []);
});

test("keeps one transcription, sorted, with line breaks collapsed", () => {
  const segs = toSegments(
    [
      { transcription_id: "t1", time_start_milliseconds: 13814, time_end_milliseconds: 19419, segment_text: "where we will explore the\nquestion" },
      { transcription_id: "t1", time_start_milliseconds: 10377, time_end_milliseconds: 13814, segment_text: "Welcome to the first of\nour series" },
      { transcription_id: "t2", time_start_milliseconds: 10377, time_end_milliseconds: 13814, segment_text: "Bienvenue" },
    ],
    "e1",
  );
  assert.deepEqual(segs.map((s) => s.text), ["Welcome to the first of our series", "where we will explore the question"]);
});

test("keeps one copy of each episode across format sub-collections", () => {
  const ref = (r, extra = {}) => ({ BrightCoveReferenceID: [r], ...extra });
  const picked = pickEpisodes(
    [
      { id: "edovo-1", in_collections: ["sub2"], metadata: ref("CHO02MI.01") },
      { id: "texted-1", in_collections: ["sub1"], metadata: ref("CHO02MI.01", { TranscriptionSummary: ["…"] }) },
      { id: "direct-2", in_collections: ["series"], metadata: ref("CHO02MI.02") },
      { id: "texted-2", in_collections: ["sub1"], metadata: ref("CHO02MI.02", { TranscriptionSummary: ["…"] }) },
      { id: "no-ref", in_collections: ["sub1"], metadata: {} },
      { id: "no-ref", in_collections: ["sub1"], metadata: {} },
    ],
    "series",
  );
  assert.deepEqual(picked.map((a) => a.id).sort(), ["direct-2", "no-ref", "texted-1"]);
});

test("reads Episode Search Tags as a list or a comma-separated value", () => {
  assert.deepEqual(tags(["Grace", "Sovereignty of God"]), ["Grace", "Sovereignty of God"]);
  assert.deepEqual(tags(["Grace, Prayer ,", "Grace"]), ["Grace", "Prayer"]);
  assert.deepEqual(tags(["Prophet, Priest, and King", "Christ the Mediator"]), ["Prophet, Priest, and King", "Christ the Mediator"]);
  assert.deepEqual(tags(undefined), []);
});

test("maps a subclip and drops the product code from its title", () => {
  const clip = toClip({ id: "s1", title: "CAL14 – God Subdued My Heart", time_start_milliseconds: 90958, time_end_milliseconds: 146313 }, "e1");
  assert.equal(clip.title, "God Subdued My Heart");
  assert.deepEqual([clip.episode_id, clip.iconik_asset_id, clip.start_ms, clip.end_ms], ["e1", "s1", 90958, 146313]);
  assert.equal(toClip({ id: "s2", title: "Holy, holy, holy", time_start_milliseconds: 0, time_end_milliseconds: 1 }, "e1").title, "Holy, holy, holy");
});
