"use client";
import { useSyncExternalStore } from "react";

export type Status = "idle" | "saving" | "saved" | "error";

// a tiny store: FileSync sits below the header, so it can't pass props up
let status: Status = "idle";
let retry = () => {};
const listeners = new Set<() => void>();

export function setSaveStatus(next: Status) {
  status = next;
  listeners.forEach((listener) => listener());
}

export function setSaveRetry(fn: () => void) {
  retry = fn;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const view = {
  saving: {
    label: "Saving…",
    icon: "M12 3a9 9 0 1 0 9 9",
    color: "text-mute",
  },
  saved: { label: "Saved", icon: "M5 12l5 5 9-10", color: "text-mute" },
  error: {
    label: "Couldn't save",
    icon: "M12 4l9 16H3zM12 10v4M12 17v.01",
    color: "text-pop",
  },
};

export default function SaveStatus() {
  const current = useSyncExternalStore(
    subscribe,
    () => status,
    () => "idle" as Status,
  );
  if (current === "idle") return null;
  const { label, icon, color } = view[current];

  return (
    <span className={`flex items-center gap-1.5 text-xs ${color}`}>
      {/* only failures are announced, or screen readers would talk nonstop */}
      <span role="status" className="sr-only">
        {current === "error" ? label : ""}
      </span>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={`shrink-0 ${current === "saving" ? "animate-spin motion-reduce:animate-none" : ""}`}
      >
        <path d={icon} />
      </svg>
      <span className="hidden whitespace-nowrap md:inline">{label}</span>
      {current === "error" && (
        <button type="button" onClick={() => retry()} className="underline">
          Retry
        </button>
      )}
    </span>
  );
}
