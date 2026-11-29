"use client";

import { siteConfig } from "@/config/site";

import { inter } from "./fonts";
import "./globals.css";

/** Last-resort boundary for errors thrown in the root layout itself. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html
      lang={siteConfig.language}
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center font-sans">
        <h1 className="text-3xl font-bold tracking-tight">
          Something went wrong
        </h1>
        <p className="max-w-md text-muted">
          This is usually temporary. Please try again.
          {error.digest ? (
            <>
              {" "}
              If it keeps happening, contact support with reference{" "}
              <code className="font-mono text-foreground">{error.digest}</code>.
            </>
          ) : null}
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
