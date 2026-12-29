"use client";
import { useEffect, useState } from "react";

// widths vary so the rows don't look stamped out
const titles = ["w-48", "w-36", "w-56", "w-40", "w-52"];

export default function FileListSkeleton({ rows = 5 }: { rows?: number }) {
  // the space is held from the start; the grey shows only if loading is slow
  const [show, setShow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status">
      <span className="sr-only">Loading files…</span>
      <ul
        aria-hidden
        className={
          show ? "animate-pulse motion-reduce:animate-none" : "invisible"
        }
      >
        {Array.from({ length: rows }, (_, i) => (
          // same wrappers and spacing as FileRow
          <li key={i} className="border-b border-line">
            <div className="flex flex-wrap items-center gap-3 px-1 py-3">
              <span className="self-start pt-1.5 md:self-auto md:pt-0">
                <span className="block size-4 rounded bg-line" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1 md:flex-row md:items-center md:gap-3">
                <div className="flex w-full min-w-0 md:w-auto md:flex-1">
                  <div className="max-w-full py-1">
                    <div className="flex h-6 items-center">
                      <div
                        className={`h-4 max-w-full rounded bg-line ${titles[i % titles.length]}`}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex h-5 items-center max-md:-mr-13 max-md:self-end">
                  <div className="h-3.5 w-44 rounded bg-line" />
                </div>
              </div>
              <div className="self-start md:self-auto">
                <div className="h-6.5 w-10 rounded-md bg-line" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
