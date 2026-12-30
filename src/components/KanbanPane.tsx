"use client";
import { ReactNode, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import KanbanBoard, { Card } from "@/components/KanbanBoard";
import { useCollab } from "@/lib/collab";

// kept outside the component, so a save still finishes if the pane is hidden
const pending = new Map<string, Card[]>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function save(id: string, cards: Card[], done: (ok: boolean) => void) {
  pending.set(id, cards);
  clearTimeout(timers.get(id));
  timers.set(
    id,
    setTimeout(async () => {
      try {
        const res = await fetch(`/api/files/${id}`, {
          method: "PATCH",
          body: JSON.stringify({ kanban: cards }),
        });
        if (res.ok && pending.get(id) === cards) pending.delete(id);
        done(res.ok);
      } catch {
        done(false);
      }
    }, 500),
  );
}

// files with a board get Board and Canvas tabs; others just show the canvas
function Pane({ id, children }: { id: string; children: ReactNode }) {
  const [cards, setCards] = useState<Card[] | null>();
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"board" | "canvas">("board");
  const [incoming, setIncoming] = useState<Card[]>();
  const room = useCollab()?.room;

  useEffect(() => {
    if (!room) return;
    return room.subscribe("event", ({ event }) => {
      const message = event as unknown as { type?: string; cards?: Card[] };
      if (message?.type !== "kanban" || !message.cards) return;
      // drop our own unsent save, so it can't overwrite the newer board
      clearTimeout(timers.get(id));
      pending.delete(id);
      setCards(message.cards);
      setIncoming(message.cards);
    });
  }, [room, id]);

  useEffect(() => {
    let live = true;
    fetch(`/api/files/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((file) => {
        if (live) setCards(pending.get(id) ?? file.content?.kanban ?? null);
      })
      .catch(() => {
        if (live) setError("Couldn’t load this file. Refresh to try again.");
      });
    return () => {
      live = false;
    };
  }, [id]);

  if (cards === undefined)
    return <p className="p-6 text-center text-mute">{error || "Loading…"}</p>;
  if (cards === null) return children;

  return (
    <>
      <div
        role="group"
        aria-label="Diagram type"
        className="flex shrink-0 gap-1 border-b border-line p-1 text-sm"
      >
        {(["board", "canvas"] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1 capitalize ${tab === t ? "bg-paper text-ink" : "text-mute hover:text-paper"}`}
          >
            {t}
          </button>
        ))}
      </div>
      {/* the board stays mounted, so it keeps receiving changes */}
      <div className={tab === "board" ? "relative min-h-0 flex-1" : "hidden"}>
        <KanbanBoard
          initial={cards}
          incoming={incoming}
          onChange={(next) => {
            setCards(next);
            save(id, next, (ok) => {
              setError(ok ? "" : "Your last board change didn’t save.");
              if (ok)
                room?.broadcastEvent({ type: "kanban", cards: next } as never);
            });
          }}
        />
        {error && (
          <p
            role="alert"
            className="absolute bottom-3 left-3 rounded-md border border-line bg-panel px-3 py-2 text-sm text-pop"
          >
            {error}
          </p>
        )}
      </div>
      {tab === "canvas" && children}
    </>
  );
}

function FromUrl({ children }: { children: ReactNode }) {
  const id = useSearchParams().get("id");
  if (!id) return children;
  return (
    <Pane key={id} id={id}>
      {children}
    </Pane>
  );
}

export default function KanbanPane({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <FromUrl>{children}</FromUrl>
    </Suspense>
  );
}
