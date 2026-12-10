// node --test scripts/*.test.mjs  (fixtures trimmed from the AL14 Calvinism collection in Iconik)
import { test } from "node:test";
import assert from "node:assert/strict";
import { toEpisode, toSegments, toSeries } from "./sync-iconik.mjs";

test("maps a collection", () => {
  assert.deepEqual(toSeries({ id: "c1", title: "AL14 Calvinism", metadata: { Description: ["It is impossible…"] } }), {
    iconik_collection_id: "c1",
    collection_name: "AL14 Calvinism",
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
