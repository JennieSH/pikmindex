import { Icon } from "@iconify/react";
import type { CollectionState, Definition } from "@/types";
import { getStatus } from "@/utils/collection";

function isFullyCollected(
  definition: Definition,
  collection: CollectionState,
): boolean {
  const { category, variants, availablePikminColors } = definition;
  return variants.every((variant) =>
    availablePikminColors
      .filter((color) => color in variant.imageUrls)
      .every(
        (color) =>
          getStatus(collection, category.id, variant.id, color).collected,
      ),
  );
}

type Props = {
  label?: string;
  definitions: Definition[];
  collection: CollectionState;
  onSelect: (id: string) => void;
  variant?: "icons" | "chips";
};

export function NavSection({
  label,
  definitions,
  collection,
  onSelect,
  variant = "icons",
}: Props) {
  if (definitions.length === 0) return null;

  return (
    <div>
      {label && (
        <p className="px-4 pt-3 pb-1 text-xs font-semibold text-text-muted uppercase tracking-wide">
          {label}
        </p>
      )}
      {variant === "chips" ? (
        <div className="px-3 py-3 grid grid-cols-2 gap-2">
          {definitions.map((definition) => {
            const { category } = definition;
            const complete = isFullyCollected(definition, collection);
            return (
              <div key={category.id} className="relative">
                <button
                  onClick={() => onSelect(category.id)}
                  className="w-full px-3 py-2 text-white font-medium text-center border-4 border-white shadow-md transition-colors truncate"
                  style={{
                    fontSize: "14px",
                    borderRadius: "800px",
                    backgroundColor: "#9a9a9a",
                  }}
                >
                  {category.mandarinDisplayName}
                </button>
                {complete && (
                  <span className="absolute bottom-1 right-0 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <Icon icon="mdi:check" className="w-3 h-3 text-white" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-3 py-3 grid grid-cols-4 gap-1">
          {definitions.map((definition) => {
            const { category } = definition;
            const complete = isFullyCollected(definition, collection);

            return (
              <button
                key={category.id}
                onClick={() => onSelect(category.id)}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                  complete
                    ? "bg-green-100 hover:bg-green-50"
                    : "hover:bg-green-50"
                }`}
              >
                <div className="relative">
                  <img
                    src={category.icon}
                    alt={category.displayName}
                    loading="lazy"
                    className="w-6 h-6 object-contain"
                    style={{ opacity: 0.6 }}
                  />
                  {complete && (
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <Icon icon="mdi:check" className="w-3 h-3 text-white" />
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs text-center leading-tight line-clamp-2 ${
                    complete
                      ? "text-green-700 font-medium"
                      : "text-text-secondary"
                  }`}
                >
                  {category.mandarinDisplayName}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
