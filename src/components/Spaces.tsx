"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon, icons, type FileItem, type Folder } from "@/components/FileRow";

type Props = {
  folders: Folder[];
  files: FileItem[];
  view: string;
  parentId?: string | null;
  onSelect: (id: string) => void;
  onCreate: (parentId: string) => void;
  onRename: (folder: Folder) => void;
  onDelete: (folder: Folder) => void;
  onCreateFile: (folderId: string) => void;
  onRenameFile: (file: FileItem) => void;
  onDeleteFile: (file: FileItem) => void;
};

export default function Spaces(props: Props) {
  const { folders, files, view, parentId = null } = props;
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const action = "rounded p-1 hover:text-paper";

  return (
    <ul className={parentId ? "ml-3 border-l border-line pl-2" : ""}>
      {folders
        .filter((f) => f.parentId === parentId)
        .map((folder) => (
          <li key={folder.id}>
            <div
              className={`flex items-center rounded-lg px-1 text-sm ${view === folder.id ? "bg-line text-paper" : "text-mute"}`}
            >
              <button
                aria-expanded={!!open[folder.id]}
                aria-label={`Toggle ${folder.name}`}
                onClick={() =>
                  setOpen({ ...open, [folder.id]: !open[folder.id] })
                }
                className={action}
              >
                <span className={`block ${open[folder.id] ? "rotate-90" : ""}`}>
                  <Icon d={icons.chevron} />
                </span>
              </button>
              <button
                onClick={() => props.onSelect(folder.id)}
                className="min-w-0 flex-1 truncate py-2 text-left"
              >
                {folder.name}
              </button>
              <button
                aria-label={`New doc in ${folder.name}`}
                title="New doc"
                onClick={() => props.onCreateFile(folder.id)}
                className={action}
              >
                <Icon d={icons.filePlus} />
              </button>
              <button
                aria-label={`New folder in ${folder.name}`}
                title="New folder"
                onClick={() => {
                  setOpen({ ...open, [folder.id]: true });
                  props.onCreate(folder.id);
                }}
                className={action}
              >
                <Icon d={icons.folderPlus} />
              </button>
              <button
                aria-label={`Rename ${folder.name}`}
                title="Rename"
                onClick={() => props.onRename(folder)}
                className={action}
              >
                <Icon d={icons.rename} />
              </button>
              <button
                aria-label={`Delete ${folder.name}`}
                title="Delete"
                onClick={() => props.onDelete(folder)}
                className={action}
              >
                <Icon d={icons.trash} />
              </button>
            </div>
            {open[folder.id] && (
              <>
                <Spaces {...props} parentId={folder.id} />
                {files
                  .filter((f) => f.folderId === folder.id && !f.archived)
                  .map((f) => (
                    <div
                      key={f.id}
                      className="ml-6 flex items-center text-sm text-mute"
                    >
                      <Link
                        href={`/workspace?id=${f.id}`}
                        className="flex min-w-0 flex-1 items-center gap-2 py-1.5 hover:text-paper"
                      >
                        <Icon d={f.isPrivate ? icons.lock : icons.file} />
                        <span className="truncate">{f.title}</span>
                      </Link>
                      <button
                        aria-label={`Rename ${f.title}`}
                        title="Rename"
                        onClick={() => props.onRenameFile(f)}
                        className={action}
                      >
                        <Icon d={icons.rename} />
                      </button>
                      <button
                        aria-label={`Delete ${f.title}`}
                        title="Delete"
                        onClick={() => props.onDeleteFile(f)}
                        className={action}
                      >
                        <Icon d={icons.trash} />
                      </button>
                    </div>
                  ))}
              </>
            )}
          </li>
        ))}
    </ul>
  );
}
