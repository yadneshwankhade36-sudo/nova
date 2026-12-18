// Shared client/server constants - must never import the database.
export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
  { value: "best", label: "Best selling" },
  { value: "rating", label: "Highest rated" },
] as const;
