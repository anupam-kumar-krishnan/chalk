"use client";
import Link from "next/link";
import { ReactNode, useEffect, useRef } from "react";

const PLANS = [
  { feature: "Files", free: "3", pro: "Unlimited" },
  { feature: "Docs and diagrams", free: "✓", pro: "✓" },
  { feature: "Pro templates", free: "—", pro: "✓" },
  { feature: "AI text to diagram", free: "—", pro: "✓" },
  { feature: "Price", free: "₹0", pro: "₹99" },
];

// shown when no thumbnail is passed in: the two Pro templates as mini cards
const PREVIEWS = [
  {
    name: "API design",
    color: "text-blue-400",
    tilt: "-rotate-2",
    steps: ["Client", "Gateway", "Service"],
  },
  {
    name: "Low-level design",
    color: "text-purple-400",
    tilt: "rotate-2",
    steps: ["User", "Order", "Payment"],
  },
];

function Previews() {
  return (
    <>
      {PREVIEWS.map((p) => (
        <div
          key={p.name}
          className={`rounded-md border border-line bg-ink p-3 shadow-xl ${p.tilt}`}
        >
          <p className={`mb-2 text-xs font-bold ${p.color}`}>{p.name}</p>
          <div
            aria-hidden
            className={`flex items-center gap-1 text-[11px] ${p.color}`}
          >
            {p.steps.map((step, i) => (
              <span key={step} className="flex flex-1 items-center gap-1">
                {i > 0 && <span className="text-mute">→</span>}
                <span className="flex-1 rounded border border-current/50 py-2 text-center">
                  {step}
                </span>
              </span>
            ))}
          </div>
        </div>
      ))}
      <p className="text-center text-sm text-mute">Both unlock with Pro</p>
    </>
  );
}

export default function UpgradeModal({
  template,
  art,
  onClose,
}: {
  template?: string;
  art?: ReactNode; // the card's thumbnail drawing
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  // showModal gives focus trapping and closing with Escape
  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby="upgrade-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-md border border-line bg-ink p-0 text-paper backdrop:bg-black/70"
    >
      <div className="grid sm:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-center gap-4 border-b border-line bg-panel bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] bg-size-[20px_20px] p-5 sm:border-r sm:border-b-0">
          {art ? (
            <>
              <svg
                viewBox="0 0 320 190"
                fill="none"
                aria-hidden
                className="w-full -rotate-2 rounded-md border border-line bg-ink text-paper shadow-xl"
              >
                {art}
              </svg>
              <p className="text-center text-sm text-mute">{template}</p>
            </>
          ) : (
            <Previews />
          )}
        </div>

        <div className="p-6">
          <h2 id="upgrade-title" className="text-xl font-bold">
            This one is on Pro
          </h2>
          <p className="mt-1 text-sm text-mute">
            Here’s what changes when you switch.
          </p>

          <table className="mt-5 w-full text-sm">
            <thead>
              <tr className="text-mute">
                <th className="pb-2 text-left font-normal">
                  <span className="sr-only">Feature</span>
                </th>
                <th className="pb-2 font-normal">Free</th>
                <th className="pb-2 font-bold text-pop">Pro</th>
              </tr>
            </thead>
            <tbody>
              {PLANS.map((row) => (
                <tr key={row.feature} className="border-t border-line">
                  <th scope="row" className="py-2.5 text-left font-normal">
                    {row.feature}
                  </th>
                  <td className="text-center text-mute">{row.free}</td>
                  <td className="text-center font-medium">{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 flex items-center justify-between gap-3 text-sm">
            <button
              type="button"
              onClick={onClose}
              className="text-mute underline hover:text-paper"
            >
              Not now
            </button>
            <Link
              href="/pricing"
              className="rounded-md bg-pop px-5 py-2.5 font-medium text-ink hover:opacity-90"
            >
              Proceed to pay ₹99 →
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
