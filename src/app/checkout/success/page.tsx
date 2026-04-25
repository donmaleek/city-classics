import { CheckoutSuccessClient } from "@/components/checkout-success-client";

type SuccessPageProps = {
  searchParams: Promise<{ reference?: string; order_id?: string; session_id?: string }>;
};

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  const reference = params.reference ?? params.session_id;

  return (
    <CheckoutSuccessClient reference={reference} orderId={params.order_id} />
  );
}
