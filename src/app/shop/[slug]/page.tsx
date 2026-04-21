import Image from "next/image";
import { notFound } from "next/navigation";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { getProductBySlug } from "@/lib/products";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-12 lg:grid-cols-2">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--line)]">
        <Image src={product.image} alt={product.name} fill className="object-cover" priority />
      </div>
      <ProductPurchasePanel product={product} />
    </section>
  );
}
