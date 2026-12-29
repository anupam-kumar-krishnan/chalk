"use client";
import { ReactNode, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import KanbanBoard, { Card } from "@/components/KanbanBoard";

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

// shows the board if this file has one, otherwise the drawing canvas (children)
function Pane({ id, children }: { id: string; children: ReactNode }) {
  const [cards, setCards] = useState<Card[] | null>();
  const [error, setError] = useState("");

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
    <div className="relative min-h-0 flex-1">
      <KanbanBoard
        initial={cards}
        onChange={(next) =>
          save(id, next, (ok) =>
            setError(ok ? "" : "Your last board change didn’t save."),
          )
        }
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
