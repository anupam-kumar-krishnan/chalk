"use client";
import { useEffect, useRef, useState } from "react";

// line icons offered in the picker
const ICONS = {
  server: {
    label: "Server",
    art: (
      <>
        <rect width="20" height="8" x="2" y="2" rx="2" ry="2" />
        <rect width="20" height="8" x="2" y="14" rx="2" ry="2" />
        <line x1="6" x2="6.01" y1="6" y2="6" />
        <line x1="6" x2="6.01" y1="18" y2="18" />
      </>
    ),
  },
  database: {
    label: "Database",
    art: (
      <>
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14a9 3 0 0 0 18 0V5" />
        <path d="M3 12a9 3 0 0 0 18 0" />
      </>
    ),
  },
  cache: {
    label: "Cache",
    art: (
      <>
        <path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z" />
      </>
    ),
  },
  queue: {
    label: "Queue",
    art: (
      <>
        <rect x="2" y="8" width="20" height="8" rx="1" />
        <path d="M8.7 8v8M15.3 8v8" />
      </>
    ),
  },
  web: {
    label: "Web client",
    art: (
      <>
        <rect width="20" height="14" x="2" y="3" rx="2" />
        <line x1="8" x2="16" y1="21" y2="21" />
        <line x1="12" x2="12" y1="17" y2="21" />
      </>
    ),
  },
  mobile: {
    label: "Mobile app",
    art: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="2" ry="2" />
        <path d="M12 18h.01" />
      </>
    ),
  },
  user: {
    label: "User",
    art: (
      <>
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </>
    ),
  },
  internet: {
    label: "Internet",
    art: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </>
    ),
  },
  cloud: {
    label: "Cloud",
    art: (
      <>
        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />
      </>
    ),
  },
  api: {
    label: "API",
    art: (
      <>
        <path d="m18 16 4-4-4-4" />
        <path d="m6 8-4 4 4 4" />
        <path d="m14.5 4-5 16" />
      </>
    ),
  },
  settings: {
    label: "Settings",
    art: (
      <>
        <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  },
  package: {
    label: "Package",
    art: (
      <>
        <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
        <path d="M12 22V12" />
        <polyline points="3.29 7 12 12 20.71 7" />
        <path d="m7.5 4.27 9 5.15" />
      </>
    ),
  },
  auth: {
    label: "Auth",
    art: (
      <>
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </>
    ),
  },
  email: {
    label: "Email",
    art: (
      <>
        <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
        <rect x="2" y="4" width="20" height="16" rx="2" />
      </>
    ),
  },
  bell: {
    label: "Notifications",
    art: (
      <>
        <path d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </>
    ),
  },
  payments: {
    label: "Payments",
    art: (
      <>
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
        <path d="M6 14h2" />
      </>
    ),
  },
  gateway: {
    label: "Load balancer / API gateway",
    art: (
      <>
        <circle cx="12" cy="4" r="2" />
        <circle cx="4" cy="20" r="2" />
        <circle cx="20" cy="20" r="2" />
        <path d="M12 6v7M12 13l-6.6 5.6M12 13l6.6 5.6" />
      </>
    ),
  },
  storage: {
    label: "Object storage / CDN",
    art: (
      <>
        <path d="M10 16h.01" />
        <path d="M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        <path d="M21.946 12.013H2.054" />
        <path d="M6 16h.01" />
      </>
    ),
  },
  ai: {
    label: "AI / LLM model",
    art: (
      <>
        <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
        <path d="M20 2v4" />
        <path d="M22 4h-4" />
        <circle cx="4" cy="20" r="2" />
      </>
    ),
  },
  search: {
    label: "Search / Analytics",
    art: (
      <>
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </>
    ),
  },
  firewall: {
    label: "Firewall",
    art: (
      <>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  webhook: {
    label: "Webhook / Integration",
    art: (
      <>
        <path d="M12 22v-5" />
        <path d="M15 8V2" />
        <path d="M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z" />
        <path d="M9 8V2" />
      </>
    ),
  },
  cron: {
    label: "Scheduler / Cron",
    art: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
  },
  file: {
    label: "File / Document",
    art: (
      <>
        <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
        <path d="M14 2v5a1 1 0 0 0 1 1h5" />
        <path d="M10 9H8" />
        <path d="M16 13H8" />
        <path d="M16 17H8" />
      </>
    ),
  },
} as const;
type IconId = keyof typeof ICONS;

function Icon({ id }: { id: IconId }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[id].art}
    </svg>
  );
}

const COLUMNS = [
  {
    id: "todo",
    title: "To do",
    card: "border-blue-400/50 bg-blue-500/15",
    tile: "bg-blue-500/25",
    text: "text-blue-400",
  },
  {
    id: "doing",
    title: "In progress",
    card: "border-purple-400/50 bg-purple-500/15",
    tile: "bg-purple-500/25",
    text: "text-purple-400",
  },
  {
    id: "done",
    title: "Done",
    card: "border-green-400/50 bg-green-500/15",
    tile: "bg-green-500/25",
    text: "text-green-400",
  },
] as const;
type ColumnId = (typeof COLUMNS)[number]["id"];
export type Card = {
  id: string;
  col: ColumnId;
  icon: IconId;
  title: string;
  sub: string;
};

// sample cards: edit these to match your agenda
export const START: Card[] = [
  {
    id: "1",
    col: "todo",
    icon: "file",
    title: "Prepare agenda",
    sub: "Collect topics",
  },
  {
    id: "2",
    col: "todo",
    icon: "cron",
    title: "Book next sync",
    sub: "Send the invite",
  },
  {
    id: "3",
    col: "doing",
    icon: "settings",
    title: "Fix open bugs",
    sub: "From last week",
  },
  {
    id: "4",
    col: "doing",
    icon: "web",
    title: "Review designs",
    sub: "Needs feedback",
  },
  {
    id: "5",
    col: "done",
    icon: "bell",
    title: "Share notes",
    sub: "Sent to the team",
  },
];

export default function KanbanBoard({
  initial = START,
  onChange,
  incoming,
}: {
  initial?: Card[];
  onChange?: (cards: Card[]) => void;
  incoming?: Card[]; // a newer board from a collaborator
}) {
  const [cards, setCards] = useState(initial);
  // the card waiting for delete confirmation
  const [deleting, setDeleting] = useState<Card | null>(null);
  const first = useRef(initial);

  // take a collaborator's board, keeping a new card you're still typing
  useEffect(() => {
    if (!incoming) return;
    setCards((all) => {
      const next = [...incoming, ...all.filter((c) => !c.title)];
      first.current = next; // not our change, so don't send it back
      return next;
    });
  }, [incoming]);

  // report changes, leaving out a new card that has no title yet
  useEffect(() => {
    if (cards !== first.current) onChange?.(cards.filter((c) => c.title));
  }, [cards]);
  const [dragging, setDragging] = useState<string | null>(null);

  // the card being edited, with its unsaved text
  const [draft, setDraft] = useState<Card | null>(null);
  const [isNew, setIsNew] = useState(false);

  const edit = (card: Card) => {
    // leaving a new card without saving discards it
    if (isNew && draft) remove(draft.id);
    setDraft(card);
    setIsNew(false);
  };

  const add = (col: ColumnId) => {
    const card = {
      id: Date.now().toString(36),
      col,
      icon: "file" as const,
      title: "",
      sub: "",
    };
    edit(card);
    setIsNew(true);
    setCards((all) => [...all, card]);
  };

  const remove = (id: string) =>
    setCards((all) => all.filter((c) => c.id !== id));

  const close = () => {
    setDraft(null);
    setIsNew(false);
  };

  const cancel = () => {
    if (isNew && draft) remove(draft.id);
    close();
  };

  const save = () => {
    const title = draft?.title.trim();
    if (!draft || !title) return;
    setCards((all) =>
      all.map((c) =>
        c.id === draft.id ? { ...c, title, sub: draft.sub.trim() } : c,
      ),
    );
    close();
  };

  // the card whose icon picker is open
  const [picking, setPicking] = useState<string | null>(null);
  const picked = cards.find((c) => c.id === picking);

  const setIcon = (icon: IconId) => {
    setCards((all) => all.map((c) => (c.id === picking ? { ...c, icon } : c)));
    setPicking(null);
  };

  // put a card into a column at a given position
  const move = (id: string, col: ColumnId, index: number) =>
    setCards((all) => {
      const card = all.find((c) => c.id === id);
      if (!card) return all;
      const rest = all.filter((c) => c.id !== id);
      const target = rest.filter((c) => c.col === col);
      target.splice(index, 0, { ...card, col });
      return [...rest.filter((c) => c.col !== col), ...target];
    });

  // listen on window, because a card is remounted when it changes column
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const column = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest<HTMLElement>("[data-col]");
      if (!column) return;
      const others = [
        ...column.querySelectorAll<HTMLElement>("[data-card]"),
      ].filter((el) => el.dataset.card !== dragging);
      const index = others.filter((el) => {
        const r = el.getBoundingClientRect();
        return e.clientY > r.top + r.height / 2;
      }).length;
      move(dragging, column.dataset.col as ColumnId, index);
    };
    const stop = () => setDragging(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [dragging]);

  return (
    <div className="absolute inset-0 overflow-auto bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] bg-size-[24px_24px] p-4">
      <div className="grid min-h-full min-w-2xl grid-cols-3 gap-3">
        {COLUMNS.map((column, c) => {
          const list = cards.filter((card) => card.col === column.id);
          return (
            <section
              key={column.id}
              data-col={column.id}
              aria-label={column.title}
              className="rounded-xl border border-line bg-panel p-2"
            >
              <h2
                className={`mb-2 flex items-center px-1 text-sm font-bold ${column.text}`}
              >
                {column.title}
                <span className="ml-auto mr-2 text-mute">{list.length}</span>
                <button
                  type="button"
                  aria-label={`Add card to ${column.title}`}
                  title="Add card"
                  onClick={() => add(column.id)}
                  className="grid size-6 place-items-center rounded-md text-lg leading-none hover:bg-line"
                >
                  +
                </button>
              </h2>
              <ul className="space-y-2">
                {list.map((card, i) =>
                  draft?.id === card.id ? (
                    <li
                      key={card.id}
                      data-card={card.id}
                      className={`rounded-xl border p-3 ${column.card}`}
                    >
                      <form
                        className="space-y-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          save();
                        }}
                        onKeyDown={(e) => e.key === "Escape" && cancel()}
                      >
                        <input
                          autoFocus
                          required
                          aria-label="Card title"
                          placeholder="Title"
                          value={draft.title}
                          onChange={(e) =>
                            setDraft({ ...draft, title: e.target.value })
                          }
                          className="w-full rounded-md border border-line bg-panel px-2 py-1 text-sm"
                        />
                        <input
                          aria-label="Card description"
                          placeholder="Description (optional)"
                          value={draft.sub}
                          onChange={(e) =>
                            setDraft({ ...draft, sub: e.target.value })
                          }
                          className="w-full rounded-md border border-line bg-panel px-2 py-1 text-xs"
                        />
                        <div className="flex gap-2 text-xs">
                          <button
                            type="submit"
                            className="rounded-md bg-paper px-3 py-1 text-ink"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={cancel}
                            className="px-2 py-1 text-mute"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </li>
                  ) : (
                    <li
                      key={card.id}
                      data-card={card.id}
                      tabIndex={0}
                      aria-label={`${card.title}, ${column.title}. Use arrow keys to move.`}
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        e.preventDefault();
                        e.currentTarget.releasePointerCapture(e.pointerId);
                        setDragging(card.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return; // ignore the card's buttons
                        const side =
                          e.key === "ArrowLeft"
                            ? -1
                            : e.key === "ArrowRight"
                              ? 1
                              : 0;
                        const step =
                          e.key === "ArrowUp"
                            ? -1
                            : e.key === "ArrowDown"
                              ? 1
                              : 0;
                        if (!side && !step) return;
                        e.preventDefault();
                        const next = COLUMNS[c + side];
                        if (next) move(card.id, next.id, Math.max(0, i + step));
                      }}
                      className={`flex touch-none select-none items-center gap-2 rounded-xl border p-3 ${column.card} ${dragging === card.id ? "cursor-grabbing opacity-60" : "cursor-grab"}`}
                    >
                      <button
                        type="button"
                        aria-label={`Change icon for ${card.title}`}
                        title="Change icon"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setPicking(card.id)}
                        className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl hover:brightness-125 ${column.tile} ${column.text}`}
                      >
                        <Icon id={card.icon} />
                      </button>
                      <span className="min-w-0 flex-1 wrap-break-words">
                        <span className={`block text-base ${column.text}`}>
                          {card.title}
                        </span>
                        <span className="block text-sm text-mute">
                          {card.sub}
                        </span>
                      </span>
                      <span
                        className="flex shrink-0 flex-col"
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Edit ${card.title}`}
                          title="Edit"
                          onClick={() => edit(card)}
                          className="rounded px-1 text-sm text-mute hover:bg-line"
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${card.title}`}
                          title="Delete"
                          onClick={() => setDeleting(card)}
                          className="rounded px-1 text-sm text-mute hover:bg-line"
                        >
                          ✕
                        </button>
                      </span>
                    </li>
                  ),
                )}
              </ul>
            </section>
          );
        })}
      </div>
      {deleting && (
        <dialog
          className="m-auto md:ml-[min(calc(50%+var(--split,50%)/2-12rem),calc(100%-25rem))] w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line bg-panel p-0 text-paper shadow-2xl backdrop:bg-black/60"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onClose={() => setDeleting(null)}
          onClick={(e) => e.target === e.currentTarget && setDeleting(null)}
          aria-labelledby="delete-card-title"
        >
          {/* padding sits inside, so only backdrop clicks hit the dialog itself */}
          <div className="p-5">
            <h2
              id="delete-card-title"
              className="text-lg font-bold wrap-break-words"
            >
              Delete “{deleting.title}”?
            </h2>
            <p className="mt-2 text-sm text-mute">
              This card will be removed from the board.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setDeleting(null)}
                className="rounded-lg px-4 py-2 text-sm text-mute hover:bg-line hover:text-paper"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  remove(deleting.id);
                  setDeleting(null);
                }}
                className="rounded-lg bg-pop px-4 py-2 text-sm font-medium text-ink hover:opacity-90"
              >
                Delete
              </button>
            </div>
          </div>
        </dialog>
      )}
      {picked && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onClick={() => setPicking(null)}
          onKeyDown={(e) => e.key === "Escape" && setPicking(null)}
        >
          <div
            role="dialog"
            aria-label="Choose an icon"
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-full w-full max-w-sm grid-cols-4 gap-1 overflow-y-auto rounded-xl border border-line bg-panel p-2"
          >
            {(Object.keys(ICONS) as IconId[]).map((id) => (
              <button
                key={id}
                type="button"
                autoFocus={picked.icon === id}
                aria-pressed={picked.icon === id}
                onClick={() => setIcon(id)}
                className={`flex flex-col items-center gap-2 rounded-lg px-1 py-3 text-center text-xs text-mute hover:bg-line hover:text-paper ${picked.icon === id ? "bg-line text-paper" : ""}`}
              >
                <Icon id={id} />
                {ICONS[id].label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
