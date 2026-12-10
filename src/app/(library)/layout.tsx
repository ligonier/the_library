import { AppHeader } from "@/components/AppHeader";

export default function LibraryLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line px-6 py-6 text-xs font-extrabold tracking-[.1em] text-[#6B655B] md:px-10">
        ©2026 LIGONIER MINISTRIES · INTERNAL PROOF OF CONCEPT
      </footer>
    </>
  );
}
