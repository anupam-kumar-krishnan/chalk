"use client";
import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Icon, icons, type FileItem } from "@/components/FileRow";

// the modal has its own toaster: page toasts sit behind an open dialog
const TOASTER = "share";

const toastStyle = {
  background: "var(--color-ink)",
  color: "var(--color-paper)",
  border: "1px solid var(--color-line)",
};

const spinner = (
  <span
    aria-hidden
    className="mr-1.5 inline-block size-3 animate-spin rounded-full border-2 border-current border-t-transparent align-[-2px]"
  />
);

const emailProblem = (value: string) => {
  if (!value) return "Please enter an email address.";
  if (!value.includes("@")) return `“${value}” is missing an “@”.`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return "Please enter a full email address, like ravi@team.dev.";
  return "";
};

export default function ShareModal({
  file,
  onChange,
  onClose,
}: {
  file: FileItem;
  onChange: () => Promise<void>;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [role, setRole] = useState("editor");
  const [busy, setBusy] = useState("");
  // only for text the user may need to copy, so it must not disappear
  const [message, setMessage] = useState("");

  // loading toast -> success or error, in the same toast
  const run = async (
    key: string,
    loading: string,
    action: (done: (text: string) => void) => Promise<void>,
  ) => {
    setBusy(key);
    setMessage("");
    const id = toast.loading(loading, { toasterId: TOASTER });
    try {
      await action((text) => toast.success(text, { id, toasterId: TOASTER }));
    } catch (error) {
      const text =
        error instanceof TypeError
          ? "Couldn't reach the server. Try again."
          : (error as Error).message;
      toast.error(text, { id, toasterId: TOASTER, duration: 5000 });
    } finally {
      setBusy("");
    }
  };

  const request = async (path: string, init: RequestInit) => {
    const res = await fetch(`/api/files/${file.id}/${path}`, init);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data.error ?? `Something went wrong (error ${res.status}).`,
      );
    }
    return data;
  };

  // the change already succeeded, so a failed refresh gets its own message
  const refresh = async () => {
    try {
      await onChange();
    } catch {
      toast.error("Saved, but the list didn't refresh. Reload the page.", {
        toasterId: TOASTER,
      });
    }
  };

  const copyLink = () =>
    run("copy", "Creating link…", async (done) => {
      const { token } = await request("share", { method: "POST" });
      if (!token) throw new Error("Couldn't create the link.");
      const link = `${location.origin}/view/${token}`;
      try {
        await navigator.clipboard.writeText(link);
      } catch {
        setMessage(`Copy this link: ${link}`);
        throw new Error("Couldn't copy automatically.");
      }
      done("Link copied");
    });

  const disableLink = () =>
    run("disable", "Turning off link…", async (done) => {
      await request("share", { method: "DELETE" });
      done("Public link disabled");
    });

  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = emailProblem(email.trim());
    setEmailError(problem);
    if (problem) return;
    run("invite", "Sending invite…", async (done) => {
      const result = await request("invite", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), role }),
      });
      setEmail("");
      if (result.sent) {
        done("Invite sent");
      } else {
        setMessage(`The email didn't send. Share this link: ${result.link}`);
        done("Access added");
      }
      await refresh();
    });
  };

  const revoke = (target: string) =>
    run(`revoke:${target}`, "Revoking access…", async (done) => {
      await request("invite", {
        method: "DELETE",
        body: JSON.stringify({ email: target }),
      });
      done("Access revoked");
      await refresh();
    });

  const changeRole = (target: string, next: string) =>
    run(`role:${target}`, "Updating permission…", async (done) => {
      await request("invite", {
        method: "PATCH",
        body: JSON.stringify({ email: target, role: next }),
      });
      done("Permission updated");
      await refresh();
    });

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={onClose}
      aria-label={`Share ${file.title}`}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-line bg-panel p-5 text-paper shadow-2xl backdrop:bg-black/60"
    >
      <Toaster
        toasterId={TOASTER}
        position="top-center"
        toastOptions={{ style: toastStyle }}
      />

      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 truncate text-lg font-bold">
          Share “{file.title}”
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          {file.isPrivate && (
            <span className="flex items-center gap-1 rounded-full bg-line px-2.5 py-1 text-xs">
              <Icon d={icons.lock} />
              Private
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2 text-2xl text-mute hover:text-paper"
          >
            ×
          </button>
        </div>
      </div>

      {file.isPrivate && (
        <p className="mt-2 text-sm text-mute">
          Invited people can’t open this file while it’s private.
        </p>
      )}

      {/* noValidate turns off the browser's own bubble */}
      <form onSubmit={invite} noValidate className="mt-4 flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1 basis-48">
          <input
            type="email"
            autoFocus
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError("");
            }}
            placeholder="ravi@team.dev"
            aria-label="Email"
            aria-invalid={!!emailError}
            aria-describedby={emailError ? "email-error" : undefined}
            className={`w-full rounded-lg border bg-transparent px-3 py-2 text-sm outline-none focus:border-pop ${emailError ? "border-pop" : "border-line"}`}
          />
          {emailError && (
            <div
              id="email-error"
              role="alert"
              className="absolute top-full left-0 z-10 mt-2 flex w-max max-w-72 items-start gap-2 rounded-lg border border-line bg-ink px-3 py-2 text-xs shadow-xl"
            >
              {/* little arrow pointing at the input */}
              <span
                aria-hidden
                className="absolute -top-[5px] left-4 size-2 rotate-45 border-t border-l border-line bg-ink"
              />
              <span
                aria-hidden
                className="grid size-4 shrink-0 place-items-center rounded-full bg-pop font-bold text-ink"
              >
                !
              </span>
              <span className="break-all">{emailError}</span>
            </div>
          )}
        </div>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label="Permission"
          className="rounded-lg border border-line bg-panel px-3 py-2 text-sm"
        >
          <option value="editor">Can edit</option>
          <option value="viewer">Can view</option>
        </select>

        <button
          disabled={!!busy}
          className="rounded-lg bg-pop px-4 py-2 text-sm font-bold text-ink hover:opacity-90 disabled:opacity-50"
        >
          {busy === "invite" && spinner}
          {busy === "invite" ? "Sending…" : "Send invite"}
        </button>
      </form>

      {/* stays mounted for screen readers, takes no space while empty */}
      <p
        role="status"
        className={message ? "mt-2 text-sm break-all text-mute" : ""}
      >
        {message}
      </p>

      <p className="mt-3 text-xs text-mute">
        Anyone with the public link can view this file without signing in.
      </p>

      <div className="my-3 flex gap-4 text-sm">
        <button
          type="button"
          disabled={!!busy}
          onClick={copyLink}
          className="min-w-32 text-left text-pop hover:underline disabled:opacity-50"
        >
          {busy === "copy" && spinner}
          Copy public link
        </button>
        <button
          type="button"
          disabled={!!busy}
          onClick={disableLink}
          className="min-w-32 text-left text-mute hover:underline disabled:opacity-50"
        >
          {busy === "disable" && spinner}
          Disable public link
        </button>
      </div>

      <ul className="mt-2 max-h-64 overflow-y-auto border-t border-line">
        {!file.invitees?.length && (
          <li className="py-3 text-sm text-mute">
            No one else has access yet.
          </li>
        )}
        {file.invitees?.map((person) => (
          <li key={person.email} className="flex items-center gap-3 py-3">
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-sm font-bold text-ink"
            >
              {(person.name || person.email).charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {person.name || person.email}
              </span>
              <span className="block truncate text-xs text-mute">
                {person.email}
              </span>
            </span>
            {busy === `role:${person.email}` && spinner}
            <select
              value={person.role ?? "editor"}
              disabled={!!busy}
              onChange={(e) => changeRole(person.email, e.target.value)}
              aria-label={`Permission for ${person.email}`}
              className="rounded-lg border border-line bg-panel px-2 py-1 text-xs disabled:opacity-50"
            >
              <option value="editor">Can edit</option>
              <option value="viewer">Can view</option>
            </select>
            <button
              type="button"
              disabled={!!busy}
              onClick={() => revoke(person.email)}
              className="rounded-lg border border-pop/50 px-3 py-1 text-xs text-pop hover:bg-pop hover:text-ink disabled:opacity-50"
            >
              {busy === `revoke:${person.email}` && spinner}
              {busy === `revoke:${person.email}` ? "Revoking…" : "Revoke"}
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
