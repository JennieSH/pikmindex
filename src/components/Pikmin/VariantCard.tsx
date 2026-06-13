import type { CollectionState, Variant } from "@/types";
import { getStatus } from "@/utils/collection";

const COLOR_DOT: Record<string, string> = {
  red: "bg-red",
  blue: "bg-blue",
  yellow: "bg-yellow",
  purple: "bg-purple",
  rock: "bg-rock",
  white: "bg-pikmin-white",
  ice: "bg-ice",
  winged: "bg-pink",
};

type Props = {
  variant: Variant;
  color: string;
  categoryId: string;
  collection: CollectionState;
  onToggle: (
    categoryId: string,
    variantId: string,
    color: string,
    field: "collected" | "isElite",
  ) => void;
};

export function VariantCard({
  variant,
  color,
  categoryId,
  collection,
  onToggle,
}: Props) {
  const imageUrl = variant.imageUrls[color];
  if (!imageUrl) return null;

  const { collected, isElite } = getStatus(
    collection,
    categoryId,
    variant.id,
    color,
  );

  return (
    <div
      onClick={() => onToggle(categoryId, variant.id, color, "collected")}
      className={`relative rounded-xl border p-3 flex flex-col items-center gap-2 transition-all cursor-pointer select-none
        ${
          collected
            ? isElite
            ? "bg-white border-yellow-400 hover:border-yellow-500 hover:shadow-sm"
            : "bg-white border-green-400 hover:border-green-500 hover:shadow-sm"
            : "bg-gray-50 border-gray-200 hover:border-gray-300"
        }`}
    >
      <span
        className={`absolute top-2 left-2 w-2.5 h-2.5 rounded-full ${COLOR_DOT[color] ?? "bg-green-200"}`}
        title={color}
      />

      {collected && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle(categoryId, variant.id, color, "isElite");
          }}
          className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full hover:bg-yellow-50 transition-colors"
          title={isElite ? "取消菁英" : "標記為菁英"}
        >
          <span
            className={`text-base leading-none ${isElite ? "text-yellow-400" : "text-gray-300"}`}
          >
            ★
          </span>
        </button>
      )}

      <div className="w-16 h-16 flex items-center justify-center">
        <img
          src={imageUrl}
          alt={`${variant.mandarinDisplayName} (${color})`}
          loading="lazy"
          className={`max-w-full max-h-full object-contain transition-all ${collected ? "" : "grayscale opacity-50"}`}
        />
      </div>
      <div className="text-center space-y-0.5">
        <p
          className={`text-sm font-medium leading-tight line-clamp-2 ${collected ? "text-text-primary" : "text-gray-400"}`}
        >
          {variant.mandarinDisplayName}
        </p>
        <p
          className={`text-xs leading-tight line-clamp-2 ${collected ? "text-text-muted" : "text-gray-300"}`}
        >
          {variant.displayName}
        </p>
      </div>
    </div>
  );
}
