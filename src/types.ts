export type Variant = {
  id: string;
  imageUrl: string;
  imageUrls: Record<string, string>;
  mandarinDisplayName: string;
  displayName: string;
};

export type Category = {
  id: string;
  type: string;
  icon: string;
  mandarinDisplayName: string;
  displayName: string;
};

export type Definition = {
  category: Category;
  variants: Variant[];
  availablePikminColors: string[];
};

export type DecorData = {
  version: number;
  source: string;
  definitions: Definition[];
};

export type PikminCollectionKey = string; // format: "{categoryId}__{variantId}__{color}"

export type PikminStatus = {
  collected: boolean;
  isElite: boolean;
};

export type CollectionState = {
  version: number;
  data: Record<PikminCollectionKey, PikminStatus>;
};
