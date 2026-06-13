import { Icon } from "@iconify/react";
import type { Category } from "@/types";

type Progress = {
  total: number;
  collected: number;
  elite: number;
};

type Props = {
  category: Category;
  progress: Progress;
  isOpen: boolean;
  onClick: () => void;
};

export function CategoryHeader({ category, progress, isOpen, onClick }: Props) {
  return (
    <div
      className="flex items-center gap-3 mb-4 pb-2 border-b border-green-200 cursor-pointer select-none"
      onClick={onClick}
    >
      <img
        src={category.icon}
        alt={category.displayName}
        loading="lazy"
        className="w-8 h-8 shrink-0 object-contain"
        style={{ opacity: 0.5 }}
      />
      <h2 className="text-base font-semibold text-text-primary">
        {category.mandarinDisplayName}
      </h2>
      <span className="text-sm text-text-muted">{category.displayName}</span>

      <div className="ml-auto flex items-center gap-2">
        <span
          className={`text-xs font-medium tabular-nums ${
            progress.collected === progress.total
              ? "text-green-600"
              : "text-text-muted"
          }`}
        >
          {progress.collected}/{progress.total}
        </span>
        {progress.elite > 0 && (
          <span className="text-xs font-medium text-yellow-500 tabular-nums">
            ★{progress.elite}
          </span>
        )}
        <Icon
          icon="mdi:chevron-down"
          className={`w-5 h-5 text-text-muted transition-transform duration-200 ${isOpen ? "" : "-rotate-180"}`}
        />
      </div>
    </div>
  );
}
