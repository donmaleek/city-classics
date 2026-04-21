import { CheckoutSuccessClient } from "@/components/checkout-success-client";

type SuccessPageProps = {
  searchParams: Promise<{ session_id?: string; order_id?: string }>;
};

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams;

  return (
    <CheckoutSuccessClient sessionId={params.session_id} orderId={params.order_id} />
  );
}
