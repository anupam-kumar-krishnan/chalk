import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "₹0",
    note: "For trying Chalk out.",
    icon: "M4 20l1-4L16 5l3 3L8 19z",
    items: [
      "Up to 3 docs with side-by-side diagrams",
      "Manual canvas with nodes, arrows, icons and freehand",
      "Export to Markdown, PNG and JPG",
      "Shareable view-only links",
      "Unlimited chain syntax",
    ],
    cta: "Start a doc",
    href: "/login",
  },
  {
    name: "Pro",
    price: "₹99",
    oldPrice: "₹499",
    note: "For teams who design systems together.",
    icon: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
    items: [
      "Everything in Free",
      "Unlimited docs and workspaces",
      "AI diagram generation",
      "Full library of system design templates",
      "Real-time multiplayer editing with live cursors",
      "@mentions, notifications and editor permissions",
      "Priority access to new features",
    ],
    cta: "Join the waitlist",
    href: "#",
  },
];

function Gift() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="absolute top-6 right-6 size-16 rotate-6"
      aria-hidden="true"
    >
      <rect x="10" y="30" width="44" height="28" rx="4" fill="#ff4d6d" />
      <rect x="6" y="20" width="52" height="12" rx="3" fill="#ff758c" />
      <path d="M28 20h8v38h-8z" fill="#ffd166" />
      <path
        d="M32 20C24 4 10 8 17 17c3 3 9 3 15 3zm0 0C40 4 54 8 47 17c-3 3-9 3-15 3z"
        fill="none"
        stroke="#ffd166"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6">
      <h2 className="mb-16 text-3xl font-semibold tracking-tight md:text-5xl">
        Free to start
      </h2>
      <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
        {plans.map((p) => {
          const pro = p.name === "Pro";
          return (
            <div
              key={p.name}
              className={`relative flex flex-col rounded-3xl border bg-[#1f2026] p-7 ${pro ? "border-pop" : "border-white/10"}`}
            >
              {pro && (
                <>
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pop px-4 py-1 text-xs font-bold whitespace-nowrap text-[#16181d]">
                    New Year Discount, 80% off
                  </span>
                  <Gift />
                </>
              )}
              <span className="flex size-11 -rotate-6 items-center justify-center rounded-xl bg-pop text-[#16181d]">
                <svg
                  viewBox="0 0 24 24"
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={p.icon} />
                </svg>
              </span>
              <h3 className="mt-6 text-xl font-bold">{p.name}</h3>
              <p className="mt-1 text-sm text-[#9b9ca6]">{p.note}</p>
              <ul className="my-6 space-y-3 text-sm">
                {p.items.map((x) => (
                  <li key={x} className="flex items-start gap-3">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-pop/15 text-pop">
                      <svg
                        viewBox="0 0 24 24"
                        className="size-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                        aria-hidden="true"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-auto flex flex-wrap items-baseline gap-x-3 pt-6">
                <span className="text-4xl font-bold">
                  {p.price}
                  <span className="text-sm font-normal text-[#9b9ca6]">
                    {" "}
                    / month
                  </span>
                </span>
                {p.oldPrice && (
                  <del className="text-lg text-[#9b9ca6]">
                    <span className="sr-only">Regular price </span>
                    {p.oldPrice} / month
                  </del>
                )}
              </p>
              <Link
                href={p.href}
                className={`mt-5 block rounded-full py-3 text-center font-semibold text-[#16181d] transition hover:brightness-110 ${pro ? "bg-pop" : "bg-[#ece9e2]"}`}
              >
                {p.cta}
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
