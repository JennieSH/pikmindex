import type { CollectionState, Definition, PikminCollectionKey, PikminStatus } from "@/types";

const STORAGE_KEY = "pikmin-collection";
const CURRENT_VERSION = 1;

export function makeKey(categoryId: string, variantId: string, color: string): PikminCollectionKey {
  return `${categoryId}__${variantId}__${color}`;
}

export function parseKey(key: PikminCollectionKey): { categoryId: string; variantId: string; color: string } {
  const [categoryId, variantId, color] = key.split("__");
  return { categoryId, variantId, color };
}

export function loadCollection(): CollectionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyCollection();
    const parsed = JSON.parse(raw) as CollectionState;
    if (parsed.version !== CURRENT_VERSION) return createEmptyCollection();
    return parsed;
  } catch {
    return createEmptyCollection();
  }
}

export function saveCollection(state: CollectionState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getStatus(state: CollectionState, categoryId: string, variantId: string, color: string): PikminStatus {
  return state.data[makeKey(categoryId, variantId, color)] ?? { collected: false, isElite: false };
}

export function setStatus(
  state: CollectionState,
  categoryId: string,
  variantId: string,
  color: string,
  status: Partial<PikminStatus>,
): CollectionState {
  const key = makeKey(categoryId, variantId, color);
  const current = state.data[key] ?? { collected: false, isElite: false };
  return {
    ...state,
    data: {
      ...state.data,
      [key]: { ...current, ...status },
    },
  };
}

export function initCollectionFromDefinitions(definitions: Definition[]): CollectionState {
  const state = loadCollection();
  const data = { ...state.data };

  for (const def of definitions) {
    for (const variant of def.variants) {
      for (const color of def.availablePikminColors) {
        const key = makeKey(def.category.id, variant.id, color);
        if (!(key in data)) {
          data[key] = { collected: false, isElite: false };
        }
      }
    }
  }

  return { version: CURRENT_VERSION, data };
}

function createEmptyCollection(): CollectionState {
  return { version: CURRENT_VERSION, data: {} };
}
