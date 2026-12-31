"use client";
import Link from "next/link";
import { useState } from "react";
import hotToast from "react-hot-toast";
import ShareModal from "@/components/ShareModal";

export type FileItem = {
  id: string;
  title: string;
  updated_at: string;
  isOwner: boolean;
  isViewer: boolean;
  isPrivate: boolean;
  archived: boolean;
  folderId: string | null;
  ownerName?: string | null;
  invitees?:
    | { email: string; name: string | null; role?: "editor" | "viewer" }[]
    | null;
};

export type Folder = { id: string; name: string; parentId: string | null };

export const Icon = ({ d }: { d: string }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0"
    aria-hidden
  >
    <path d={d} />
  </svg>
);

export const icons = {
  file: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  rename: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  invite:
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  folder: "M3 6h6l2 2h10v11H3z",
  folderPlus: "M3 6h6l2 2h10v11H3zM12 11v5M9.5 13.5h5",
  filePlus: "M7 3h7l5 5v13H7zM14 3v5h5M13 11v6M10 14h6",
  archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  chevron: "M9 6l6 6-6 6",
};

const btn =
  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-mute hover:bg-line hover:text-paper";

export default function FileRow({
  file,
  folders,
  onChange,
  toast,
}: {
  file: FileItem;
  folders: Folder[];
  onChange: () => Promise<void>;
  toast: (message: string) => void;
}) {
  const [mode, setMode] = useState<"view" | "rename" | "invite" | "delete">(
    "view",
  );
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [newTitle, setNewTitle] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [menu, setMenu] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [share, setShare] = useState(false);
  const url = `/api/files/${file.id}`;
  const space = folders.find((f) => f.id === file.folderId);

  const open = (next: typeof mode, initial = "") => {
    setMenu(false);
    setMode(next);
    setValue(initial);
    setNote("");
  };

  const closeMenu = () => {
    setMenu(false);
    setMode("view");
  };

  const send = async (path: string, method: string, body?: object) => {
    try {
      const res = await fetch(path, {
        method,
        body: body && JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) return data;
      toast(data.error ?? `Something went wrong (error ${res.status}).`);
    } catch {
      toast("Couldn't reach the server. Try again.");
    }
    return null;
  };

  const update = async (body: object, message: string) => {
    closeMenu();
    if (await send(url, "PATCH", body)) {
      hotToast.success(message, { id: "file", position: "bottom-right" });
      await onChange();
    }
  };

  // close the form and show the toast right away; a failure replaces the toast
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = value.trim();
    const error = !input
      ? mode === "invite"
        ? "Please enter an email."
        : "Please enter a file name."
      : mode === "invite" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input)
        ? "Please enter a valid email."
        : "";
    if (error) {
      hotToast.error(error, { id: "file", position: "bottom-right" });
      return;
    }
    const action = mode;
    open("view");

    if (action === "rename") {
      setNewTitle(input);
      hotToast.success("File renamed", {
        id: "file",
        position: "bottom-right",
      });
      if (await send(url, "PATCH", { title: input })) await onChange();
      else hotToast.dismiss("file"); // failed: only the error stays
      setNewTitle(null);
    } else {
      hotToast.success("Invite sent!", {
        id: "file",
        position: "bottom-right",
      });
      const result = await send(`${url}/invite`, "POST", { email: input });
      if (result) await onChange();
      if (!result?.sent) hotToast.dismiss("file");
      if (result && !result.sent) {
        toast("Editor added, but the email didn't send.");
        setNote(`Share this link with ${input}: ${result.link}`);
      }
    }
  };

  const uninvite = async (email: string) => {
    setRemoving(null);
    if (await send(`${url}/invite`, "DELETE", { email })) {
      hotToast.success("Invite cancelled", {
        id: "file",
        position: "bottom-right",
      });
      await onChange();
    }
  };

  const remove = async () => {
    setDeleting(true);
    hotToast.success("File deleted", { id: "file", position: "bottom-right" });
    if (await send(url, "DELETE")) return onChange();
    hotToast.dismiss("file");
    setDeleting(false);
    open("view");
  };

  if (deleting) return null;

  return (
    <li className="border-b border-line">
      <div className="flex flex-wrap items-center gap-3 px-1 py-3">
        {mode === "rename" || mode === "invite" ? (
          <form
            onSubmit={submit}
            noValidate
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <input
              autoFocus
              required
              type={mode === "invite" ? "email" : "text"}
              aria-label={mode === "invite" ? "Editor's email" : "File name"}
              placeholder={mode === "invite" ? "Editor's email" : "File name"}
              maxLength={mode === "rename" ? 120 : undefined}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && open("view")}
              className="min-w-0 flex-1 rounded-md border border-line bg-panel px-3 py-1.5"
            />
            <button className={btn}>
              {mode === "invite" ? "Invite" : "Save"}
            </button>
            <button type="button" onClick={() => open("view")} className={btn}>
              Cancel
            </button>
          </form>
        ) : (
          <>
            <span className="self-start pt-1.5 text-mute md:self-auto md:pt-0">
              <Icon d={file.isPrivate ? icons.lock : icons.file} />
            </span>
            {/* mobile: name, folder, then owner and date on the right. md and up: one row */}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1 md:flex-row md:items-center md:gap-3">
              <div className="flex w-full min-w-0 flex-col items-start gap-1 md:w-auto md:flex-1 md:flex-row md:items-center md:gap-2">
                <Link
                  href={`/workspace?id=${file.id}`}
                  className="max-w-full truncate py-1 font-medium hover:underline"
                >
                  {newTitle ?? file.title}
                </Link>
                {/* only on files someone else owns */}
                {!file.isOwner && (
                  <span className="shrink-0 rounded-md border border-pop/50 px-2 py-0.5 text-xs text-pop">
                    Shared · {file.isViewer ? "Can view" : "Can edit"}
                  </span>
                )}
                {space && (
                  <span className="flex max-w-full shrink-0 items-center gap-1 rounded-md bg-panel px-2 py-0.5 text-xs text-mute">
                    <Icon d={icons.folder} />
                    <span className="truncate">{space.name}</span>
                  </span>
                )}
              </div>
              {/* mobile: owner sits above the date, both right aligned */}
              <div className="flex flex-col items-end gap-1 max-md:-mr-13 max-md:self-end md:flex-row md:items-center md:gap-3">
                {!file.isOwner && file.ownerName && (
                  <span className="max-w-56 truncate rounded-md border border-line bg-panel px-2 py-0.5 text-xs text-mute">
                    Shared by {file.ownerName}
                  </span>
                )}
                <time
                  dateTime={file.updated_at}
                  className="flex items-center gap-1.5 text-sm text-mute"
                >
                  <Icon d={icons.clock} />
                  Edited{" "}
                  {new Date(file.updated_at).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </time>
              </div>
            </div>
            <div
              // shared files get no menu; invisible keeps the dates lined up
              className={`relative self-start md:self-auto ${file.isOwner ? "" : "invisible"}`}
              onKeyDown={(e) => e.key === "Escape" && closeMenu()}
            >
              <button
                onClick={() => (menu ? closeMenu() : setMenu(true))}
                aria-label={`Actions for ${file.title}`}
                aria-expanded={menu}
                className={`rounded-md px-3 py-1 text-lg leading-none hover:bg-line hover:text-paper ${menu ? "bg-line text-paper" : "text-mute"}`}
              >
                ⋯
              </button>
              {menu && (
                <>
                  {/* click anywhere else to close */}
                  <div className="fixed inset-0 z-10" onClick={closeMenu} />
                  <div className="absolute top-full right-0 z-20 mt-1 w-48 rounded-lg border border-line bg-panel p-1 shadow-lg">
                    {mode === "delete" ? (
                      <>
                        <button
                          onClick={remove}
                          className="w-full rounded-md bg-pop px-3 py-1.5 text-sm font-medium text-ink"
                        >
                          Delete permanently
                        </button>
                        <button
                          onClick={closeMenu}
                          className={`${btn} mt-1 w-full`}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        {!file.isViewer && (
                          <button
                            onClick={() =>
                              open("rename", newTitle ?? file.title)
                            }
                            className={`${btn} w-full`}
                          >
                            <Icon d={icons.rename} />
                            Rename
                          </button>
                        )}
                        {file.isOwner && (
                          <>
                            {!file.isPrivate && (
                              <button
                                onClick={() => {
                                  closeMenu();
                                  setShare(true);
                                }}
                                className={`${btn} w-full`}
                              >
                                <Icon d={icons.invite} />
                                Share
                              </button>
                            )}
                            <button
                              onClick={() =>
                                update(
                                  { isPrivate: !file.isPrivate },
                                  file.isPrivate
                                    ? "Shared with editors"
                                    : "Made private",
                                )
                              }
                              className={`${btn} w-full`}
                            >
                              <Icon d={icons.lock} />
                              {file.isPrivate
                                ? "Remove private"
                                : "Make private"}
                            </button>
                            {!file.isPrivate && (
                              <>
                                <button
                                  onClick={() =>
                                    update(
                                      { archived: !file.archived },
                                      file.archived
                                        ? "File restored"
                                        : "File archived",
                                    )
                                  }
                                  className={`${btn} w-full`}
                                >
                                  <Icon d={icons.archive} />
                                  {file.archived ? "Restore" : "Archive"}
                                </button>
                                <select
                                  aria-label="Move to space"
                                  value={file.folderId ?? ""}
                                  onChange={(e) =>
                                    update(
                                      { folderId: e.target.value || null },
                                      "File moved",
                                    )
                                  }
                                  className="my-1 w-full rounded-md border border-line bg-panel px-2 py-1.5 text-sm text-mute"
                                >
                                  <option value="">No space</option>
                                  {folders.map((f) => (
                                    <option key={f.id} value={f.id}>
                                      {f.name}
                                    </option>
                                  ))}
                                </select>
                              </>
                            )}
                            <button
                              onClick={() => setMode("delete")}
                              className={`${btn} w-full`}
                            >
                              <Icon d={icons.trash} />
                              Delete
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
      {share && (
        <ShareModal
          file={file}
          onChange={onChange}
          onClose={() => setShare(false)}
        />
      )}

      {note && (
        <p role="status" className="px-1 pb-3 text-sm text-mute">
          {note}
        </p>
      )}
    </li>
  );
}
