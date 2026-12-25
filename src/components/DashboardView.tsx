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

// pass children to show another page beside the sidebar
export default function Dashboard({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [files, setFiles] = useState<FileItem[] | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [upgrade, setUpgrade] = useState(false);
  const [sidebar, setSidebar] = useState(false); // phones only
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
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

  const visible = (files ?? [])
    .filter((f) => f.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => {
      if (sort === "name") return a.title.localeCompare(b.title);
      const diff = Date.parse(b.updated_at) - Date.parse(a.updated_at);
      return sort === "oldest" ? -diff : diff;
    });

  return (
    <div
      className="flex h-dvh flex-col md:flex-row"
      onKeyDown={(e) => e.key === "Escape" && setSidebar(false)}
    >
      {/* top bar, phones only */}
      <div className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2 md:hidden">
        <button
          type="button"
          onClick={() => setSidebar(true)}
          aria-label="Open menu"
          aria-expanded={sidebar}
          aria-controls="sidebar"
          className="rounded-lg p-2 text-mute hover:bg-line hover:text-paper"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <span className="flex items-center gap-2 text-lg font-bold">
          <ChalkMark />
          Chalk
        </span>
      </div>
      {/* dimmed page behind the open drawer; tap to close */}
      <div
        aria-hidden
        onClick={() => setSidebar(false)}
        className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-300 md:hidden ${sidebar ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id="sidebar"
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-panel p-4 transition-all duration-300 md:visible md:static md:translate-x-0 md:bg-panel/40 ${sidebar ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 px-2 py-1 text-lg font-bold"
          >
            <ChalkMark />
            Chalk
          </Link>
          <button
            type="button"
            onClick={() => setSidebar(false)}
            aria-label="Close menu"
            className="rounded-lg px-2 text-2xl text-mute hover:bg-line hover:text-paper md:hidden"
          >
            ×
          </button>
        </div>
        <div className="flex flex-1 flex-col">
          <nav aria-label="Files" className="mt-8">
            <Link
              href="/dashboard"
              aria-current={children ? undefined : "page"}
              onClick={() => setSidebar(false)}
              className={`block rounded-lg px-3 py-2 text-sm font-medium ${children ? "text-mute hover:bg-line hover:text-paper" : "bg-line text-paper"}`}
            >
              All files
            </Link>
          </nav>

          <div className="mt-auto space-y-2 pt-4">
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
              className="w-full rounded-lg bg-pop px-4 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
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
              <Link href="/profile" className="min-w-0 flex-1 hover:underline">
                <p className="truncate text-sm font-medium text-paper">
                  {name}
                </p>
                <p className="truncate text-xs text-mute">{user?.email}</p>
              </Link>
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
        </div>
      </aside>

      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {children ?? (
          <>
            <Templates
              disabled={!files || full}
              onChange={load}
              toast={setToast}
            />
            <header className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 md:px-8">
              <h1 className="text-lg font-bold">All files</h1>
              <div className="flex w-full gap-2 sm:w-auto">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search files"
                  aria-label="Search files"
                  className="min-w-0 flex-1 rounded-md border border-line bg-panel px-3 py-1.5 text-sm sm:w-64"
                />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort files"
                  className="rounded-md border border-line bg-panel px-2 py-1.5 text-sm text-paper"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </div>
            </header>
            <div className="px-4 pt-2 pb-6 md:px-8">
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
              {!!files?.length && !visible.length && (
                <p className="py-3 text-mute">No files match your search.</p>
              )}
              <ul>
                {visible.map((f) => (
                  <FileRow
                    key={f.id}
                    file={f}
                    onChange={load}
                    toast={setToast}
                  />
                ))}
              </ul>
            </div>
          </>
        )}
        <div
          role="status"
          className="fixed right-4 bottom-4 left-4 z-50 sm:left-auto md:right-6 md:bottom-6"
        >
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
