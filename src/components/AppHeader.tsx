import NextLink from "next/link";
import { isAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

const NAV = [
  { href: "/", label: "Discover" },
  { href: "/scripture", label: "Scripture" },
  { href: "/series", label: "Teaching Series" },
  { href: "/conferences", label: "Conferences" },
  { href: "/topics", label: "Topics" },
  { href: "/ask", label: "Ask" },
];

export async function AppHeader() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <header className="flex flex-wrap items-center gap-x-7 gap-y-4 border-b border-line bg-cream px-6 py-3 md:px-10">
      <NextLink href="/" className="font-serif text-2xl text-ink no-underline">Library</NextLink>
      <form action="/ask" className="flex h-10 min-w-0 max-w-[520px] flex-[1_1_320px] items-center rounded-full border border-line bg-white px-4">
        <input
          name="q"
          aria-label="Search the library"
          placeholder="Search a passage, topic, teacher, or anything said"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
      </form>
      <nav className="ml-auto flex flex-wrap items-center gap-6">
        {NAV.map((item) => (
          <NextLink key={item.href} href={item.href} className="text-[11px] font-extrabold uppercase tracking-[.1em] text-[#333] hover:text-olive">
            {item.label}
          </NextLink>
        ))}
        {isAdmin(user) && (
          <NextLink href="/admin" className="text-[11px] font-extrabold uppercase tracking-[.1em] text-[#333] hover:text-olive">Admin</NextLink>
        )}
        {user && (
          <form action="/auth/signout" method="post" className="flex items-center gap-3">
            <span className="text-xs text-[#6B655B]">{user.email}</span>
            <button type="submit" className="text-[11px] font-extrabold uppercase tracking-[.1em] text-olive hover:underline">Sign out</button>
          </form>
        )}
      </nav>
    </header>
  );
}
