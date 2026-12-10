import { LoginForm } from "./LoginForm";

const ERRORS: Record<string, string> = {
  domain: "That email is not on the list for this preview. Ask the Library team for access.",
  link: "That sign-in link is invalid or expired. Request a new one.",
};

// Signed-in pages read the session (and the URL) on every request; they aren't expected to navigate instantly.
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-cream px-6 py-16">
      <div className="w-full max-w-md rounded-md border border-line bg-white p-8 shadow-sm">
        <div className="eyebrow">Ligonier Library · Internal preview</div>
        <h1 className="mt-3 mb-2 font-serif text-3xl text-ink">Sign in</h1>
        <p className="mb-6 text-sm text-[#6B655B]">Open to invited testers. We will email you a sign-in link.</p>
        {typeof error === "string" && ERRORS[error] && (
          <p role="alert" className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800">{ERRORS[error]}</p>
        )}
        <LoginForm next={typeof next === "string" ? next : "/"} />
      </div>
    </main>
  );
}
