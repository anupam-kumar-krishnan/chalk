"use client";
import { useEffect, useState } from "react";
import { createAuthClient } from "better-auth/react";
import hotToast from "react-hot-toast";
import { Icon, icons } from "@/components/FileRow";

const authClient = createAuthClient();
const inputClass =
  "w-40 rounded-lg border border-line bg-transparent px-3 py-2 text-center text-lg tracking-[0.5em] outline-none focus:border-pop";
const linkClass = "text-sm text-mute underline hover:text-paper";

const reload = (message?: string) => {
  if (message) sessionStorage.setItem("pin-toast", message);
  window.location.hash = "private";
  window.location.reload();
};

export default function PinGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<{
    hasPin: boolean;
    unlocked: boolean;
  } | null>(null);
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [errorAt, setErrorAt] = useState("PIN");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [signIn, setSignIn] = useState(false);

  useEffect(() => {
    fetch("/api/pin", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setStatus)
      .catch(() => setError("Couldn't check your PIN. Refresh to try again."));
  }, []);

  useEffect(() => {
    const message = sessionStorage.getItem("pin-toast");
    if (!message) return;
    sessionStorage.removeItem("pin-toast");
    hotToast.success(message, {
      id: "pin",
      position: "bottom-right",
      style: {
        background: "var(--color-ink)",
        color: "var(--color-paper)",
        border: "1px solid var(--color-line)",
      },
    });
  }, []);

  if (!status)
    return <p className="py-3 text-mute">{error || "Checking lock…"}</p>;

  if (status.unlocked)
    return (
      <>
        <button
          type="button"
          onClick={async () => {
            const res = await fetch("/api/pin", { method: "DELETE" });
            if (res.ok) reload();
          }}
          className="my-2 flex items-center gap-2 rounded-lg border border-pop bg-pop/10 px-4 py-2 text-sm font-medium text-pop hover:bg-pop hover:text-ink"
        >
          <Icon d={icons.lock} />
          Lock now
        </button>
        {children}
      </>
    );

  const creating = !status.hasPin || forgot;

  const showError = (at: string, message: string) => {
    setErrorAt(at);
    setError(message);
  };

  const toggleForgot = () => {
    setForgot(!forgot);
    setPin("");
    setConfirm("");
    setError("");
    setSignIn(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return showError("PIN", "Enter all 4 digits.");
    if (creating && pin !== confirm)
      return showError("Confirm PIN", "PINs don't match.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/pin", {
        method: forgot ? "PUT" : "POST",
        body: JSON.stringify({ pin }),
      });
      if (res.ok)
        reload(forgot ? "PIN Reset Successfull!" : "Private Notes Unlocked!");
      else {
        if (res.status === 403) setSignIn(true);
        showError("PIN", (await res.json()).error);
      }
    } catch {
      showError("PIN", "Something went wrong. Try again.");
    }
    setPin("");
    setConfirm("");
    setBusy(false);
  };

  const field = (value: string, set: (v: string) => void, label: string) => {
    const invalid = !!error && errorAt === label;
    return (
      <div className="relative">
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={value}
          onChange={(e) => {
            set(e.target.value.replace(/\D/g, ""));
            setError("");
          }}
          aria-label={label}
          aria-invalid={invalid}
          className={`${inputClass} ${invalid ? "border-pop" : ""}`}
        />
        {invalid && (
          <p
            role="alert"
            className="absolute top-full left-1/2 z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-pop bg-panel px-3 py-2 text-sm text-paper shadow-lg"
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-t border-l border-pop bg-panel" />
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex min-h-[70dvh] flex-col items-center justify-center gap-3"
    >
      <h2 className="font-bold">
        {forgot
          ? "Reset Your PIN"
          : creating
            ? "Create a 4-digit PIN"
            : "Enter Your PIN"}
      </h2>
      {field(pin, setPin, "PIN")}
      {creating && (
        <>
          <p className="text-sm text-mute">Enter it again to confirm</p>
          {field(confirm, setConfirm, "Confirm PIN")}
        </>
      )}
      <button
        disabled={busy}
        className="rounded-lg bg-pop px-6 py-2 text-sm font-medium text-ink disabled:opacity-50"
      >
        {forgot ? "Reset PIN" : creating ? "Set PIN" : "Unlock"}
      </button>
      {signIn && (
        <button
          type="button"
          onClick={async () => {
            await authClient.signOut();
            window.location.href = "/login";
          }}
          className={linkClass}
        >
          Sign in again
        </button>
      )}
      {status.hasPin && (
        <button type="button" onClick={toggleForgot} className={linkClass}>
          {forgot ? "Back" : "Forgot PIN?"}
        </button>
      )}
    </form>
  );
}
