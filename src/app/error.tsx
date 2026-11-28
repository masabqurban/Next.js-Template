"use client";

import { ErrorView } from "@/components/layout/error-view";

/** Route-level error boundary. Errors are also reported via `instrumentation.ts`. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorView error={error} reset={reset} as="main" />;
}
