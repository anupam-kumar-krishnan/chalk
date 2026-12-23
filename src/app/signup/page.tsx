"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { FcGoogle } from "react-icons/fc";
import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();

const css = `
.glow{background:
radial-gradient(closest-side at 45% 48%,#ff4d6d,#ff4d6dcc 30%,transparent),
radial-gradient(closest-side at 72% 30%,#ffa45cb3,transparent),
radial-gradient(closest-side at 68% 72%,#b36bffb3,transparent);
filter:blur(30px);animation:drift 12s ease-in-out infinite alternate}
@keyframes drift{to{transform:translate(4%,-3%) scale(1.08)}}
@media(prefers-reduced-motion:reduce){.glow{animation:none}}
`;

export default function SignUp() {
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const notReady = () => setNote("Sign-up isn’t connected yet.");
  function submit(e: FormEvent) {
    e.preventDefault();
    // Connect your auth provider here.
    notReady();
  }

  async function googleSignIn() {
    setNote("");
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
    if (error) setNote(error.message ?? "Google sign-up failed.");
  }

  const field =
    "w-full rounded-xl bg-[#18181b] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#ff4d6d]";
  const social =
    "w-full rounded-xl border border-white/20 py-3 text-sm font-medium hover:bg-white/10";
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
          <h1 className="pb-4 text-2xl font-bold">Create your account</h1>
          <button type="button" onClick={googleSignIn} className={social}>
            <span className="flex items-center justify-center gap-2">
              <FcGoogle aria-hidden="true" size={18} />
              Sign up with Google
            </span>
          </button>
          <p className="text-center text-sm text-[#a1a1aa]">or</p>

          <form
            onSubmit={submit}
            onChange={() => setNote("")}
            className="space-y-2"
          >
            <input
              type="text"
              name="name"
              aria-label="Name"
              placeholder="Name"
              autoComplete="name"
              required
              className={field}
            />
            <input
              type="email"
              name="email"
              aria-label="Email"
              placeholder="Email"
              autoComplete="email"
              required
              className={field}
            />
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                name="password"
                aria-label="Password"
                placeholder="Password (8+ characters)"
                autoComplete="new-password"
                required
                minLength={8}
                className={`${field} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute inset-y-0 right-3 text-xs font-medium text-[#d4d4d8]"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
            <button className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-white/85">
              Sign up
            </button>
          </form>

          <p
            role="status"
            className="min-h-5 text-center text-sm text-[#ffb454]"
          >
            {note}
          </p>
          <div className="space-y-1 text-center text-sm">
            <p className="text-[#a1a1aa]">
              Already have an account?{" "}
              <Link href="/login" className={link}>
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* <nav className="flex justify-center gap-5 text-xs text-[#8b8b93]">
          <Link href="/">Home</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav> */}
      </section>
    </main>
  );
}
