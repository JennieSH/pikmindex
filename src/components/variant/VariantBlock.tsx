import type { Variant } from "@/types";
import { VariantCard } from "@/components/variant/VariantCard";

export type ColoredCard = { variant: Variant; color: string };

type Props = {
  label?: string;
  cards: ColoredCard[];
};

export function VariantBlock({ label, cards }: Props) {
  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
        {cards.map(({ variant, color }) => (
          <VariantCard
            key={`${variant.id}-${color}`}
            variant={variant}
            color={color}
          />
        ))}
      </div>

      {label && (
        <p className="text-sm font-bold text-text-muted uppercase tracking-wide my-4 text-center">
          {label}
        </p>
      )}
    </div>
  );
}
