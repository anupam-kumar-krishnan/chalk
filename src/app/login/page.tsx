"use client";
import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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

const OAUTH_ERRORS: Record<string, string> = {
  account_not_linked:
    "An account with this email already exists. Sign in with your email and password.",
  access_denied: "Google sign-in was cancelled. Please try again.",
  TOKEN_EXPIRED: "Your verification link expired. Sign in to get a new one.",
  INVALID_TOKEN: "Invalid verification link. Sign in to get a new one.",
};

function UrlErrorSync({ onError }: { onError: (msg: string) => void }) {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error");

  useEffect(() => {
    if (!errorCode) return;
    onError(
      OAUTH_ERRORS[errorCode] ?? "Authentication failed. Please try again.",
    );
    window.history.replaceState({}, "", "/login");
  }, [errorCode, onError]);

  return null;
}

export default function Login() {
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState<"email" | "google" | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setNote("");
    setLoading("email");

    const data = new FormData(e.currentTarget);
    const { error } = await authClient.signIn.email({
      email: String(data.get("email")),
      password: String(data.get("password")),
      callbackURL: "/dashboard?verified=1",
    });

    if (error) {
      setLoading(null);
      if (error.code === "EMAIL_NOT_VERIFIED") {
        return setNote("Please verify your email. We've sent you a new link.");
      }
      return setNote(error.message ?? "Sign-in failed.");
    }
    window.location.href = "/dashboard";
  }

  async function googleSignIn() {
    if (loading) return;
    setNote("");
    setLoading("google");

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
      errorCallbackURL: "/login",
    });

    if (error) {
      setLoading(null);
      setNote(error.message ?? "Google sign-in failed.");
    }
  }

  const field =
    "w-full rounded-xl bg-[#18181b] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#ff4d6d] disabled:opacity-50";
  const social =
    "w-full rounded-xl border border-white/20 py-3 text-sm font-medium hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50";
  const link = "text-[#FF4D6D] hover:underline";

  return (
    <main className="grid min-h-dvh bg-black text-[#f4f4f5] lg:h-dvh lg:grid-cols-2 lg:grid-rows-1">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Suspense fallback={null}>
        <UrlErrorSync onError={setNote} />
      </Suspense>

      <aside className="relative m-2 hidden min-h-0 overflow-hidden rounded-2xl bg-[#12080b] lg:block">
        <div aria-hidden="true" className="glow absolute inset-0" />
        <Link
          href="/"
          className="absolute left-6 top-6 flex items-center gap-2 text-3xl font-bold tracking-tight"
        >
          <svg
            xmlns="http://w3.org"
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
        <p className="absolute bottom-6 left-6 flex max-w-xs text-2xl font-bold leading-snug">
          Your notes and diagrams in one workspace
        </p>
      </aside>

      <section className="flex min-h-0 flex-col overflow-y-auto px-6 py-4">
        <div className="m-auto w-full max-w-[17rem] space-y-3">
          <Link href="/" className="block text-2xl font-bold lg:hidden">
            Chalk
          </Link>
          <h1 className="pb-4 text-2xl font-bold">Sign in to Chalk</h1>

          <button
            type="button"
            onClick={googleSignIn}
            disabled={loading !== null}
            className={social}
          >
            <span className="flex items-center justify-center gap-2">
              <FcGoogle aria-hidden="true" size={18} />
              {loading === "google" ? "Redirecting..." : "Sign in with Google"}
            </span>
          </button>
          <p className="text-center text-sm text-[#a1a1aa]">or</p>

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
              disabled={loading !== null}
              required
              className={field}
            />
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                name="password"
                aria-label="Password"
                placeholder="Password"
                autoComplete="current-password"
                disabled={loading !== null}
                required
                className={`${field} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                disabled={loading !== null}
                className="absolute inset-y-0 right-3 text-xs font-medium text-[#d4d4d8] disabled:opacity-50"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading !== null}
              className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading === "email" ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p
            role="status"
            className="min-h-5 text-center text-sm text-[#ffb454]"
          >
            {note}
          </p>
          <div className="space-y-1 text-center text-sm">
            <Link href="/forgot-password" className={link}>
              Forgot password?
            </Link>
            <p className="text-[#a1a1aa]">
              No account?{" "}
              <Link href="/signup" className={link}>
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
