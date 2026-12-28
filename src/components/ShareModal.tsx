"use client";
import { useState } from "react";
import { Icon, icons, type FileItem } from "@/components/FileRow";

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
  const [role, setRole] = useState("editor");
  const [busy, setBusy] = useState("");
  // messages show inside the modal: page toasts sit behind an open dialog
  const [message, setMessage] = useState("");

  const send = async (method: "POST" | "DELETE" | "PATCH", body: object) => {
    try {
      const res = await fetch(`/api/files/${file.id}/invite`, {
        method,
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return data;
      setMessage(data.error ?? `Something went wrong (error ${res.status}).`);
    } catch {
      setMessage("Couldn't reach the server. Try again.");
    }
    return null;
  };

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = email.trim();
    setBusy("invite");
    setMessage("");
    const result = await send("POST", { email: input, role });
    if (result) {
      setEmail("");
      setMessage(
        result.sent
          ? "✓ Invite sent"
          : `Added, but the email didn't send. Share this link: ${result.link}`,
      );
      await onChange();
    }
    setBusy("");
  };

  const revoke = async (target: string) => {
    setBusy(target);
    setMessage("");
    if (await send("DELETE", { email: target })) {
      setMessage("✓ Access revoked");
      await onChange();
    }
    setBusy("");
  };

  const changeRole = async (target: string, next: string) => {
    setBusy(target);
    setMessage("");
    if (await send("PATCH", { email: target, role: next })) {
      setMessage("✓ Permission updated");
      await onChange();
    }
    setBusy("");
  };

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={onClose}
      aria-label={`Share ${file.title}`}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-line bg-panel p-5 text-paper shadow-2xl backdrop:bg-black/60"
    >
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

      <form onSubmit={invite} className="mt-4 flex flex-wrap gap-2">
        <input
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ravi@team.dev"
          aria-label="Email"
          className="min-w-0 flex-1 basis-48 rounded-lg border border-line bg-transparent px-3 py-2 text-sm outline-none focus:border-pop"
        />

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
          {busy === "invite" ? "Sending…" : "Send invite"}
        </button>
      </form>

      <p role="status" className="mt-2 text-sm break-all text-mute">
        {message}
      </p>

      <p className="mt-3 text-xs text-mute">
        Anyone with the public link can view this file without signing in.
      </p>

      <div className="my-3 flex gap-4 text-sm">
        <button
          type="button"
          onClick={async () => {
            const res = await fetch(`/api/files/${file.id}/share`, {
              method: "POST",
            });
            if (!res.ok) return setMessage("Couldn't create the link.");
            const { token } = await res.json();
            const link = `${location.origin}/view/${token}`;
            await navigator.clipboard.writeText(link).catch(() => {});
            setMessage(`Public link copied: ${link}`);
          }}
          className="text-pop hover:underline"
        >
          Copy public link
        </button>
        <button
          type="button"
          onClick={async () => {
            const res = await fetch(`/api/files/${file.id}/share`, {
              method: "DELETE",
            });
            setMessage(
              res.ok ? "Public link disabled" : "Couldn't turn off the link.",
            );
          }}
          className="text-mute hover:underline"
        >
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
            <select
              value={person.role ?? "editor"}
              disabled={!!busy}
              onChange={(e) => changeRole(person.email, e.target.value)}
              aria-label={`Permission for ${person.email}`}
              className="rounded-lg border border-line bg-panel px-2 py-1 text-xs"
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
              {busy === person.email ? "Revoking…" : "Revoke"}
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
