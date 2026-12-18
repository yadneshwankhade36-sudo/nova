"use client";

import { useActionState } from "react";
import { saveProductAction, type AdminState } from "@/app/actions/admin";
import { Alert } from "@/components/ui/alert";

type Category = { id: string; name: string };
type ProductDefaults = {
  id?: string;
  name?: string;
  slug?: string;
  description?: string;
  price?: number; // paise
  originalPrice?: number; // paise
  stock?: number;
  categoryId?: string;
  imageUrls?: string;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isTrending?: boolean;
};

export function AdminProductForm({ categories, product }: { categories: Category[]; product?: ProductDefaults }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveProductAction, null);

  return (
    <form action={action} className="card space-y-4 p-5">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="p-name" className="label">Product name</label>
          <input id="p-name" name="name" required defaultValue={product?.name} className="input" />
        </div>
        <div>
          <label htmlFor="p-slug" className="label">Slug (URL)</label>
          <input id="p-slug" name="slug" required pattern="[a-z0-9-]+" defaultValue={product?.slug} className="input" placeholder="premium-leather-bag" />
        </div>
        <div>
          <label htmlFor="p-category" className="label">Category</label>
          <select id="p-category" name="categoryId" required defaultValue={product?.categoryId ?? ""} className="input">
            <option value="" disabled>Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="p-desc" className="label">Description</label>
          <textarea id="p-desc" name="description" required rows={4} defaultValue={product?.description} className="input resize-none" />
        </div>
        <div>
          <label htmlFor="p-price" className="label">Selling price (₹)</label>
          <input id="p-price" name="price" required inputMode="decimal" type="number" step="0.01" min="1" defaultValue={product?.price ? product.price / 100 : undefined} className="input" />
        </div>
        <div>
          <label htmlFor="p-mrp" className="label">Original price / MRP (₹)</label>
          <input id="p-mrp" name="originalPrice" required inputMode="decimal" type="number" step="0.01" min="1" defaultValue={product?.originalPrice ? product.originalPrice / 100 : undefined} className="input" />
        </div>
        <div>
          <label htmlFor="p-stock" className="label">Stock quantity</label>
          <input id="p-stock" name="stock" required type="number" min="0" defaultValue={product?.stock} className="input" />
        </div>
        <div>
          <label htmlFor="p-images" className="label">Image URLs (comma-separated)</label>
          <input id="p-images" name="imageUrls" defaultValue={product?.imageUrls} className="input" placeholder="https://images.unsplash.com/…" />
        </div>
      </div>

      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="label">Merchandising flags</legend>
        {([
          ["isFeatured", "Featured", product?.isFeatured],
          ["isBestSeller", "Best seller", product?.isBestSeller],
          ["isNewArrival", "New arrival", product?.isNewArrival],
          ["isTrending", "Trending", product?.isTrending],
        ] as const).map(([name, label, checked]) => (
          <label key={name} className="flex items-center gap-2">
            <input type="checkbox" name={name} defaultChecked={checked} className="accent-ink" /> {label}
          </label>
        ))}
      </fieldset>

      {state?.error && <Alert kind="error">{state.error}</Alert>}
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : product?.id ? "Update product" : "Create product"}</button>
    </form>
  );
}
