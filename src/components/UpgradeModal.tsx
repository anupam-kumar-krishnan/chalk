"use client";
import { useEffect, useRef, useState } from "react";

const perks = [
  ["Unlimited files", "No more 3-file limit."],
  ["Docs and diagrams", "Write and draw side by side."],
  ["Early access", "Try new features first."],
];

export default function UpgradeModal({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [soon, setSoon] = useState(false);

  // showModal gives focus trapping and Escape to close
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="upgrade-title"
      className="m-auto w-[min(92vw,26rem)] overflow-hidden rounded-2xl border border-line bg-panel p-0 text-paper shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="relative border-b border-line bg-linear-to-b from-pop/25 to-transparent px-6 pt-8 pb-6 text-center">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 h-8 w-8 rounded-lg text-xl text-mute hover:bg-line hover:text-paper"
        >
          ×
        </button>
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-pop text-ink shadow-lg shadow-pop/30">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z" />
          </svg>
        </span>
        <h2 id="upgrade-title" className="text-2xl font-bold">
          Upgrade to <span className="text-pop">Pro</span>
        </h2>
        <p className="mt-2 text-sm text-mute">
          You’ve used all your free files. Keep your ideas coming.
        </p>
      </div>

      <div className="px-6 py-5">
        <ul className="space-y-4">
          {perks.map(([title, about]) => (
            <li key={title} className="flex gap-3">
              <span
                aria-hidden
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pop/15 text-sm text-pop"
              >
                ✓
              </span>
              <span>
                <span className="block text-sm font-medium">{title}</span>
                <span className="block text-sm text-mute">{about}</span>
              </span>
            </li>
          ))}
        </ul>

        <button
          onClick={() => setSoon(true)}
          className="mt-6 w-full rounded-lg bg-pop py-3 text-sm font-bold text-ink hover:opacity-90"
        >
          Upgrade to Pro
        </button>
        <button
          onClick={onClose}
          className="mt-2 w-full rounded-lg py-2 text-sm text-mute hover:text-paper"
        >
          Maybe later
        </button>
        <p role="status" className="text-center text-xs text-mute">
          {soon && "Payments are coming soon."}
        </p>
      </div>
    </dialog>
  );
}
