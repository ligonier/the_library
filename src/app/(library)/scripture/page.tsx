import NextLink from "next/link";
import { NEW_TESTAMENT, OLD_TESTAMENT } from "@/lib/catalog";

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function ScripturePage({ searchParams }: PageProps<"/scripture">) {
  const { book } = await searchParams;

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-12 md:px-10">
      <div className="eyebrow">Browse by Scripture</div>
      <h1 className="mt-3 mb-8 font-serif text-4xl text-ink">{book ? String(book) : "Find teaching by the passage you are preaching"}</h1>
      {book ? (
        <p className="text-[#6B655B]">Messages for this book will appear here once the first videos are loaded.</p>
      ) : (
        [["Old Testament", OLD_TESTAMENT], ["New Testament", NEW_TESTAMENT]].map(([label, books]) => (
          <section key={label as string} className="mb-10">
            <h2 className="mb-4 font-serif text-2xl text-ink">{label}</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
              {(books as string[]).map((b) => (
                <NextLink key={b} href={`/scripture?book=${encodeURIComponent(b)}`} className="rounded border border-line bg-cream px-3 py-2 text-sm hover:border-olive">
                  {b}
                </NextLink>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
