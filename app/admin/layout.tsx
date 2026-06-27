import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardStats } from "@/lib/admin-data";
import { Sidebar } from "@/components/admin/Sidebar";

// Admin must never be cached or statically rendered.
export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense-in-depth: middleware also guards, but verify here too.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const stats = await getDashboardStats();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar pendingCount={stats.pending} />
      <main className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
