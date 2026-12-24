"use client";
import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store";

// Saves the doc heading as the name of the file open at /workspace?id=...
export default function TitleSync() {
  const title = useSelector((s: RootState) => s.doc.title).trim();
  const initial = useRef(title);
  const edited = useRef(false);

  useEffect(() => {
    if (title !== initial.current) edited.current = true;
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id || !title) return;

    const timer = setTimeout(async () => {
      const url = `/api/files/${id}`;
      try {
        // until you edit the heading, only fill in unnamed files,
        // so opening a renamed file doesn't undo the rename
        if (!edited.current) {
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok || (await res.json()).title !== "Untitled") return;
        }
        await fetch(url, { method: "PATCH", body: JSON.stringify({ title }) });
      } catch (e) {
        console.error("Couldn't save the file name", e);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [title]);

  return null;
}
