"use client";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { setDoc, setTitle } from "@/store/docSlice";
import { loadCanvas } from "@/store/canvasSlice";
import Room, { SavedFile } from "./Room";
import { setSaveRetry, setSaveStatus } from "./SaveStatus";
import type { Collab } from "@/lib/collab";

// plain text of the note, one line per block
const toText = (html: string) =>
  Array.from(new DOMParser().parseFromString(html, "text/html").body.children)
    .map((el) => el.textContent)
    .join("\n");

/** Loads the file in /workspace?id=... before showing it, then autosaves. */
export default function FileSync({ children }: { children: ReactNode }) {
  const { title, content } = useSelector((s: RootState) => s.doc);
  const dispatch = useDispatch();
  const { shapes, nodes, edges } = useSelector((s: RootState) => s.canvas);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [shared, setShared] = useState<{ id: string; file: SavedFile } | null>(
    null,
  );
  const [connected, setConnected] = useState(false);
  const collab = useRef<Collab | null>(null);
  const url = useRef("");
  const last = useRef(""); // what was last loaded or queued
  const pending = useRef<string | null>(null);
  const queue = useRef(Promise.resolve());
  const version = useRef(0); // counts changes, to spot outdated responses
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const failed = useRef(false); // the latest save didn't reach the database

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
        if (file.role === "viewer")
          return window.location.replace(`/shared/${id}`);
        const html: string = file.content?.html ?? "";
        const heading: string = file.title === "Untitled" ? "" : file.title;
        url.current = `/api/files/${id}`;
        const drawing = {
          shapes: file.content?.shapes ?? [],
          nodes: file.content?.nodes ?? [],
          edges: file.content?.edges ?? [],
        };
        last.current = JSON.stringify({
          title: heading,
          content: { html, ...drawing },
        });
        // swap the previous file's drawing for this file's
        dispatch(loadCanvas(drawing));
        dispatch(setTitle(heading));
        dispatch(setDoc({ html, text: toText(html) }));
        setShared({ id, file: { title: heading, html, ...drawing } });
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
    clearTimeout(timer.current);
    const body = pending.current;
    if (body === null) return;
    pending.current = null;
    const sent = version.current;
    setSaveStatus("saving");
    queue.current = queue.current.then(async () => {
      let ok = false;
      try {
        const res = await fetch(url.current, {
          method: "PATCH",
          body,
          keepalive: body.length < 60000, // lets it finish if you leave the page
        });
        ok = res.ok;
        // lets the next person tell a dashboard rename from an unsaved title
        const { title } = JSON.parse(body);
        if (ok && title)
          collab.current?.ydoc.getMap("meta").set("savedTitle", title);
      } catch {
        // offline or server unreachable: ok stays false
      }
      // a newer change is on its way, and its result is the one that counts
      if (sent !== version.current) return;
      failed.current = !ok;
      if (!ok) pending.current = body; // keep it for Retry
      setSaveStatus(ok ? "saved" : "error");
    });
  }, []);

  useEffect(() => {
    // never save before the room's latest version has arrived
    if (state !== "ready" || !url.current || !connected) return;
    const body = JSON.stringify({
      title: title.trim(),
      content: { html: content, shapes, nodes, edges },
    });
    if (body === last.current) return;
    last.current = pending.current = body;
    version.current++;
    setSaveStatus("saving");
    // cleared here, not in a cleanup, so an unchanged re-run can't cancel a save
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 800);
  }, [state, connected, title, content, shapes, nodes, edges, flush]);

  useEffect(() => {
    setSaveRetry(flush);
    // warn before leaving if the last save failed
    const warn = (e: BeforeUnloadEvent) => {
      if (failed.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", flush);
    window.addEventListener("online", flush); // retry when the network returns
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("online", flush);
      flush();
      version.current++; // ignore replies that arrive after leaving
      setSaveStatus("idle");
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

  return shared ? (
    <Room
      fileId={shared.id}
      file={shared.file}
      onReady={(c) => {
        collab.current = c;
        setConnected(true);
      }}
    >
      {children}
    </Room>
  ) : (
    children
  );
}
