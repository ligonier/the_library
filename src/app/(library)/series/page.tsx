import { PageHero, SeriesShowcase } from "@/components/SeriesShowcase";
import { getPublishedSeries } from "@/lib/series";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function TeachingSeriesPage() {
  const series = await getPublishedSeries("Teaching Series");
  return (
    <>
      <PageHero eyebrow="Teaching series" title="Learn the whole counsel of God.">
        <p className="max-w-xl text-lg leading-relaxed">
          In-depth courses from Dr. R.C. Sproul and other trusted teachers, lesson by lesson. Start at the beginning or jump to any lesson.
        </p>
      </PageHero>
      <div className="mx-auto grid max-w-[1280px] gap-14 px-6 py-14 md:px-10">
        {series.length ? (
          series.map((s) => <SeriesShowcase key={s.id} series={s} unit="lesson" />)
        ) : (
          <p className="text-[#6B655B]">No teaching series are published yet. An admin can publish them from the Admin page.</p>
        )}
      </div>
    </>
  );
}
