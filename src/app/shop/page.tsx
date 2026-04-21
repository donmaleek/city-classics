import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { categories, listProductsWithFilters } from "@/lib/products";

export const dynamic = "force-dynamic";

type ShopPageProps = {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: "featured" | "price-asc" | "price-desc" | "newest";
    min?: string;
    max?: string;
    stock?: "1";
  }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const activeCategory = params.category;
  const query = (params.q ?? "").trim();
  const sort = params.sort ?? "featured";
  const minPrice = params.min ? Number(params.min) : undefined;
  const maxPrice = params.max ? Number(params.max) : undefined;
  const inStockOnly = params.stock === "1";

  const filteredProducts = await listProductsWithFilters({
    category: activeCategory as
      | "suits"
      | "shirts"
      | "outerwear"
      | "footwear"
      | undefined,
    query,
    sort,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    inStockOnly,
  });

  const queryStringForCategory = new URLSearchParams({
    ...(query ? { q: query } : {}),
    ...(sort ? { sort } : {}),
    ...(params.min ? { min: params.min } : {}),
    ...(params.max ? { max: params.max } : {}),
    ...(inStockOnly ? { stock: "1" } : {}),
  }).toString();

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Collection</p>
          <h1 className="mt-2 font-serif text-5xl text-[var(--ink)]">Shop Menswear</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={queryStringForCategory ? `/shop?${queryStringForCategory}` : "/shop"}
            className={`chip ${!activeCategory ? "chip-active" : ""}`}
          >
            All
          </Link>
          {categories.map((category) => (
            <Link
              key={category.value}
              href={`/shop?category=${category.value}${queryStringForCategory ? `&${queryStringForCategory}` : ""}`}
              className={`chip ${activeCategory === category.value ? "chip-active" : ""}`}
            >
              {category.label}
            </Link>
          ))}
        </div>
      </header>

      <form method="GET" className="mt-8 grid gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:grid-cols-2 lg:grid-cols-5">
        {activeCategory ? <input type="hidden" name="category" value={activeCategory} /> : null}
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Search products"
          className="field"
        />
        <select name="sort" defaultValue={sort} className="field">
          <option value="featured">Sort: Featured</option>
          <option value="newest">Sort: Newest</option>
          <option value="price-asc">Sort: Price low to high</option>
          <option value="price-desc">Sort: Price high to low</option>
        </select>
        <input type="number" name="min" defaultValue={params.min ?? ""} placeholder="Min price" className="field" />
        <input type="number" name="max" defaultValue={params.max ?? ""} placeholder="Max price" className="field" />
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] px-3 py-2">
          <label className="text-sm text-[var(--muted)]" htmlFor="stock-only">
            In stock only
          </label>
          <input id="stock-only" type="checkbox" name="stock" value="1" defaultChecked={inStockOnly} />
        </div>
        <div className="sm:col-span-2 lg:col-span-5 flex items-center gap-3">
          <button type="submit" className="rounded-md bg-[var(--ink)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--surface)]">
            Apply filters
          </button>
          <Link href={activeCategory ? `/shop?category=${activeCategory}` : "/shop"} className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
            Reset
          </Link>
          <p className="ml-auto text-sm text-[var(--muted)]">{filteredProducts.length} results</p>
        </div>
      </form>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
