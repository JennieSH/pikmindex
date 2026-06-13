import { useState, useMemo } from "react";
import type { CollectionState, Definition, Variant } from "@/types";
import { getStatus } from "@/utils/collection";
import { CategoryHeader } from "@/components/Pikmin/CategoryHeader";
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
  const [isOpen, setIsOpen] = useState(() => {
    let total = 0, collected = 0;
    for (const variant of variants) {
      for (const color of availablePikminColors) {
        if (!(color in variant.imageUrls)) continue;
        total++;
        if (getStatus(collection, category.id, variant.id, color).collected) collected++;
      }
    }
    return collected > 0 && collected < total;
  });

  const normalVariants = variants.filter((v) => !v.id.includes("rare"));
  const rareVariants = variants.filter((v) => v.id.includes("rare"));

  const progress = useMemo(() => {
    let total = 0, collected = 0, elite = 0;
    for (const variant of variants) {
      for (const color of availablePikminColors) {
        if (!(color in variant.imageUrls)) continue;
        total++;
        const status = getStatus(collection, category.id, variant.id, color);
        if (status.collected) collected++;
        if (status.isElite) elite++;
      }
    }
    return { total, collected, elite };
  }, [collection, variants, availablePikminColors, category.id]);

  return (
    <section id={category.id} className="scroll-mt-28">
      <CategoryHeader
        category={category}
        progress={progress}
        isOpen={isOpen}
        onClick={() => setIsOpen((v) => !v)}
      />

      {isOpen && (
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
      )}
    </section>
  );
}
