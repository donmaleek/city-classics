import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const productSeedData = [
  {
    slug: "savile-midnight-suit",
    name: "Savile Midnight Suit",
    subtitle: "Two-piece Italian wool suit",
    description:
      "A sharply tailored two-piece suit cut from breathable Italian wool. Designed for formal evenings and modern business dress codes.",
    category: "suits",
    color: "Midnight Navy",
    material: "100% Super 120s Wool",
    fit: "Modern Tailored",
    price: 640,
    compareAtPrice: 720,
    stock: 24,
    sizes: ["38R", "40R", "42R", "44R"],
    featured: true,
    image: "/products/savile-midnight.svg",
  },
  {
    slug: "kensington-charcoal-suit",
    name: "Kensington Charcoal Suit",
    subtitle: "Structured three-season suit",
    description:
      "Single-breasted charcoal suit with a clean drape and soft shoulder construction for all-day comfort.",
    category: "suits",
    color: "Charcoal",
    material: "Wool blend",
    fit: "Classic",
    price: 590,
    stock: 18,
    sizes: ["38R", "40R", "42R", "44R", "46R"],
    featured: true,
    image: "/products/kensington-charcoal.svg",
  },
  {
    slug: "regent-oxford-shirt",
    name: "Regent Oxford Shirt",
    subtitle: "Button-down cotton shirt",
    description:
      "A crisp Oxford weave shirt made for office layering and weekend smart-casual looks.",
    category: "shirts",
    color: "Cloud White",
    material: "100% Long-staple Cotton",
    fit: "Slim",
    price: 98,
    stock: 40,
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    image: "/products/regent-oxford.svg",
  },
  {
    slug: "chelsea-striped-shirt",
    name: "Chelsea Striped Shirt",
    subtitle: "Heritage stripe dress shirt",
    description:
      "A refined striped shirt with subtle contrast cuff lining and reinforced collar stays.",
    category: "shirts",
    color: "Blue Stripe",
    material: "Cotton Poplin",
    fit: "Tailored",
    price: 115,
    stock: 34,
    sizes: ["S", "M", "L", "XL"],
    featured: true,
    image: "/products/chelsea-striped.svg",
  },
  {
    slug: "brompton-trench-coat",
    name: "Brompton Trench Coat",
    subtitle: "Double-breasted weather coat",
    description:
      "Classic trench silhouette with storm flap detail and a removable belt for versatile styling.",
    category: "outerwear",
    color: "Stone Beige",
    material: "Water-resistant Cotton Twill",
    fit: "Relaxed Tailored",
    price: 320,
    stock: 20,
    sizes: ["S", "M", "L", "XL"],
    featured: true,
    image: "/products/brompton-trench.svg",
  },
  {
    slug: "camden-wool-overcoat",
    name: "Camden Wool Overcoat",
    subtitle: "Winter-ready full-length overcoat",
    description:
      "A heavyweight overcoat with smooth lining and discreet interior pocketing for daily essentials.",
    category: "outerwear",
    color: "Deep Olive",
    material: "Melton Wool",
    fit: "Regular",
    price: 420,
    stock: 12,
    sizes: ["M", "L", "XL"],
    featured: false,
    image: "/products/camden-overcoat.svg",
  },
  {
    slug: "monkstrap-leather-shoes",
    name: "Monkstrap Leather Shoes",
    subtitle: "Double-buckle formal shoes",
    description:
      "Hand-finished leather monkstrap shoes with stacked heel and anti-slip sole.",
    category: "footwear",
    color: "Cognac",
    material: "Full-grain Leather",
    fit: "True to size",
    price: 210,
    stock: 26,
    sizes: ["8", "9", "10", "11", "12"],
    featured: true,
    image: "/products/monkstrap-shoes.svg",
  },
  {
    slug: "mayfair-chelsea-boots",
    name: "Mayfair Chelsea Boots",
    subtitle: "Streamlined ankle boots",
    description:
      "Polished Chelsea boots with elastic gusset panels and a cushioned insole for all-day wear.",
    category: "footwear",
    color: "Black",
    material: "Calfskin Leather",
    fit: "True to size",
    price: 235,
    stock: 16,
    sizes: ["8", "9", "10", "11", "12"],
    featured: false,
    image: "/products/mayfair-boots.svg",
  },
];

const orderSeedData = [];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for seeding.");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.inventoryMovement.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();

    for (const product of productSeedData) {
      await prisma.product.upsert({
        where: { slug: product.slug },
        create: {
          ...product,
          compareAtPrice: product.compareAtPrice ?? null,
        },
        update: {
          ...product,
          compareAtPrice: product.compareAtPrice ?? null,
        },
      });
    }

    const seededProducts = await prisma.product.findMany({ orderBy: { createdAt: "asc" } });
    const lookup = Object.fromEntries(seededProducts.map((product) => [product.slug, product]));

    for (const product of seededProducts) {
      await prisma.inventoryMovement.create({
        data: {
          productId: product.id,
          type: "CREATE",
          quantityDelta: product.stock,
          stockBefore: 0,
          stockAfter: product.stock,
          actor: "seed",
          reason: "Initial seed stock",
        },
      });
    }

    const sampleOrders = [
      {
        orderNumber: "CC-100001",
        status: "PAID",
        paymentMethod: "CARD",
        subtotal: 1130,
        shippingAmount: 0,
        taxAmount: 90,
        total: 1220,
        customerFirstName: "Daniel",
        customerLastName: "Cross",
        customerEmail: "daniel.cross@example.com",
        customerPhone: "+1 555 0148",
        shippingLine1: "12 Madison Avenue",
        shippingLine2: null,
        shippingCity: "New York",
        shippingState: "NY",
        shippingPostalCode: "10010",
        shippingCountry: "United States",
        stripeSessionId: "cs_test_seed_001",
        stripePaymentIntentId: "pi_test_seed_001",
        items: [
          { slug: "savile-midnight-suit", size: "42R", quantity: 1, unitPrice: 640 },
          { slug: "monkstrap-leather-shoes", size: "10", quantity: 1, unitPrice: 210 },
        ],
      },
      {
        orderNumber: "CC-100002",
        status: "PROCESSING",
        paymentMethod: "COD",
        subtotal: 525,
        shippingAmount: 18,
        taxAmount: 42,
        total: 585,
        customerFirstName: "Marcus",
        customerLastName: "Bell",
        customerEmail: "marcus.bell@example.com",
        customerPhone: "+1 555 0199",
        shippingLine1: "88 Elm Street",
        shippingLine2: "Apt 4",
        shippingCity: "Boston",
        shippingState: "MA",
        shippingPostalCode: "02108",
        shippingCountry: "United States",
        stripeSessionId: null,
        stripePaymentIntentId: null,
        items: [
          { slug: "brompton-trench-coat", size: "M", quantity: 1, unitPrice: 320 },
          { slug: "regent-oxford-shirt", size: "L", quantity: 2, unitPrice: 98 },
        ],
      },
    ];

    for (const order of sampleOrders) {
      await prisma.order.create({
        data: {
          orderNumber: order.orderNumber,
          status: order.status,
          paymentMethod: order.paymentMethod,
          subtotal: order.subtotal,
          shippingAmount: order.shippingAmount,
          taxAmount: order.taxAmount,
          total: order.total,
          customerFirstName: order.customerFirstName,
          customerLastName: order.customerLastName,
          customerEmail: order.customerEmail,
          customerPhone: order.customerPhone,
          shippingLine1: order.shippingLine1,
          shippingLine2: order.shippingLine2,
          shippingCity: order.shippingCity,
          shippingState: order.shippingState,
          shippingPostalCode: order.shippingPostalCode,
          shippingCountry: order.shippingCountry,
          stripeSessionId: order.stripeSessionId,
          stripePaymentIntentId: order.stripePaymentIntentId,
          items: {
            create: order.items.map((item) => {
              const product = lookup[item.slug];
              return {
                productId: product.id,
                productName: product.name,
                size: item.size,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                lineTotal: item.unitPrice * item.quantity,
              };
            }),
          },
        },
      });
    }

    console.log(`Seeded ${seededProducts.length} products and ${sampleOrders.length} orders.`);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
