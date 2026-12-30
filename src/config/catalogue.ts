// Add only owner-verified entries. Categories and finder options come from this list.
export type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  image?: `/images/${string}.webp`;
  verifiedCrops: readonly string[];
};

export const catalogue: readonly Product[] = [];

export function filterProducts(items: readonly Product[], query = "", category = "", crop = "") {
  const term = query.trim().toLowerCase();
  return items.filter(
    (item) =>
      (!category || item.category === category) &&
      (!crop || item.verifiedCrops.includes(crop)) &&
      [item.name, item.description, item.category].some((field) => field.toLowerCase().includes(term)),
  );
}
