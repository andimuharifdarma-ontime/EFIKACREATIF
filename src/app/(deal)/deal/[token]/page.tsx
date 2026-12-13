import { DealCheckoutFlow } from "@/features/deal-checkout/components/DealCheckoutFlow";

export default async function DealLinkPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <DealCheckoutFlow token={token} />;
}
