"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { createAuthClient } from "better-auth/react";
import Hero from "@/app/landing/Hero";
import UrlBoard from "@/app/landing/UrlBoard";
import TemplateShowcase from "@/app/landing/TemplateShowcase";
import Bento from "@/app/landing/Bento";

const authClient = createAuthClient();

const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });
const head = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-head",
});

const css = `
h1,h2,h3 { font-family:Satoshi,sans-serif; }
html { scroll-behavior:smooth; }
body { background:#16181d; color:#ece9e2; }
:focus-visible { outline:2px solid #8ecdf7; outline-offset:3px; }
@media (prefers-reduced-motion:reduce){ html{scroll-behavior:auto} }
@keyframes swing{0%,100%{rotate:-5deg}50%{rotate:35deg}}
.swing{transform-origin:50% 100%;animation:swing 1.6s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.swing{animation:none;rotate:20deg}}
@keyframes flow{to{stroke-dashoffset:-14}}
@keyframes grow{0%{transform:scaleX(0)}30%,90%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@keyframes type{0%{width:0}50%,90%{width:16ch}100%{width:0}}
@keyframes pop{0%,10%{opacity:0;transform:translateY(8px)}35%,90%{opacity:1;transform:none}100%{opacity:0}}
@keyframes float{50%{transform:translateY(-6px);filter:drop-shadow(0 6px 6px #8ecdf766)}}
.flow{stroke-dasharray:8 6;animation:flow .8s linear infinite}
.grow{transform-origin:left;animation:grow 4s ease infinite}
.type{display:inline-block;overflow:hidden;white-space:nowrap;vertical-align:bottom;width:16ch;animation:type 5s steps(16) infinite}
.pop{animation:pop 5s ease infinite both}
.float{animation:none}
@media(prefers-reduced-motion:reduce){.flow,.grow,.type,.pop,.float{animation:none}}
.board-cta{display:grid;grid-template-columns:1.1fr 1fr;text-align:left;border:1px solid #ffffff1a;border-radius:1.25rem;overflow:hidden;background:radial-gradient(#ffffff1f 1px,transparent 1px) 0 0/22px 22px,#1f2026}
.paper{color:#ece9e2;padding:clamp(1.5rem,5vw,4rem)}
.board-cta .paper h2{margin:0 0 1rem}
.paper code{display:block;margin-bottom:2rem;font-size:14px;color:#9b9ca6}
.paper code mark{background:#ff4d6d33;color:#ece9e2;padding:.25rem .5rem}
.drawn{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2.5rem 1.5rem}
.drawn span{width:min(100%,13rem);padding:.7rem;text-align:center;border:1px solid #ffffff40;border-radius:.6rem;background:#16181d;color:#ece9e2}
.drawn i{position:relative;width:1px;height:3rem;background:#ffffff40}
.drawn i::after{content:"";position:absolute;left:-3px;top:0;width:7px;height:7px;border-radius:50%;background:#ff4d6d;animation:signal 2.4s ease-in-out infinite}
.drawn i~i::after{animation-delay:1.2s}
@keyframes signal{0%{top:0;opacity:0}15%,40%{opacity:1}50%,100%{top:calc(100% - 7px);opacity:0}}
@media(max-width:760px){.board-cta{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.drawn i::after{display:none}}
.journey{display:grid;grid-template-columns:1fr 1.2fr;gap:2rem}
.journey button{display:block;width:100%;text-align:left;font:inherit;color:#9b9ca6;background:none;border:0;border-left:2px solid #ffffff1a;padding:1.25rem 1.5rem;cursor:pointer}
.journey button b{display:block;font-size:1.25rem;color:#ece9e2}
.journey button[aria-current=step]{border-color:#ff4d6d;background:#1f2026}
.stage4{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:30rem;padding:1.5rem;border:1px solid #ffffff1a;border-radius:1.25rem;background:radial-gradient(#ffffff1f 1px,transparent 1px) 0 0/22px 22px,#1f2026}
.stage4>*{transition:opacity .5s,transform .5s}
.stage4 code{padding:.6rem .9rem;border-radius:.5rem;background:#16181d;color:#8ecdf7;font-size:13px;margin-bottom:1.5rem}
.stage4 span{width:min(100%,13rem);padding:.55rem;text-align:center;border:1px solid #ffffff40;border-radius:.6rem;background:#16181d}
.stage4 i{width:1px;height:1.5rem;background:#9b9ca6}
.stage4 h4{font-size:1.4rem;margin-bottom:1rem}
.stage4 .n,.stage4 .x,.stage4 h4{opacity:0;transform:translateY(10px)}
[data-s="1"] code{transform:translateY(7rem) scale(1.1)}
[data-s="2"] .n,[data-s="3"] .n,[data-s="3"] .x,[data-s="4"] .n,[data-s="4"] .x,[data-s="4"] h4{opacity:1;transform:none}
[data-s="3"] .sel{outline:2px solid #8ecdf7;outline-offset:4px}
[data-s="4"] code{opacity:0}
@media(max-width:760px){.journey{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.stage4>*{transition:none}}
 .page-root { font-family:var(--font-body),sans-serif; }
.hero-top{position:relative}
.crew{display:none;position:absolute;inset:0;pointer-events:none;text-align:left}
.crew .m{position:absolute;width:220px;height:100px}
.crew .c1{--k:#ffffff;left:0;top:0;display:flex;align-items:flex-start;padding-top:30px}
.crew .c2{--k:#ffffff;right:0;top:0}
.crew .c3{--k:#ffffff;left:0;bottom:1rem}
.crew .c4{--k:#ffffff;right:0;bottom:1rem;display:flex;align-items:flex-start;padding-top:30px}
.crew .typed{display:inline-block;overflow:hidden;white-space:nowrap;width:16ch;font:14px/1.6 ui-monospace,monospace;color:var(--k);animation:typing16 7s linear infinite}
.crew .c4 .typed{width:15ch;animation-name:typing15;animation-delay:1.5s}
.crew .ink{overflow:visible}
.crew .ink path{fill:none;stroke:var(--k);stroke-width:2;stroke-linecap:round;stroke-dasharray:1 1;animation:ink 7s linear infinite both}
.crew .ink text{fill:var(--k);font-size:14px;text-anchor:middle}
.crew .cur{display:flex;white-space:nowrap}
.crew .cur svg{width:16px;flex:none}
.crew .cur path{fill:var(--k);stroke:none;animation:none;stroke-dasharray:none}
.crew .cur b{margin-top:12px;padding:0 .5rem;border-radius:99px;background:var(--k);color:#16181d;font-size:12px}
.crew .ink+.cur{position:absolute;left:0;top:0;offset-rotate:0deg;offset-anchor:0 0;offset-distance:100%;animation:follow 7s linear infinite both}
.crew .c2 .cur{offset-path:path("M20 25H170V75H20V27")}
.crew .c3 .cur{offset-path:path("M110 20C185 18 210 45 180 68C145 92 40 88 22 62C5 35 60 16 130 24");animation-delay:2s}
.crew .c3 .ink path{animation-delay:2s}
@keyframes ink{0%{stroke-dashoffset:1;opacity:1}55%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
@keyframes follow{0%{offset-distance:0%}55%,100%{offset-distance:100%}}
@keyframes typing16{0%{width:0}55%,92%{width:16ch}100%{width:0}}
@keyframes typing15{0%{width:0}55%,92%{width:15ch}100%{width:0}}
@media(min-width:1150px){.crew{display:block}.hero-top{padding-top:7rem}}
@media(prefers-reduced-motion:reduce){.crew *{animation:none!important}}
`;

const steps = [
  ["Prompt", "Describe a system in plain words, or write one chain per line."],
  [
    "AI draft",
    "Chalk turns it into boxes and arrows. Repeated names stay one box.",
  ],
  [
    "Your edits",
    "Drag, rename, add icons, redraw arrows. Undo and redo cover every change.",
  ],
  [
    "Shared doc",
    "The diagram lives inside the doc that explains it, so they never drift apart.",
  ],
];

function Journey() {
  const [s, setS] = useState(1);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setS((v) => (v % 4) + 1), 4000);
    return () => clearInterval(id);
  }, [auto]);
  return (
    <div className="journey">
      <div>
        {steps.map(([t, d], i) => (
          <button
            key={t}
            aria-current={s === i + 1 ? "step" : undefined}
            onClick={() => {
              setS(i + 1);
              setAuto(false);
            }}
          >
            <b>
              {i + 1}. {t}
            </b>
            {d}
          </button>
        ))}
      </div>
      <div className="stage4" data-s={s} aria-hidden="true">
        <h4>Checkout service</h4>
        <code>Customer -&gt; Web app -&gt; Orders API</code>
        <span className="n">Customer</span>
        <i className="n"></i>
        <span className="n">Web app</span>
        <i className="n"></i>
        <span className="n sel">Orders API</span>
        <i className="x"></i>
        <span className="x">Payments</span>
      </div>
    </div>
  );
}

const faqs = [
  [
    "What is Chalk?",
    "A workspace where docs and diagrams sit side by side, so you can explain a system and draw it in one place.",
  ],
  [
    "Do I need AI to make a diagram?",
    "No. Write chains like A -> B, or draw by hand, then drag, rename and redraw anything.",
  ],
  [
    "Is Chalk free?",
    "Yes. The Free plan includes up to 3 docs, manual drawing and exports. Pro adds AI diagrams and unlimited docs, and you can join its waitlist.",
  ],
  [
    "Can I share my work?",
    "Yes. Share view-only links for free, or export to Markdown, PNG or JPG. Editor permissions and live editing come with Pro.",
  ],
  [
    "How do private notes work?",
    "Make a note private to lock it with a 4-digit PIN. Forgot it? Sign in again and reset it.",
  ],
];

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

const wrap = "mx-auto max-w-6xl px-6";
const h2 = "mb-16 text-3xl font-semibold tracking-tight md:text-5xl";
const primary =
  "inline-block rounded-full bg-[#ff4d6d] px-6 py-3 font-semibold text-[#16181d] transition hover:brightness-110";

export default function Page() {
  const { data: session, isPending } = authClient.useSession();
  return (
    <div className={`${body.variable} ${head.variable} antialiased page-root`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <header className="sticky top-3 z-10 px-3">
        <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/10 bg-[#16181d]/80 py-2 pl-6 pr-2 backdrop-blur">
          <a href="#" className="flex items-center gap-2 text-lg font-bold">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 512 512"
              fill="#FF4D6D"
              className="size-5 shrink-0"
              aria-hidden="true"
            >
              <path d="M358.315,177.296L144.327,391.284c-11.609,11.609-11.609,30.497,0,42.106c10.407,10.407,26.662,11.477,38.281,3.224 l217.513-217.513L358.315,177.296z" />
              <path d="M120.715,457.001c-12.985-12.985-19.115-30.264-18.408-47.309c-17.045,0.708-34.324-5.423-47.31-18.409 c-7.435-7.435-12.61-16.283-15.556-25.685l-12.837,47.647l72.147,72.147l47.647-12.837 C136.999,469.611,128.151,464.437,120.715,457.001z" />
              <polygon points="16.583,450.447 0,512 61.552,495.417" />
              <rect
                x="361.415"
                y="30.605"
                transform="matrix(0.7071 -0.7071 0.7071 0.7071 29.1061 311.9788)"
                width="59.458"
                height="180.5"
              />
              <path d="M292.898,111.879L75.385,329.392c-8.253,11.619-7.184,27.873,3.224,38.281c11.609,11.609,30.497,11.609,42.106,0 l213.988-213.988L292.898,111.879z" />
              <path d="M500.698,63.952l-52.65-52.65c-15.07-15.07-39.502-15.07-54.573,0l-11.313,11.313l107.223,107.223l11.313-11.313 C515.768,103.455,515.768,79.023,500.698,63.952z" />
            </svg>
            Chalk
          </a>
          <div className="hidden gap-7 text-sm text-[#9b9ca6] md:flex">
            {[
              ["How it works", "how-it-works"],
              ["Features", "features"],
              ["Templates", "templates"],
              ["Pricing", "pricing"],
              ["FAQ", "faq"],
            ].map(([l, id]) => (
              <a key={id} href={`#${id}`} className="hover:text-[#ece9e2]">
                {l}
              </a>
            ))}
          </div>
          <Link
            href={session ? "/dashboard" : "/login"}
            className={`rounded-full bg-pop px-4 py-2 text-sm font-semibold text-[#16181d] ${isPending ? "invisible" : ""}`}
          >
            {session ? "Open Dashboard" : "Log in"}
          </Link>
        </nav>
      </header>
      <main className="[&>section+section]:border-t [&>section+section]:border-white/10 [&>section]:scroll-mt-24 [&>section]:py-24 md:[&>section]:py-36">
        <section className={`${wrap} pt-24! md:pt-8!`}>
          <Hero href={session ? "/dashboard" : "/login"} />
          <section className={`${wrap} pt-16! md:pt-28!`}>
            <UrlBoard />
          </section>
        </section>
        <section id="how-it-works" className={wrap}>
          <h2 className={h2}>From a sentence to a shared diagram</h2>
          <Journey />
        </section>
        <section id="features" className={wrap}>
          <h2 className={h2}>Built for writing about systems</h2>
          <Bento />
        </section>
        <section id="templates" className={wrap}>
          <h2 className={h2}>Start from a template</h2>
          <TemplateShowcase href={session ? "/dashboard" : "/login"} />
        </section>
        <section id="pricing" className={wrap}>
          <h2 className={h2}>Free to start</h2>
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
                      <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-pop px-4 py-1 text-xs font-bold text-[#16181d]">
                        New Year Discount, 80% off
                      </span>
                      <svg
                        viewBox="0 0 64 64"
                        className="absolute -top-10 -right-4 size-20 md:-right-6 swing"
                        aria-hidden="true"
                      >
                        <rect
                          x="10"
                          y="30"
                          width="44"
                          height="28"
                          rx="4"
                          fill="#ff4d6d"
                        />
                        <rect
                          x="6"
                          y="20"
                          width="52"
                          height="12"
                          rx="3"
                          fill="#ff758c"
                        />
                        <path d="M28 20h8v38h-8z" fill="#ffd166" />
                        <path
                          d="M32 20C24 4 10 8 17 17c3 3 9 3 15 3zm0 0C40 4 54 8 47 17c-3 3-9 3-15 3z"
                          fill="none"
                          stroke="#ffd166"
                          strokeWidth="4"
                          strokeLinejoin="round"
                        />
                      </svg>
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
        <section id="faq" className="mx-auto max-w-6xl px-6">
          <h2 className={h2}>Questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q} className="group border-b border-white/10 py-5">
              <summary className="flex cursor-pointer list-none justify-between text-lg">
                {q}
                <span className="transition group-open:rotate-45">+</span>
              </summary>
              <p className="pt-3 text-[#9b9ca6]">{a}</p>
            </details>
          ))}
        </section>
        <section className={`${wrap} text-center`}>
          <div className="board-cta">
            <div className="paper">
              <h2 className={h2}>
                Your next{" "}
                <span className="whitespace-nowrap text-pop">design doc</span>,
                drawn as you <span className="text-pop">write it</span>.
              </h2>
              <code>
                <mark>Idea -&gt; Design doc -&gt; Your team</mark>
              </code>
              <Link href="/login" className={primary}>
                Start a doc
              </Link>
            </div>
            <div className="drawn" aria-hidden="true">
              <span>Idea</span>
              <i></i>
              <span>Design doc</span>
              <i></i>
              <span>Your team</span>
            </div>
          </div>
        </section>
      </main>
      <footer className="overflow-hidden border-t border-white/10">
        <div
          className={`${wrap} flex justify-between py-8 text-sm text-[#9b9ca6]`}
        >
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-[#ece9e2]">Chalk</span>
            <span>Turn a rough idea into a clear system architecture</span>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-3">
            {[
              ["How it works", "#how-it-works"],
              ["Features", "#features"],
              ["Templates", "#templates"],
              ["Pricing", "#pricing"],
              ["FAQ", "#faq"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="hover:text-[#ece9e2]">
                {label}
              </a>
            ))}
          </nav>
        </div>
        <div className={wrap}>
          <div className="flex justify-between gap-4 border-t border-white/10 pt-8 pb-10 py-6 text-sm text-[#9b9ca6] md:px-10">
            <span>© 2026 Chalk</span>
            <span>
              Crafted by{" "}
              <Link href="https://anupam-k-krishnan.vercel.app/">Anupam</Link>
            </span>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="mb-[-0.155em] select-none whitespace-nowrap bg-linear-to-b from-[#30333d] from-15% to-[#181a20] to-90% bg-clip-text text-center font-(family-name:--font-head) text-[23vw] font-extrabold leading-none tracking-tight text-transparent"
        >
          CHALK
        </div>
      </footer>
    </div>
  );
}
