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
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNote("");
    const data = new FormData(e.currentTarget);
    const { error } = await authClient.signUp.email({
      name: String(data.get("name")),
      email: String(data.get("email")),
      password: String(data.get("password")),
      callbackURL: "/dashboard?verified=1",
    });
    if (error) return setNote(error.message ?? "Sign-up failed.");
    setNote("Check your email for a verification link to continue.");
    // window.location.href = "/dashboard";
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
  const link = "text-[#FF4D6D] hover:underline";

  return (
    <main className="grid min-h-dvh bg-black text-[#f4f4f5] lg:h-dvh lg:grid-cols-2 lg:grid-rows-1">
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <aside className="relative m-2 hidden min-h-0 overflow-hidden rounded-2xl bg-[#12080b] lg:block">
        <div aria-hidden="true" className="glow absolute inset-0" />
        <Link
          href="/"
          className="absolute left-6 top-6 flex items-center gap-2 text-3xl font-bold tracking-tight"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            fill="#FFFFFF"
            className="size-5 shrink-0"
            aria-hidden="true"
          >
            <path d="M358.315,177.296L144.327,391.284c-11.609,11.609-11.609,30.497,0,42.106c10.407,10.407,26.662,11.477,38.281,3.224 l217.513-217.513L358.315,177.296z" />
            <path d="M120.715,457.001c-12.985-12.985-19.115-30.264-18.408-47.309c-17.045,0.708-34.324-5.423-47.31-18.409 c-7.435-7.435-12.61-16.283-15.556-25.685l-12.837,47.647l72.147,72.147l47.647-12.837 C136.999,469.611,128.151,464.437,120.715,457.001z" />
            <polygon points="16.583,450.447 0,512 61.552,495.417" />
            <rect
              x="361.415"
              y="30.605"
              transform="matrix(0.7071 -0.7071 0.7071 0.7071 29.1061 311.9788)"
              width="59.458"
              height="180.5"
            />
            <path d="M292.898,111.879L75.385,329.392c-8.253,11.619-7.184,27.873,3.224,38.281c11.609,11.609,30.497,11.609,42.106,0 l213.988-213.988L292.898,111.879z" />
            <path d="M500.698,63.952l-52.65-52.65c-15.07-15.07-39.502-15.07-54.573,0l-11.313,11.313l107.223,107.223l11.313-11.313 C515.768,103.455,515.768,79.023,500.698,63.952z" />
          </svg>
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

          <p role="status" className="min-h-5 text-center text-sm text-pop">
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
