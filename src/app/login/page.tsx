import { LoginForm } from "./LoginForm";

const ERRORS: Record<string, string> = {
  domain: "That account is not a Ligonier account. Sign in with your @ligonier.org email.",
  link: "That sign-in link is invalid or expired. Request a new one.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-cream px-6 py-16">
      <div className="w-full max-w-md rounded-md border border-line bg-white p-8 shadow-sm">
        <div className="eyebrow">Ligonier Library · Internal preview</div>
        <h1 className="mt-3 mb-2 font-serif text-3xl text-ink">Sign in</h1>
        <p className="mb-6 text-sm text-[#6B655B]">Open to anyone with a Ligonier email address. We will email you a sign-in link.</p>
        {typeof error === "string" && ERRORS[error] && (
          <p role="alert" className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-800">{ERRORS[error]}</p>
        )}
        <LoginForm next={typeof next === "string" ? next : "/"} />
      </div>
    </main>
  );
}
