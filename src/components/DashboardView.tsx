"use client";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useState, useRef } from "react";
import ChalkMark from "@/components/ChalkMark";
import FileRow, {
  Icon,
  icons,
  type FileItem,
  type Folder,
} from "@/components/FileRow";
import Spaces from "@/components/Spaces";
import { createAuthClient } from "better-auth/react";
import Templates from "@/components/Templates";
import UpgradeModal from "@/components/UpgradeModal";
import hotToast from "react-hot-toast";
import NotificationBell from "@/components/NotificationBell";
import FileListSkeleton from "@/components/FileListSkeleton";
import PinGate from "@/components/PinGate";

const authClient = createAuthClient();
const FILE_LIMIT = 3;
const PANEL_ICON = "M4 5h16v14H4zM9 5v14";

const VIEWS = [
  { id: "all", label: "All files", icon: icons.file },
  { id: "private", label: "Private", icon: icons.lock },
  { id: "archive", label: "Archive", icon: icons.archive },
];

type DialogProps = {
  title: string;
  action: string;
  value?: string; // leave out for a confirm dialog with no input
  message?: string;
  onSubmit: (value: string) => void;
  label?: string;
  maxLength?: number;
};

function FolderDialog({
  title,
  action,
  value,
  message,
  onSubmit,
  onClose,
  label = "Folder name",
  maxLength = 60,
}: DialogProps & { onClose: () => void }) {
  const [text, setText] = useState(value ?? "");

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-panel p-5 text-paper shadow-2xl backdrop:bg-black/60"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value !== undefined && !text.trim()) return;
          onSubmit(text.trim());
          onClose();
        }}
      >
        <h2 className="text-lg font-bold">{title}</h2>
        {message && <p className="mt-2 text-sm text-mute">{message}</p>}
        {value !== undefined && (
          <input
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={(e) => e.target.select()}
            maxLength={maxLength}
            placeholder={label}
            aria-label={label}
            className="mt-4 w-full rounded-lg border border-line bg-transparent px-3 py-2 text-sm outline-none focus:border-pop"
          />
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-mute hover:bg-line hover:text-paper"
          >
            Cancel
          </button>
          <button className="rounded-lg bg-pop px-4 py-2 text-sm font-medium text-ink hover:opacity-90">
            {action}
          </button>
        </div>
      </form>
    </dialog>
  );
}

// pass children to show another page beside the sidebar
export default function Dashboard({
  children,
  defaultCollapsed = false,
}: {
  children?: React.ReactNode;
  defaultCollapsed?: boolean;
}) {
  const [files, setFiles] = useState<FileItem[] | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [dialog, setDialog] = useState<DialogProps | null>(null);
  const [view, setView] = useState("all"); // all, private, archive or a folder id
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [upgrade, setUpgrade] = useState(false);
  const [sidebar, setSidebar] = useState(false); // phones only
  const [collapsed, setCollapsed] = useState(defaultCollapsed); // desktop only, open on every load
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const name = user?.name || user?.email || "";

  const collapseSidebar = (value: boolean) => {
    setCollapsed(value);
    document.cookie = `sidebar-collapsed=${value}; path=/; max-age=31536000; samesite=lax`;
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // a view picked from another page arrives in the URL hash
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    setView(hash);
    window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const load = useCallback(async () => {
    try {
      const [fileRes, folderRes] = await Promise.all([
        fetch("/api/files", { cache: "no-store" }),
        fetch("/api/folders", { cache: "no-store" }),
      ]);
      if (!fileRes.ok || !folderRes.ok) throw new Error();
      setFiles(await fileRes.json());
      setFolders(await folderRes.json());
      setError("");
    } catch {
      setError("Couldn't load your files. Refresh to try again.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const creating = useRef(false); // stops a double click making two files

  const create = async (folderId: string | null = null) => {
    if (creating.current) return;
    creating.current = true;
    const res = await fetch("/api/files", {
      method: "POST",
      body: JSON.stringify({ folderId }),
    });
    const data = await res.json();
    if (!res.ok) {
      creating.current = false;
      return setToast(data.error);
    }
    hotToast.success("File created!", { id: "doc", position: "bottom-right" });
    setTimeout(() => {
      window.location.href = `/workspace?id=${data.id}`;
    }, 1000);
  };

  const select = (next: string) => {
    if (children) {
      window.location.href = `/dashboard#${next}`;
      return;
    }
    setView(next);
    setSidebar(false);
  };

  const saveFolder = async (path: string, method: string, body?: object) => {
    const res = await fetch(path, {
      method,
      body: body && JSON.stringify(body),
    });
    if (!res.ok) setToast("Something went wrong. Try again.");
    else await load();
    return res.ok;
  };

  const createFolder = (parentId: string | null) =>
    setDialog({
      title: "New folder",
      action: "Create",
      value: "",
      onSubmit: (name) =>
        saveFolder("/api/folders", "POST", { name, parentId }),
    });

  const renameFolder = (folder: Folder) =>
    setDialog({
      title: "Rename folder",
      action: "Save",
      value: folder.name,
      onSubmit: (name) =>
        saveFolder(`/api/folders/${folder.id}`, "PATCH", { name }),
    });

  const deleteFolder = (folder: Folder) =>
    setDialog({
      title: `Delete "${folder.name}"?`,
      action: "Delete",
      message: "Its subfolders are deleted too. Your files are kept.",
      onSubmit: async () => {
        const id = "folder";
        hotToast.success("Folder deleted", {
          id,
          position: "bottom-right",
          style: {
            background: "var(--color-ink)",
            color: "var(--color-paper)",
            border: "1px solid var(--color-line)",
          },
        });
        if (await saveFolder(`/api/folders/${folder.id}`, "DELETE"))
          setView("all");
        else hotToast.dismiss(id); // failed: only the error message stays
      },
    });

  const renameFile = (file: FileItem) =>
    setDialog({
      title: "Rename doc",
      action: "Save",
      label: "Doc name",
      maxLength: 120,
      value: file.title,
      onSubmit: async (title) => {
        const setTitle = (t: string) =>
          setFiles(
            (list) =>
              list?.map((f) => (f.id === file.id ? { ...f, title: t } : f)) ??
              null,
          );
        setTitle(title); // show it straight away
        hotToast.success("File renamed", {
          id: "doc",
          position: "bottom-right",
        });
        const ok = await saveFolder(`/api/files/${file.id}`, "PATCH", {
          title,
        });
        if (!ok) {
          hotToast.dismiss("doc");
          setTitle(file.title); // undo if the save failed
        }
      },
    });

  const deleteFile = (file: FileItem) =>
    setDialog({
      title: `Delete "${file.title}"?`,
      action: "Delete",
      message: "This permanently deletes the doc and its diagram.",
      onSubmit: async () => {
        // remove it from the screen straight away
        setFiles((list) => list?.filter((f) => f.id !== file.id) ?? null);
        hotToast.success("File deleted", {
          id: "doc",
          position: "bottom-right",
        });
        const ok = await saveFolder(`/api/files/${file.id}`, "DELETE");
        if (!ok) {
          hotToast.dismiss("doc");
          await load(); // bring it back if the delete failed
        }
      },
    });

  // the limit counts files you own, not ones shared with you
  const used = files?.filter((f) => f.isOwner).length ?? 0;
  const full = used >= FILE_LIMIT;

  const title =
    VIEWS.find((v) => v.id === view)?.label ??
    folders.find((f) => f.id === view)?.name ??
    "All files";

  const visible = (files ?? [])
    .filter((f) => {
      if (view === "private") return f.isPrivate;
      if (f.isPrivate) return false; // private notes show nowhere else
      if (view === "archive") return f.archived;
      if (f.archived) return false;
      return view === "all" || f.folderId === view;
    })
    .filter((f) => f.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => {
      if (sort === "name") return a.title.localeCompare(b.title);
      const diff = Date.parse(b.updated_at) - Date.parse(a.updated_at);
      return sort === "oldest" ? -diff : diff;
    });

  const Gate = view === "private" ? PinGate : Fragment;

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
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-panel p-4 transition-all duration-300 md:static md:translate-x-0 md:bg-panel/40 ${sidebar ? "visible translate-x-0" : "invisible -translate-x-full"} ${collapsed ? "md:invisible md:-ml-64" : "md:visible"}`}
      >
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 px-2 py-1 text-lg font-bold"
          >
            <ChalkMark />
            Chalk
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => collapseSidebar(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden rounded-lg p-2 text-mute hover:bg-line hover:text-paper md:block"
            >
              <Icon d={PANEL_ICON} />
            </button>
            <NotificationBell />
          </div>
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
          <nav aria-label="Files" className="mt-8 space-y-1">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => select(v.id)}
                aria-current={!children && view === v.id ? "page" : undefined}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${!children && view === v.id ? "bg-line text-paper" : "text-mute hover:bg-line hover:text-paper"}`}
              >
                <Icon d={v.icon} />
                {v.label}
              </button>
            ))}
            <div className="flex items-center justify-between px-3 pt-4 pb-1 text-xs text-mute">
              <span>SPACES</span>
              <button
                type="button"
                onClick={() => createFolder(null)}
                aria-label="New space"
                title="New space"
                className="rounded p-1 hover:text-paper"
              >
                <Icon d={icons.folderPlus} />
              </button>
            </div>
            <Spaces
              folders={folders}
              files={(files ?? []).filter((f) => !f.isPrivate)}
              view={children ? "" : view}
              onSelect={select}
              onCreate={createFolder}
              onCreateFile={create}
              onRename={renameFolder}
              onDelete={deleteFolder}
              onRenameFile={renameFile}
              onDeleteFile={deleteFile}
            />
          </nav>

          <div className="mt-auto space-y-2 pt-4">
            <div className="px-1 pb-2">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-paper">Files used</span>
                <span className="text-mute">
                  {files ? (
                    `${used} of ${FILE_LIMIT}`
                  ) : (
                    <span className="inline-block h-3 w-10 animate-pulse rounded bg-line" />
                  )}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-pop"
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
              onClick={() => create()}
              disabled={!files || full}
              className="w-full rounded-lg bg-pop px-4 py-2.5 text-sm font-medium text-ink hover:opacity-90 disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
            >
              + New file
            </button>

            {/* profile */}
            <div className="flex items-center gap-3 border-t border-line pt-3">
              {isPending ? (
                <>
                  <span className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-line" />
                  <div className="flex h-9 flex-1 flex-col justify-center gap-2">
                    <span className="h-3 w-24 animate-pulse rounded bg-line" />
                    <span className="h-2.5 w-32 animate-pulse rounded bg-line" />
                  </div>
                </>
              ) : (
                <>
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
                  <Link
                    href="/profile"
                    className="min-w-0 flex-1 hover:underline"
                  >
                    <p className="truncate text-sm font-medium text-paper">
                      {name}
                    </p>
                    <p className="truncate text-xs text-mute">{user?.email}</p>
                  </Link>
                </>
              )}
              <button
                type="button"
                aria-label="Sign out"
                title="Sign out"
                onClick={async () => {
                  await fetch("/api/pin", { method: "DELETE" });
                  await authClient.signOut();
                  window.location.href = "/login";
                }}
                className="rounded-lg p-2 text-mute hover:bg-line hover:text-paper"
              >
                <Icon d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* slim strip to bring the sidebar back */}
      {collapsed && (
        <div className="hidden shrink-0 border-r border-line p-2 md:block">
          <button
            type="button"
            onClick={() => collapseSidebar(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="rounded-lg p-2 text-mute hover:bg-line hover:text-paper"
          >
            <Icon d={PANEL_ICON} />
          </button>
        </div>
      )}

      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        {children ?? (
          <>
            {view === "all" && (
              <Templates
                disabled={!files || full}
                onChange={load}
                toast={setToast}
              />
            )}
            <header className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 md:px-8">
              <h1 className="text-lg font-bold">{title}</h1>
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
              <Gate>
                {error && (
                  <p role="alert" className="mb-3 text-sm text-pop">
                    {error}{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        load();
                      }}
                      className="underline"
                    >
                      Retry
                    </button>
                  </p>
                )}

                {!files && !error && <FileListSkeleton />}
                {files && !visible.length && (
                  <p className="py-3 text-mute">
                    {query
                      ? "No files match your search."
                      : view === "all"
                        ? "No files yet. Select “New file” to start one."
                        : "Nothing here yet."}
                  </p>
                )}
                <ul>
                  {visible.map((f) => (
                    <FileRow
                      key={f.id}
                      file={f}
                      folders={folders}
                      onChange={load}
                      toast={setToast}
                    />
                  ))}
                </ul>
              </Gate>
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
        {dialog && <FolderDialog {...dialog} onClose={() => setDialog(null)} />}
      </main>
    </div>
  );
}
