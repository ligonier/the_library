// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function AskPage({ searchParams }: PageProps<"/ask">) {
  const { q } = await searchParams;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="eyebrow">Ask the library</div>
      <h1 className="mt-3 mb-6 font-serif text-4xl text-ink">Ask a question, find the moment</h1>
      <form className="mb-8 flex h-14 items-center gap-2 rounded-full border border-line bg-white pl-6 pr-2 shadow-sm">
        <input name="q" defaultValue={q ? String(q) : ""} aria-label="Ask a question" placeholder="What did R.C. Sproul teach about holiness?" className="min-w-0 flex-1 bg-transparent outline-none" />
        <button type="submit" className="h-10 rounded-full bg-accent px-5 text-[11.5px] font-extrabold uppercase tracking-[.1em] text-white">Ask</button>
      </form>
      {q && (
        <p className="text-[#6B655B]">
          Agentic search over transcripts is the next step. Your question “{String(q)}” will be answered with moments from the library here.
        </p>
      )}
    </div>
  );
}
