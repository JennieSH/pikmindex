import { Icon } from "@iconify/react";
import type { Definition } from "../../types";

type Props = {
  label?: string;
  definitions: Definition[];
  onSelect: (id: string) => void;
};

export function NavSection({ label, definitions, onSelect }: Props) {
  if (definitions.length === 0) return null;

  return (
    <div>
      {label && (
        <p className="px-4 pt-3 pb-1 text-xs font-semibold text-text-muted uppercase tracking-wide">
          {label}
        </p>
      )}
      <div className="px-3 py-3 grid grid-cols-4 gap-1">
        {definitions.map(({ category }) => (
          <button
            key={category.id}
            onClick={() => onSelect(category.id)}
            className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-green-50 transition-colors"
          >
            <Icon
              icon={category.icon || "mdi:tag-outline"}
              className="w-6 h-6"
            />
            <span className="text-xs text-text-secondary text-center leading-tight line-clamp-2">
              {category.mandarinDisplayName}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
