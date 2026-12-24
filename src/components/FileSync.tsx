"use client";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { setDoc, setTitle } from "@/store/docSlice";
import { addShape, deleteShape, selectShape } from "@/store/canvasSlice";
import { Shape } from "@/lib/types";

// plain text of the note, one line per block
const toText = (html: string) =>
  Array.from(new DOMParser().parseFromString(html, "text/html").body.children)
    .map((el) => el.textContent)
    .join("\n");

/** Loads the file in /workspace?id=... before showing it, then autosaves. */
export default function FileSync({ children }: { children: ReactNode }) {
  const { title, content } = useSelector((s: RootState) => s.doc);
  const dispatch = useDispatch();
  const shapes = useSelector((s: RootState) => s.canvas.shapes);
  const onCanvas = useRef(shapes); // what is there now, to clear on open
  onCanvas.current = shapes;
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [saveFailed, setSaveFailed] = useState(false);
  const url = useRef("");
  const last = useRef(""); // what was last loaded or queued
  const pending = useRef<string | null>(null);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return setState("ready");
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/files/${id}`, { cache: "no-store" });
        if (!res.ok) throw new Error();
        const file = await res.json();
        if (cancelled) return;
        const html: string = file.content?.html ?? "";
        const heading: string = file.title === "Untitled" ? "" : file.title;
        url.current = `/api/files/${id}`;
        const drawing: Shape[] = file.content?.shapes ?? [];
        last.current = JSON.stringify({
          title: heading,
          content: { html, shapes: drawing },
        });
        // swap the previous file's shapes for this file's
        onCanvas.current.forEach((s) => dispatch(deleteShape(s.id)));
        drawing.forEach((s) => dispatch(addShape(s)));
        dispatch(selectShape(null));
        dispatch(setTitle(heading));
        dispatch(setDoc({ html, text: toText(html) }));
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // saves run one after another, so an older one can't overwrite a newer one
  const flush = useCallback(() => {
    const body = pending.current;
    if (body === null) return;
    pending.current = null;
    queue.current = queue.current.then(async () => {
      try {
        const res = await fetch(url.current, {
          method: "PATCH",
          body,
          keepalive: body.length < 60000, // lets it finish if you leave the page
        });
        setSaveFailed(!res.ok);
      } catch {
        setSaveFailed(true);
      }
    });
  }, []);

  useEffect(() => {
    if (state !== "ready" || !url.current) return;
    const body = JSON.stringify({
      title: title.trim(),
      content: { html: content, shapes },
    });
    if (body === last.current) return;
    last.current = pending.current = body;
    const timer = setTimeout(flush, 800);
    return () => clearTimeout(timer);
  }, [state, title, content, shapes, flush]);

  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);

  if (state !== "ready")
    return (
      <p className="flex-1 p-6 text-mute">
        {state === "loading"
          ? "Opening file…"
          : "Couldn't open this file. Check that you have access, then refresh."}
      </p>
    );

  return (
    <>
      {saveFailed && (
        <p role="alert" className="px-4 py-2 text-sm text-pop">
          Your latest changes weren’t saved. Edit again to retry.
        </p>
      )}
      {children}
    </>
  );
}
