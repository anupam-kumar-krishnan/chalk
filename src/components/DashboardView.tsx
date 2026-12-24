"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ChalkMark from "@/components/ChalkMark";
import FileRow, { type FileItem } from "@/components/FileRow";
import { createAuthClient } from "better-auth/react";
import Templates from "@/components/Templates";
import UpgradeModal from "@/components/UpgradeModal";

const authClient = createAuthClient();
const FILE_LIMIT = 3;

export default function Dashboard() {
  const [files, setFiles] = useState<FileItem[] | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [upgrade, setUpgrade] = useState(false);
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const name = user?.name || user?.email || "";

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/files", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setFiles(await res.json());
      setError("");
    } catch {
      setError("Couldn't load your files. Refresh to try again.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async () => {
    const res = await fetch("/api/files", { method: "POST" });
    if (!res.ok) return setError((await res.json()).error);
    window.location.href = `/workspace?id=${(await res.json()).id}`;
  };

  // the limit counts files you own, not ones shared with you
  const used = files?.filter((f) => f.isOwner).length ?? 0;
  const full = used >= FILE_LIMIT;

  return (
    <div className="flex h-dvh">
      <aside
        aria-label="Sidebar"
        className="flex w-64 shrink-0 flex-col border-r border-line bg-panel/40 p-4"
      >
        <Link
          href="/"
          className="flex items-center gap-2 px-2 py-1 text-lg font-bold"
        >
          <ChalkMark />
          Chalk
        </Link>
        <nav aria-label="Files" className="mt-8">
          <Link
            href="/dashboard"
            aria-current="page"
            className="block rounded-lg bg-line px-3 py-2 text-sm font-medium text-paper"
          >
            All files
          </Link>
        </nav>

        <div className="mt-auto space-y-2">
          <div className="px-1 pb-2">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-paper">Files used</span>
              <span className="text-mute">
                {used} of {FILE_LIMIT}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-[#FF4D6D]"
                style={{ width: `${(used / FILE_LIMIT) * 100}%` }}
              />
            </div>
            {full && (
              <>
                <p className="mt-2 text-xs text-mute">
                  You’ve reached your {FILE_LIMIT}-file free limit. Upgrade to
                  Pro to create more.
                </p>
                <button
                  onClick={() => setUpgrade(true)}
                  className="mt-3 w-full rounded-lg border border-pop bg-pop/10 py-2 text-sm font-medium text-pop hover:bg-pop hover:text-ink"
                >
                  Upgrade to Pro
                </button>
              </>
            )}
          </div>
          <button
            onClick={create}
            disabled={!files || full}
            className="w-full rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
          >
            + New file
          </button>

          {/* profile */}
          <div className="flex items-center gap-3 border-t border-line pt-3">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt=""
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pop text-sm font-bold text-ink"
              >
                {name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-paper">{name}</p>
              <p className="truncate text-xs text-mute">{user?.email}</p>
            </div>
            <button
              type="button"
              aria-label="Sign out"
              title="Sign out"
              onClick={async () => {
                await authClient.signOut();
                window.location.href = "/login";
              }}
              className="rounded-lg p-2 text-mute hover:bg-line hover:text-paper"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <Templates disabled={!files || full} onChange={load} toast={setToast} />
        <header className="border-b border-line px-8 py-4">
          <h1 className="text-lg font-bold">All files</h1>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-8 py-6">
          {error && (
            <p role="alert" className="mb-3 text-sm text-pop">
              {error}
            </p>
          )}
          {!files && !error && <p className="text-mute">Loading files…</p>}
          {files?.length === 0 && (
            <p className="text-mute">
              No files yet. Select “New file” to start one.
            </p>
          )}
          <ul>
            {files?.map((f) => (
              <FileRow key={f.id} file={f} onChange={load} toast={setToast} />
            ))}
          </ul>
        </div>
        <div role="status" className="fixed right-6 bottom-6 z-50">
          {toast && (
            <p className="rounded-lg border border-line bg-panel px-4 py-3 text-sm text-paper shadow-lg">
              {toast}
            </p>
          )}
        </div>
        {upgrade && <UpgradeModal onClose={() => setUpgrade(false)} />}
      </main>
    </div>
  );
}
