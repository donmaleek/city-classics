export type ProductCategory = "suits" | "shirts" | "outerwear" | "footwear";

export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  color: string;
  material: string;
  fit: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  soldCount: number;
  sizes: string[];
  featured: boolean;
  image: string;
  avgRating: number;
  reviewCount: number;
};

export type ProductFormValues = Omit<Product, "id" | "avgRating" | "reviewCount" | "soldCount"> & {
  compareAtPrice?: number | null;
};

export type ProductReview = {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  title: string;
  body: string;
  verified: boolean;
  createdAt: string;
};

export type InventoryMovement = {
  id: string;
  productId: string;
  productName: string;
  type: "CREATE" | "ADJUSTMENT" | "SALE" | "RESTOCK";
  quantityDelta: number;
  stockBefore: number;
  stockAfter: number;
  actor: string;
  reason?: string | null;
  orderId?: string | null;
  createdAt: string;
};

export type CartItem = {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  size: string;
  quantity: number;
};

export type CheckoutPayload = {
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: "COD" | "CARD";
  items: Array<{
    productId: string;
    size: string;
    quantity: number;
  }>;
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  status: "PENDING" | "PENDING_PAYMENT" | "PAID" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELED";
  paymentMethod: "CARD" | "COD";
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
  total: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    size: string;
    quantity: number;
    unitPrice: number;
  }>;
};
