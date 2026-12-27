import Link from "next/link";

// Numbers are pixels on the 2400x1260 mockup. On desktop 1cqw = 24 of them.
const css = `
.ch-wrap{container-type:inline-size;max-width:1200px;margin:0 auto;font-family:Satoshi,var(--font-body),sans-serif;color:#edeef2}
.ch{padding:3rem 1.5rem 0}
.ch h1{font-family:inherit;font-size:clamp(2.5rem,12.5vw,6rem);line-height:1.06;letter-spacing:-.025em;font-weight:700;margin:1.5rem 0}
.ch h1 span{display:block;white-space:nowrap}
.ch h1 em{font-style:normal;color:#ff4d6d}
.ch-sub{color:#9497a3;font-size:clamp(1.05rem,4.5vw,1.4rem);line-height:1.43;max-width:28rem}
.ch-sub br{display:none}
.ch-cta{display:flex;flex-wrap:wrap;align-items:center;gap:1.5rem;margin-top:2rem}
.ch-btn{display:flex;align-items:center;justify-content:center;border-radius:99px;background:#ff4d6d;color:#16181d;font-weight:700;padding:.9rem 2rem;transition:filter .2s}
.ch-btn:hover{filter:brightness(1.1)}
.ch-how{color:#9497a3}
.ch-how:hover{color:#edeef2}
.ch-art{container-type:inline-size;margin-top:3rem}
.ch-tags{display:flex;flex-wrap:wrap;justify-content:center;gap:.9rem .6rem;margin-bottom:2rem}
.ch-tag{rotate:var(--r);font-size:max(2.284cqw,13px)}
.ch-tag span{display:flex;align-items:center;gap:.72em;white-space:nowrap;padding:.8em 1.07em;border:1px solid #ffffff1c;border-radius:.8em;background:#202127;box-shadow:0 .6em 1.4em #0005;animation:ch-float var(--t) ease-in-out var(--d) infinite alternate}
.ch-tag i{width:1em;height:1em;border-radius:.25em;background:var(--c)}
@keyframes ch-float{from{transform:translateY(-.25em)}to{transform:translateY(.35em)}}
.ch-card{display:block;width:100%;height:auto;filter:drop-shadow(0 20px 40px #0008)}
.ch-pill{position:relative;display:inline-flex;align-items:center;gap:.6em;overflow:hidden;isolation:isolate;white-space:nowrap;padding:.6em 1.2em;border:1px solid #ffffff1c;border-radius:99px;background:#202127;font-size:.95rem}
.ch-pill i{width:.5em;height:.5em;border-radius:50%;background:#ff4d6d}
@media(min-width:1024px){
  .ch{position:relative;height:55cqw;padding:0;overflow:hidden}
  .ch>.ch-copy>*{position:absolute;left:3cqw;margin:0}
  .ch .ch-pill{top:7cqw;font-size:1.25cqw}
  .ch h1{top:12.4cqw;font-size:6.1cqw}
  .ch-sub{top:27.5cqw;font-size:1.92cqw;max-width:none;white-space:nowrap}
  .ch-sub br{display:inline}
  .ch-cta{top:41.67cqw;gap:1.55cqw;font-size:1.55cqw}
  .ch-btn{width:14.9cqw;height:4.8cqw;padding:0;font-size:1.6cqw}
  .ch-art{position:absolute;left:48.5cqw;top:0;width:50cqw;height:52.5cqw;margin:0}
  .ch-tags{display:contents}
  .ch-tag{position:absolute;left:var(--x);top:var(--y);translate:-50% -50%;font-size:2.284cqw}
  .ch-card{position:absolute;left:0;bottom:0}
}
@media(prefers-reduced-motion:reduce){.ch-tag span{animation:none}}
`;

// label, colour, centre x, centre y, tilt
const tags = [
  ["Text to diagram", "#ff4d6d", 1433, 121, -5],
  ["System design", "#60a5fa", 1829, 102, 3],
  ["Notes", "#facc15", 2173, 137, 7],
  ["Export doc to Markdown", "#a78bfa", 1548, 249, 4],
  ["Export canvas to PNG or JPG", "#4ade80", 2056, 257, -4],
  ["Sign-up flow", "#4ade80", 1451, 377, -4],
  ["Parking lot classes", "#a78bfa", 2005, 382, 5],
] as const;

// title, description, x, y, width, colour, fill, icon
const nodes = [
  [
    "Mobile Client",
    "User placing food order",
    1569,
    602,
    311,
    "#60a5fa",
    "#2c3e58",
    "M8 3h10v20H8zM11 19h4",
  ],
  [
    "API Gateway",
    "Routes and authenticates request",
    1569,
    779,
    311,
    "#facc15",
    "#524a1f",
    "M13 4v10M13 14l-7 8M13 14l7 8",
  ],
  [
    "Order Service",
    "Manages order lifecycle",
    1569,
    954,
    311,
    "#facc15",
    "#524a1f",
    "M7 8l-5 5 5 5M19 8l5 5-5 5M15 5l-4 16",
  ],
  [
    "Payment Service",
    "Processes card transactions",
    1377,
    1131,
    311,
    "#ff4d6d",
    "#522833",
    "M2 5h22v16H2zM2 11h22",
  ],
  [
    "Database",
    "Stores order and user data",
    1761,
    1131,
    311,
    "#4ade80",
    "#264c3a",
    "M4 6c0-5 18-5 18 0s-18 5-18 0v14c0 5 18 5 18 0V6M4 13c0 5 18 5 18 0",
  ],
] as const;

export default function Hero({ href }: { href: string }) {
  return (
    <section className="py-0!">
      <link
        rel="stylesheet"
        href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"
        precedence="default"
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="ch-wrap">
        <div className="ch">
          <div className="ch-copy">
            <span className="ch-pill">
              <i />
              AI diagrams inside your docs
            </span>

            <h1>
              <span>Write it down.</span>
              <span>
                Draw it <em>out.</em>
              </span>
            </h1>

            <p className="ch-sub">
              Docs and diagrams side by side. Describe a <br />
              system and AI draws it for you.
            </p>

            <div className="ch-cta">
              <Link href={href} className="ch-btn">
                Start a doc
              </Link>
              <a href="#how" className="ch-how">
                See how it works
              </a>
            </div>
          </div>

          <div className="ch-art" aria-hidden="true">
            <div className="ch-tags">
              {tags.map(([label, c, x, y, r], i) => (
                <div
                  key={label}
                  className="ch-tag"
                  style={
                    {
                      "--c": c,
                      "--r": `${r}deg`,
                      "--x": `${(x - 1112) / 12.28}%`,
                      "--y": `${y / 12.6}%`,
                      "--t": `${2.6 + (i % 3) * 0.6}s`,
                      "--d": `${i * -0.7}s`,
                    } as React.CSSProperties
                  }
                >
                  <span>
                    <i />
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <svg className="ch-card" viewBox="1112 464 1228 800">
              <defs>
                <pattern
                  id="ch-dots"
                  x="1103"
                  y="553"
                  width="60"
                  height="60"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="30" cy="30" r="2" fill="#ffffff26" />
                </pattern>
                <marker
                  id="ch-tip"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto"
                >
                  <path
                    d="M1 1l8 4-8 4"
                    fill="none"
                    stroke="#9497a3"
                    strokeWidth="1.5"
                  />
                </marker>
              </defs>
              <path
                d="M1155 465H2296q42 0 42 42v711q0 42-42 42H1155q-42 0-42-42V507q0-42 42-42Z"
                fill="#1d1e24"
                stroke="#ffffff24"
                strokeWidth="2"
              />
              <rect
                x="1114"
                y="563"
                width="1223"
                height="697"
                fill="url(#ch-dots)"
              />
              <path d="M1113 563h1225" stroke="#ffffff24" strokeWidth="2" />
              <rect
                x="1703"
                y="487"
                width="146"
                height="54"
                rx="27"
                fill="#edeef2"
              />
              <g fontSize="26" fill="#9497a3">
                <text x="1150" y="523">
                  Food delivery API
                </text>
                <text
                  x="1776"
                  y="523"
                  textAnchor="middle"
                  fill="#16181d"
                  fontWeight="500"
                >
                  Diagram
                </text>
                <text x="2301" y="523" textAnchor="end" fill="#4ade80">
                  2 editing
                </text>
              </g>
              {[
                "M1724 688v86",
                "M1724 865v86",
                "M1675 1042l-93 86",
                "M1773 1042l94 86",
              ].map((d) => (
                <path
                  key={d}
                  d={d}
                  stroke="#9497a3"
                  strokeWidth="2"
                  markerEnd="url(#ch-tip)"
                />
              ))}
              <g fontSize="15" fill="#edeef2">
                <text x="1732" y="737">
                  POST /orders
                </text>
                <text x="1732" y="914">
                  forward request
                </text>
                <text x="1647" y="1091">
                  charge()
                </text>
                <text x="1842" y="1090">
                  save order
                </text>
              </g>
              {nodes.map(([title, desc, x, y, w, color, fill, icon]) => (
                <g key={title} transform={`translate(${x} ${y})`}>
                  <rect
                    width={w}
                    height="85"
                    rx="9"
                    fill={fill}
                    stroke={color}
                    strokeWidth="2"
                  />
                  <rect
                    x="17"
                    y="18"
                    width="50"
                    height="50"
                    rx="12"
                    fill={color}
                    opacity=".22"
                  />
                  <path
                    d={icon}
                    transform="translate(29 30)"
                    fill="none"
                    stroke={color}
                    strokeWidth="2.2"
                  />
                  <text x="83" y="37" fontSize="19" fill={color}>
                    {title}
                  </text>
                  <text x="83" y="63" fontSize="14" fill="#edeef2">
                    {desc}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
