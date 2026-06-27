import { getWishesByStatus } from "@/lib/admin-data";
import { WishModeration } from "@/components/admin/WishModeration";

export default async function ApprovedWishesPage() {
  const wishes = await getWishesByStatus("approved");
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Approved Wishes</h1>
        <p className="mt-1 text-sm text-white/50">
          Live on the public wish wall. Edit, pin, feature, or remove.
        </p>
      </header>
      <WishModeration wishes={wishes} variant="approved" />
    </div>
  );
}
