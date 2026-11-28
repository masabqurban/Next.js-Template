"use client";

import { ErrorView } from "@/components/layout/error-view";

/** Route-level error boundary inside `(site)` layout's `<main id="main">`. */
export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorView error={error} reset={reset} />;
}
