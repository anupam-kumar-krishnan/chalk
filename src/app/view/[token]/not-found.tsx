import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Link
        href="/"
        aria-label="Chalk home"
        className="mb-12 flex items-center gap-3 text-2xl font-bold text-paper"
      >
        <svg
          className="size-9 shrink-0"
          aria-hidden="true"
          fill="#FF4D6D"
          viewBox="0 0 512 512"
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
      </Link>
      <svg
        viewBox="0 0 320 90"
        className="w-full max-w-sm"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <g className="stroke-paper">
          <rect x="4" y="22" width="80" height="46" rx="10" />
          <rect x="236" y="22" width="80" height="46" rx="10" />
          <path d="M31 39h26M31 51h18M263 39h26M263 51h18" />
        </g>
        <g className="stroke-pop">
          <path d="M92 45h44M184 45h44" strokeDasharray="6 8" />
          <path d="M150 34l20 22M170 34l-20 22" strokeWidth="3" />
        </g>
      </svg>

      <h1 className="mt-10 text-3xl font-bold text-paper">
        This link is switched off
      </h1>
      <p className="mt-3 max-w-sm text-mute">
        The file may no longer be shared, or the address is wrong. Ask the owner
        for a new link.
      </p>

      <Link
        href="/"
        className="mt-8 rounded-lg bg-pop px-5 py-2.5 text-sm font-bold text-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pop"
      >
        Go to Chalk
      </Link>
    </main>
  );
}
