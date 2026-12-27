import { redirect } from "next/navigation";

// Buyer order detail lives at the shared /dashboard/orders/[id] route
// (role-aware). Keep this legacy path working as a redirect.
export default async function UserOrderRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/dashboard/orders/${id}`);
}
