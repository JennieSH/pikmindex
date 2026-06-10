import type { Variant } from "../../types";

const COLOR_DOT: Record<string, string> = {
  red: "bg-red",
  blue: "bg-blue",
  yellow: "bg-yellow",
  purple: "bg-purple",
  rock: "bg-rock",
  white: "bg-white border border-green-200",
  ice: "bg-ice",
  winged: "bg-pink",
};

type Props = {
  variant: Variant;
  color: string;
};

export function VariantCard({ variant, color }: Props) {
  const imageUrl = variant.imageUrls[color];
  if (!imageUrl) return null;

  return (
    <div className="relative bg-white rounded-xl border border-green-200 p-3 flex flex-col items-center gap-2 hover:border-green-400 hover:shadow-sm transition-all cursor-default">
      <span
        className={`absolute top-2 left-2 w-2.5 h-2.5 rounded-full ${COLOR_DOT[color] ?? "bg-green-200"}`}
        title={color}
      />
      <div className="w-14 h-14 flex items-center justify-center">
        <img
          src={imageUrl}
          alt={`${variant.mandarinDisplayName} (${color})`}
          className="max-w-full max-h-full object-contain"
        />
      </div>
      <div className="text-center space-y-0.5">
        <p className="text-sm font-medium text-text-primary leading-tight line-clamp-2">
          {variant.mandarinDisplayName}
        </p>
        <p className="text-xs text-text-muted leading-tight line-clamp-2">
          {variant.displayName}
        </p>
      </div>
    </div>
  );
}
