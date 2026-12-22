"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";

const css = `
.glow{background:
radial-gradient(closest-side at 45% 48%,#ff4d6d,#ff4d6dcc 30%,transparent),
radial-gradient(closest-side at 72% 30%,#ffa45cb3,transparent),
radial-gradient(closest-side at 68% 72%,#b36bffb3,transparent);
filter:blur(30px);animation:drift 12s ease-in-out infinite alternate}
@keyframes drift{to{transform:translate(4%,-3%) scale(1.08)}}
@media(prefers-reduced-motion:reduce){.glow{animation:none}}
`;

export default function ForgotPassword() {
  const [note, setNote] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    // Send the reset email with your auth provider here.
    setNote("Password reset isn’t connected yet.");
  }
  const field =
    "w-full rounded-xl bg-[#18181b] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#ff4d6d]";
  const link = "font-semibold text-[#ff7a92] hover:underline";

  return (
    <main className="grid min-h-dvh bg-black text-[#f4f4f5] lg:h-dvh lg:grid-cols-2 lg:grid-rows-1">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <aside className="relative m-2 hidden min-h-0 overflow-hidden rounded-2xl bg-[#12080b] lg:block">
        <div aria-hidden="true" className="glow absolute inset-0" />
        <Link
          href="/"
          className="absolute left-6 top-6 text-3xl font-bold tracking-tight"
        >
          Chalk
        </Link>
        <p className="absolute bottom-6 left-6 max-w-xs text-2xl font-bold leading-snug">
          Your notes and diagrams in one workspace
        </p>
      </aside>

      <section className="flex min-h-0 flex-col overflow-y-auto px-6 py-4">
        <div className="m-auto w-full max-w-[17rem] space-y-3">
          <Link href="/" className="block text-2xl font-bold lg:hidden">
            Chalk
          </Link>
          <h1 className="text-2xl font-bold">Forgot password?</h1>
          <p className="pb-2 text-sm text-[#a1a1aa]">
            Enter your email to reset your password.
          </p>

          <form
            onSubmit={submit}
            onChange={() => setNote("")}
            className="space-y-2"
          >
            <input
              type="email"
              name="email"
              aria-label="Email"
              placeholder="Email"
              autoComplete="email"
              required
              className={field}
            />
            <button className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-white/85">
              Send reset link
            </button>
          </form>

          <p
            role="status"
            className="min-h-5 text-center text-sm text-[#ffb454]"
          >
            {note}
          </p>
          <div className="space-y-1 text-center text-sm">
            <Link href="/login" className={link}>
              Back to sign in
            </Link>
          </div>
        </div>

        <nav className="flex justify-center gap-5 text-xs text-[#8b8b93]">
          <Link href="/">Home</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </section>
    </main>
  );
}
