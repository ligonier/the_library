// Admin pages read live Iconik and Supabase data on every visit; they aren't expected to navigate instantly.
export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
