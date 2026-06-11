import { Icon } from "@iconify/react";
import type { CollectionState, Definition, Variant } from "@/types";
import { VariantBlock } from "@/components/Pikmin/VariantBlock";
import type { ColoredCard } from "@/components/Pikmin/VariantBlock";

function toColoredCards(
  variants: Variant[],
  availableColors: string[],
): ColoredCard[] {
  return variants.flatMap((variant) =>
    availableColors
      .filter((color) => color in variant.imageUrls)
      .map((color) => ({ variant, color })),
  );
}

type Props = {
  definition: Definition;
  collection: CollectionState;
  onToggle: (categoryId: string, variantId: string, color: string, field: "collected" | "isElite") => void;
};

export function CategorySection({ definition, collection, onToggle }: Props) {
  const { category, variants, availablePikminColors } = definition;

  const normalVariants = variants.filter((v) => !v.id.includes("rare"));
  const rareVariants = variants.filter((v) => v.id.includes("rare"));

  return (
    <section id={category.id}>
      <div className="flex items-center gap-3 mb-4 pb-2 border-b border-green-200">
        <Icon
          icon={category.icon || "noto:parachute"}
          className="w-8 h-8 shrink-0 text-text-secondary"
        />
        <h2 className="text-base font-semibold text-text-primary">
          {category.mandarinDisplayName}
        </h2>
        <span className="text-sm text-text-muted">{category.displayName}</span>
      </div>
      <div className="space-y-5">
        {rareVariants.map((variant) => (
          <VariantBlock
            key={variant.id}
            label={variant.mandarinDisplayName}
            cards={toColoredCards([variant], availablePikminColors)}
            categoryId={category.id}
            collection={collection}
            onToggle={onToggle}
          />
        ))}
        {normalVariants.map((variant) => (
          <VariantBlock
            key={variant.id}
            label={variant.mandarinDisplayName}
            cards={toColoredCards([variant], availablePikminColors)}
            categoryId={category.id}
            collection={collection}
            onToggle={onToggle}
          />
        ))}
      </div>
    </section>
  );
}
