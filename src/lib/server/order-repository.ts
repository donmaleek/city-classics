import "server-only";

import { ParsedCheckoutPayload } from "@/lib/server/checkout-schema";
import { prisma } from "@/lib/server/prisma";

export const ORDER_STATUSES = [
  "PENDING",
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

type CheckoutOrderResult = {
  orderId: string;
  orderNumber: string;
  subtotal: number;
  total: number;
};

export async function createOrderFromCheckout(
  payload: ParsedCheckoutPayload,
): Promise<CheckoutOrderResult> {
  return prisma.$transaction(async (tx) => {
    const resolvedItems = [] as Array<{
      productId: string;
      productName: string;
      size: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
    }>;

    for (const item of payload.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });

      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }

      if (!product.sizes.includes(item.size)) {
        throw new Error(`Invalid size selected for ${product.name}`);
      }

      const decrement = await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });

      if (decrement.count === 0) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      resolvedItems.push({
        productId: product.id,
        productName: product.name,
        size: item.size,
        quantity: item.quantity,
        unitPrice: product.price,
        lineTotal: product.price * item.quantity,
      });
    }

    const subtotal = resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const shippingAmount = subtotal >= 200 ? 0 : 18;
    const total = subtotal + shippingAmount;

    const orderNumber = `CC-${Date.now().toString().slice(-8)}`;

    const saleMovements = [] as Array<{
      productId: string;
      quantity: number;
      stockAfter: number;
    }>;

    for (const item of resolvedItems) {
      const currentProduct = await tx.product.findUnique({
        where: { id: item.productId },
        select: { stock: true },
      });

      if (!currentProduct) continue;

      saleMovements.push({
        productId: item.productId,
        quantity: item.quantity,
        stockAfter: currentProduct.stock,
      });
    }

    const order = await tx.order.create({
      data: {
        orderNumber,
        status: payload.paymentMethod === "CARD" ? "PENDING_PAYMENT" : "PENDING",
        paymentMethod: payload.paymentMethod === "CARD" ? "CARD" : "COD",
        currency: "KES",
        subtotal,
        shippingAmount,
        taxAmount: 0,
        total,
        customerFirstName: payload.customer.firstName,
        customerLastName: payload.customer.lastName,
        customerEmail: payload.customer.email,
        customerPhone: payload.customer.phone,
        shippingLine1: payload.shippingAddress.line1,
        shippingLine2: payload.shippingAddress.line2,
        shippingCity: payload.shippingAddress.city,
        shippingState: payload.shippingAddress.state,
        shippingPostalCode: payload.shippingAddress.postalCode,
        shippingCountry: payload.shippingAddress.country,
        items: {
          create: resolvedItems,
        },
      },
    });

    for (const movement of saleMovements) {
      await tx.inventoryMovement.create({
        data: {
          productId: movement.productId,
          type: "SALE",
          quantityDelta: -movement.quantity,
          stockBefore: movement.stockAfter + movement.quantity,
          stockAfter: movement.stockAfter,
          actor: "system",
          reason: "Order checkout",
          orderId: order.id,
        },
      });
    }

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      subtotal,
      total,
    };
  });
}

export async function setOrderPaystackReference(orderId: string, reference: string) {
  return prisma.order.update({
    where: { id: orderId },
    data: { paystackReference: reference },
  });
}

export async function setOrderAsPaidByReference(orderId: string, reference: string) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: "PAID",
      paystackReference: reference,
    },
    include: { items: true },
  });

  for (const item of order.items) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { soldCount: { increment: item.quantity } },
    });
  }

  return order;
}

export async function setOrderAsPaidBySession(orderId: string, sessionId: string) {
  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: "PAID",
      stripeSessionId: sessionId,
    },
  });
}

export async function listOrdersForAdmin() {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
}

export async function getAdminStats() {
  const [total, pending, paid, lowStock] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true }, _count: { id: true } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] } },
      _sum: { total: true },
      _count: { id: true },
    }),
    prisma.product.count({ where: { stock: { lte: 5, gt: 0 } } }),
  ]);

  return {
    totalOrders: total._count.id,
    totalRevenue: paid._sum.total ?? 0,
    paidOrders: paid._count.id,
    pendingOrders: pending,
    lowStockProducts: lowStock,
  };
}

export async function updateOrderStatus(orderId: string, status: OrderStatusValue) {
  return prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
}

export async function getOrderById(orderId: string) {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
}
