import "./App.css";

import { CategoryNav } from "@/components/FloatingButton/CategoryNav";
import { ScrollToTop } from "@/components/FloatingButton/ScrollToTop";
import { BackupControls } from "@/components/BackupControls";
import { Footer } from "@/components/Footer";
import { CategorySection } from "@/components/Pikmin/CategorySection";
import {
  getStatus,
  initCollectionFromDefinitions,
  loadCollection,
  saveCollection,
  setStatus,
} from "@/utils/collection";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { CollectionState, DecorData, Definition } from "@/types";

const PIKMIN_COLORS = [
  "red",
  "yellow",
  "blue",
  "white",
  "purple",
  "rock",
  "winged",
  "ice",
] as const;

const COLOR_DOT: Record<string, string> = {
  red: "bg-red",
  yellow: "bg-yellow",
  blue: "bg-blue",
  white: "bg-pikmin-white",
  purple: "bg-purple",
  rock: "bg-rock",
  winged: "bg-pink",
  ice: "bg-ice",
};

function filterDefinitions(
  definitions: Definition[],
  query: string,
  selectedColors: Set<string>,
): Definition[] {
  const defs =
    selectedColors.size > 0
      ? definitions
          .map((def) => ({
            ...def,
            availablePikminColors: def.availablePikminColors.filter((c) =>
              selectedColors.has(c),
            ),
          }))
          .filter((def) => def.availablePikminColors.length > 0)
      : definitions;

  if (!query.trim()) return defs;
  const q = query.toLowerCase();
  return defs.reduce<Definition[]>((acc, def) => {
    const catMatch =
      def.category.mandarinDisplayName.toLowerCase().includes(q) ||
      def.category.displayName.toLowerCase().includes(q);
    if (catMatch) {
      acc.push(def);
    } else {
      const matched = def.variants.filter(
        (v) =>
          v.mandarinDisplayName.toLowerCase().includes(q) ||
          v.displayName.toLowerCase().includes(q),
      );
      if (matched.length > 0) acc.push({ ...def, variants: matched });
    }
    return acc;
  }, []);
}

function App() {
  const [data, setData] = useState<DecorData | null>(null);
  const [query, setQuery] = useState("");
  const [selectedColors, setSelectedColors] = useState<Set<string>>(new Set());
  const [collection, setCollection] = useState<CollectionState>(() =>
    loadCollection(),
  );

  function toggleColor(color: string) {
    setSelectedColors((prev) => {
      const next = new Set(prev);
      if (next.has(color)) next.delete(color);
      else next.add(color);
      return next;
    });
  }

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/decor.json`)
      .then((r) => r.json())
      .then((json: DecorData) => {
        setData(json);
        const state = initCollectionFromDefinitions(json.definitions);
        saveCollection(state);
        setCollection(state);
      });
  }, []);

  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveCollection(collection), 500);
    return () => clearTimeout(saveTimer.current);
  }, [collection]);

  const handleToggle = useCallback(
    (
      categoryId: string,
      variantId: string,
      color: string,
      field: "collected" | "isElite",
    ) => {
      setCollection((prev) => {
        const current = getStatus(prev, categoryId, variantId, color);
        const update: Partial<{ collected: boolean; isElite: boolean }> =
          field === "collected" && current.collected
            ? { collected: false, isElite: false }
            : { [field]: !current[field] };
        return setStatus(prev, categoryId, variantId, color, update);
      });
    },
    [],
  );

  const totalProgress = useMemo(() => {
    if (!data) return { total: 0, collected: 0, elite: 0 };
    let total = 0,
      collected = 0,
      elite = 0;
    for (const def of data.definitions) {
      for (const variant of def.variants) {
        for (const color of def.availablePikminColors) {
          if (!(color in variant.imageUrls)) continue;
          total++;
          const s = getStatus(collection, def.category.id, variant.id, color);
          if (s.collected) collected++;
          if (s.isElite) elite++;
        }
      }
    }
    return { total, collected, elite };
  }, [data, collection]);

  const filtered = useMemo(
    () =>
      data ? filterDefinitions(data.definitions, query, selectedColors) : [],
    [data, query, selectedColors],
  );

  return (
    <div className="min-h-screen bg-cream-50 text-text-primary">
      <header className="bg-linear-to-br from-green-500 to-green-700 px-6 py-5 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-green-50 tracking-wide">
            Pikmin Decor Dex
          </h1>
          <p className="text-green-400 text-sm mt-0.5">飾品皮克敏收藏</p>
        </div>
        {data && (
          <div className="flex flex-col items-end shrink-0">
            <p className="text-green-50 text-sm font-medium tabular-nums">
              {totalProgress.collected} / {totalProgress.total}
            </p>
            {totalProgress.elite > 0 && (
              <p className="text-yellow-300 text-xs tabular-nums mt-0.5">
                ★ {totalProgress.elite}
              </p>
            )}
            <div className="mt-2">
              <BackupControls collection={collection} onImport={setCollection} />
            </div>
          </div>
        )}
      </header>

      <div className="sticky top-0 z-10">
        <div className="bg-white/95 backdrop-blur border-b border-green-100 px-6 py-3 space-y-2">
        <div className="max-w-2xl mx-auto relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="搜尋地點或飾品…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-green-200 bg-white text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:border-green-500 transition-colors"
          />
        </div>
        <div className="max-w-2xl mx-auto flex items-center gap-3 px-3">
          {PIKMIN_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => toggleColor(color)}
              title={color}
              className={`w-7 h-7 rounded-full transition-all shrink-0 border-3 border-white ${COLOR_DOT[color]}
                ${
                  selectedColors.has(color)
                    ? "shadow-[0_3px_3px_1px_rgba(0,0,0,0.2)] scale-110 opacity-100"
                    : "shadow-[0_2px_4px_0px_rgba(0,0,0,0.22)] opacity-50 hover:opacity-80"
                }`}
            />
          ))}
          {selectedColors.size > 0 && (
            <button
              onClick={() => setSelectedColors(new Set())}
              className="hidden sm:inline ml-1 text-xs text-text-muted hover:text-text-primary transition-colors"
            >
              清除
            </button>
          )}
        </div>
        </div>
        <div className="h-6 bg-linear-to-b from-cream-50 to-transparent pointer-events-none" />
      </div>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-10">
        {!data && (
          <p className="text-text-muted text-center py-20 text-sm">載入中…</p>
        )}
        {data && filtered.length === 0 && (
          <p className="text-text-muted text-center py-20 text-sm">
            找不到「{query}」相關的飾品
          </p>
        )}
        {filtered.map((def) => (
          <CategorySection
            key={def.category.id}
            definition={def}
            collection={collection}
            onToggle={handleToggle}
          />
        ))}
      </main>
      <Footer />
      <ScrollToTop />
      <CategoryNav
        definitions={data?.definitions ?? []}
        collection={collection}
      />
    </div>
  );
}

export default App;
