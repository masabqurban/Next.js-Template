/** Escapes special XML characters so interpolated text and URLs stay well-formed. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Returns the newest `updatedAt ?? publishedAt` timestamp across all items. */
export function latestModifiedDate(
  items: readonly { publishedAt: string; updatedAt?: string }[],
): string | undefined {
  let latest: string | undefined;
  let latestTime = -Infinity;

  for (const item of items) {
    const candidate = item.updatedAt ?? item.publishedAt;
    const time = Date.parse(candidate);
    if (!Number.isNaN(time) && time > latestTime) {
      latestTime = time;
      latest = candidate;
    }
  }

  return latest;
}
