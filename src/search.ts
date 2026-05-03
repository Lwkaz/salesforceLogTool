import { DebugLogSummary } from "./types";

const SEARCH_FIELDS: Array<keyof DebugLogSummary> = [
  "application",
  "location",
  "request",
  "status",
  "id"
];

export function formatSearchToken(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

export function searchLogs(logs: DebugLogSummary[], query: string): DebugLogSummary[] {
  const normalized = formatSearchToken(query);
  if (!normalized) {
    return logs;
  }

  return logs.filter((log) =>
    SEARCH_FIELDS.some((field) =>
      formatSearchToken(String(log[field])).includes(normalized)
    )
  );
}
