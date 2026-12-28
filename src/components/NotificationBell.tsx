"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Notice = {
  id: string;
  fileId: string;
  actor: string;
  title: string;
  read: boolean;
};

export default function NotificationBell() {
  const [list, setList] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const unread = list.filter((n) => !n.read).length;

  const load = useCallback(async () => {
    const res = await fetch("/api/notifications", { cache: "no-store" }).catch(
      () => null,
    );
    if (res?.ok) setList(await res.json());
  }, []);

  // checks every minute, and when you come back to the tab
  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener("focus", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [load]);

  const toggle = () => {
    // opening shows what's new; closing marks it read
    if (open && unread) {
      setList((l) => l.map((n) => ({ ...n, read: true })));
      fetch("/api/notifications", { method: "PATCH" });
    }
    setOpen(!open);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        className="relative rounded-lg p-2 text-mute hover:bg-line hover:text-paper"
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
          <path d="M6 9a6 6 0 0112 0c0 7 3 7 3 9H3c0-2 3-2 3-9M10 21h4" />
        </svg>
        {unread > 0 && (
          <span className="absolute top-1 right-1 size-2 rounded-full bg-pop" />
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={toggle} />
          <ul className="absolute top-full right-0 z-50 mt-1 max-h-72 w-56 overflow-y-auto rounded-lg border border-line bg-panel p-1 text-sm shadow-lg">
            {!list.length && (
              <li className="p-3 text-mute">No notifications yet.</li>
            )}
            {list.map((n) => (
              <li key={n.id}>
                <Link
                  href={`/workspace?id=${n.fileId}`}
                  onClick={toggle}
                  className={`block rounded-md px-3 py-2 hover:bg-line ${n.read ? "text-mute" : "text-paper"}`}
                >
                  <b>{n.actor}</b> mentioned you in {n.title}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
