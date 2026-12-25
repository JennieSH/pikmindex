import type { CollectionState, PikminStatus } from "@/types";

const APP_ID = "pikmindex";

/** Serialises only the entries the user has marked, so the file stays small. */
export function serializeBackup(state: CollectionState): string {
  const marked = Object.entries(state.data).filter(
    ([, s]) => s.collected || s.isElite,
  );
  return JSON.stringify(
    {
      app: APP_ID,
      version: state.version,
      exportedAt: new Date().toISOString(),
      data: Object.fromEntries(marked),
    },
    null,
    2,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Parses a backup file. Throws if it is not a valid backup for `version`. */
export function parseBackup(text: string, version: number): CollectionState {
  const json: unknown = JSON.parse(text);
  if (
    !isRecord(json) ||
    json.app !== APP_ID ||
    json.version !== version ||
    !isRecord(json.data)
  ) {
    throw new Error("Not a compatible backup file");
  }

  const data: Record<string, PikminStatus> = {};
  for (const [key, status] of Object.entries(json.data)) {
    if (
      key.split("__").length !== 3 ||
      !isRecord(status) ||
      typeof status.collected !== "boolean" ||
      typeof status.isElite !== "boolean"
    ) {
      throw new Error(`Invalid backup entry: ${key}`);
    }
    data[key] = { collected: status.collected, isElite: status.isElite };
  }
  return { version, data };
}

export function countCollected(state: CollectionState): number {
  return Object.values(state.data).filter((s) => s.collected).length;
}
