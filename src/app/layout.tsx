import type { Metadata } from "next";
import "./globals.css";
import type { ReactNode } from "react";
import Providers from "@/components/Providers";
import { Toaster } from "react-hot-toast";

import localFont from "next/font/local";

const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
});

const title = "Chalk - docs and diagrams in one place";
const description = "Write docs, sketch diagrams, let AI draw the first draft.";

export const metadata: Metadata = {
  metadataBase: new URL("https://chalk-mocha.vercel.app"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Chalk",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={satoshi.variable}>
      <head>
        {/* <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400&display=swap"
        /> */}
      </head>
      <body>
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#18181b",
                color: "#f4f4f5",
                border: "1px solid rgba(255,255,255,0.12)",
              },
              success: {
                iconTheme: { primary: "#66D34C", secondary: "#18181b" },
              },
              error: {
                iconTheme: { primary: "#F25250", secondary: "#18181b" },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
