import { getWishesByStatus } from "@/lib/admin-data";
import { WishModeration } from "@/components/admin/WishModeration";

export default async function PendingWishesPage() {
  const wishes = await getWishesByStatus("pending");
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Pending Wishes</h1>
        <p className="mt-1 text-sm text-white/50">
          Review and moderate newly submitted wishes.
        </p>
      </header>
      <WishModeration wishes={wishes} variant="pending" />
    </div>
  );
}
