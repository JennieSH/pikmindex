import type { CollectionState, Variant } from "@/types";
import { getStatus } from "@/utils/collection";
import { VariantCard } from "@/components/Pikmin/VariantCard";

export type ColoredCard = { variant: Variant; color: string };

type Props = {
  label?: string;
  cards: ColoredCard[];
  categoryId: string;
  collection: CollectionState;
  onToggle: (categoryId: string, variantId: string, color: string, field: "collected" | "isElite") => void;
};

export function VariantBlock({ label, cards, categoryId, collection, onToggle }: Props) {
  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
        {cards.map(({ variant, color }) => {
          const { collected, isElite } = getStatus(collection, categoryId, variant.id, color);
          return (
            <VariantCard
              key={`${variant.id}-${color}`}
              variant={variant}
              color={color}
              categoryId={categoryId}
              collected={collected}
              isElite={isElite}
              onToggle={onToggle}
            />
          );
        })}
      </div>

      {label && (
        <p className="text-sm font-bold text-text-muted uppercase tracking-wide my-4 text-center">
          {label}
        </p>
      )}
    </div>
  );
}
