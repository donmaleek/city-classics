"use client";

import { FormEvent, useMemo, useState } from "react";
import { InventoryMovement, Product } from "@/lib/types";

type Props = {
  initialProducts: Product[];
  initialMovements: InventoryMovement[];
};

type ProductForm = {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: Product["category"];
  color: string;
  material: string;
  fit: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  sizes: string;
  featured: boolean;
  image: string;
};

const emptyForm: ProductForm = {
  slug: "",
  name: "",
  subtitle: "",
  description: "",
  category: "suits",
  color: "",
  material: "",
  fit: "",
  price: "",
  compareAtPrice: "",
  stock: "",
  sizes: "",
  featured: false,
  image: "",
};

export function AdminProductManager({ initialProducts, initialMovements }: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [movements, setMovements] = useState(initialMovements);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const heading = useMemo(
    () => (editingId ? "Edit product" : "Create product"),
    [editingId],
  );

  function toPayload(input: ProductForm) {
    return {
      slug: input.slug.trim(),
      name: input.name.trim(),
      subtitle: input.subtitle.trim(),
      description: input.description.trim(),
      category: input.category,
      color: input.color.trim(),
      material: input.material.trim(),
      fit: input.fit.trim(),
      price: Number(input.price),
      compareAtPrice: input.compareAtPrice ? Number(input.compareAtPrice) : null,
      stock: Number(input.stock),
      sizes: input.sizes
        .split(",")
        .map((size) => size.trim())
        .filter(Boolean),
      featured: input.featured,
      image: input.image.trim(),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);

    const payload = toPayload(form);
    const method = editingId ? "PATCH" : "POST";
    const endpoint = editingId ? `/api/admin/products/${editingId}` : "/api/admin/products";

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        error?: string;
        product?: Product;
        movement?: InventoryMovement | null;
      };

      if (!response.ok || !data.product) {
        setMessage(data.error ?? "Unable to save product.");
        return;
      }

      setProducts((current) => {
        if (editingId) {
          return current.map((product) =>
            product.id === editingId ? data.product! : product,
          );
        }

        return [data.product!, ...current];
      });

      setForm(emptyForm);
      setEditingId(null);
      if (data.movement) {
        setMovements((current) => [data.movement!, ...current].slice(0, 30));
      }
      setMessage(editingId ? "Product updated." : "Product created.");
    } catch {
      setMessage("Unable to save product right now.");
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(productId: string) {
    const confirmed = window.confirm("Delete this product?");
    if (!confirmed) {
      return;
    }

    const response = await fetch(`/api/admin/products/${productId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      return;
    }

    setProducts((current) => current.filter((product) => product.id !== productId));

    if (editingId === productId) {
      setEditingId(null);
      setForm(emptyForm);
    }
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      slug: product.slug,
      name: product.name,
      subtitle: product.subtitle,
      description: product.description,
      category: product.category,
      color: product.color,
      material: product.material,
      fit: product.fit,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : "",
      stock: String(product.stock),
      sizes: product.sizes.join(", "),
      featured: product.featured,
      image: product.image,
    });
    setMessage(null);
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1.5fr]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="font-serif text-2xl text-[var(--ink)]">{heading}</h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <input value={form.name} onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))} placeholder="Name" className="field" required />
            <input value={form.slug} onChange={(event) => setForm((f) => ({ ...f, slug: event.target.value }))} placeholder="Slug" className="field" required />
            <input value={form.subtitle} onChange={(event) => setForm((f) => ({ ...f, subtitle: event.target.value }))} placeholder="Subtitle" className="field sm:col-span-2" required />
            <textarea value={form.description} onChange={(event) => setForm((f) => ({ ...f, description: event.target.value }))} placeholder="Description" className="field sm:col-span-2 min-h-24" required />
            <select value={form.category} onChange={(event) => setForm((f) => ({ ...f, category: event.target.value as Product["category"] }))} className="field" required>
              <option value="suits">Suits</option>
              <option value="shirts">Shirts</option>
              <option value="outerwear">Outerwear</option>
              <option value="footwear">Footwear</option>
            </select>
            <input value={form.image} onChange={(event) => setForm((f) => ({ ...f, image: event.target.value }))} placeholder="Image URL" className="field" required />
            <input value={form.color} onChange={(event) => setForm((f) => ({ ...f, color: event.target.value }))} placeholder="Color" className="field" required />
            <input value={form.material} onChange={(event) => setForm((f) => ({ ...f, material: event.target.value }))} placeholder="Material" className="field" required />
            <input value={form.fit} onChange={(event) => setForm((f) => ({ ...f, fit: event.target.value }))} placeholder="Fit" className="field" required />
            <input type="number" value={form.price} onChange={(event) => setForm((f) => ({ ...f, price: event.target.value }))} placeholder="Price" className="field" required />
            <input type="number" value={form.compareAtPrice} onChange={(event) => setForm((f) => ({ ...f, compareAtPrice: event.target.value }))} placeholder="Compare price" className="field" />
            <input type="number" value={form.stock} onChange={(event) => setForm((f) => ({ ...f, stock: event.target.value }))} placeholder="Stock" className="field" required />
            <input value={form.sizes} onChange={(event) => setForm((f) => ({ ...f, sizes: event.target.value }))} placeholder="Sizes (comma-separated)" className="field sm:col-span-2" required />
          </div>

          <label className="flex items-center gap-2 text-sm text-[var(--muted)]">
            <input type="checkbox" checked={form.featured} onChange={(event) => setForm((f) => ({ ...f, featured: event.target.checked }))} />
            Featured product
          </label>

          <div className="flex gap-2">
            <button type="submit" disabled={pending} className="rounded-full bg-[var(--ink)] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[var(--surface)] disabled:opacity-60">
              {pending ? "Saving..." : editingId ? "Update" : "Create"}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="rounded-full border border-[var(--line)] px-4 py-2 text-xs uppercase tracking-[0.12em] text-[var(--ink)]"
              >
                Cancel
              </button>
            ) : null}
          </div>

          {message ? <p className="text-sm text-[var(--muted)]">{message}</p> : null}
        </form>

        <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--surface-alt)] text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-[var(--line)]/60">
                  <td className="px-4 py-3 text-[var(--ink)]">
                    <div className="font-semibold">{product.name}</div>
                    <div className="text-xs text-[var(--muted)]">/{product.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">{product.category}</td>
                  <td className="px-4 py-3 text-[var(--ink)]">${product.price}</td>
                  <td className="px-4 py-3 text-[var(--ink)]">
                    {product.stock}
                    {product.stock <= 5 ? (
                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] uppercase tracking-[0.1em] text-amber-800">
                        Low
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">{product.featured ? "Yes" : "No"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => startEdit(product)} className="rounded-full border border-[var(--line)] px-3 py-1 text-xs uppercase tracking-[0.1em] text-[var(--ink)]">Edit</button>
                      <button type="button" onClick={() => void handleDelete(product.id)} className="rounded-full border border-red-300 px-3 py-1 text-xs uppercase tracking-[0.1em] text-red-700">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
        <div className="border-b border-[var(--line)] px-4 py-3">
          <p className="text-sm font-semibold text-[var(--ink)]">Recent Inventory Movements</p>
        </div>
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-[var(--surface-alt)] text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Delta</th>
              <th className="px-4 py-3">Before/After</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Reason</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((movement) => (
              <tr key={movement.id} className="border-b border-[var(--line)]/60">
                <td className="px-4 py-3 text-[var(--muted)]">{new Date(movement.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3 text-[var(--ink)]">{movement.productName}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{movement.type}</td>
                <td className={`px-4 py-3 ${movement.quantityDelta < 0 ? "text-red-700" : "text-emerald-700"}`}>
                  {movement.quantityDelta > 0 ? `+${movement.quantityDelta}` : movement.quantityDelta}
                </td>
                <td className="px-4 py-3 text-[var(--muted)]">
                  {movement.stockBefore}
                  {" -> "}
                  {movement.stockAfter}
                </td>
                <td className="px-4 py-3 text-[var(--muted)]">{movement.actor}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{movement.reason ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
