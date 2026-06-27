import {
  Gift,
  Clock,
  CheckCircle2,
  XCircle,
  Pin,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { getDashboardStats, getWishesByStatus } from "@/lib/admin-data";
import { GlassCard } from "@/components/ui/GlassCard";
import { formatDateTime, truncate } from "@/lib/utils";

export default async function AdminDashboard() {
  const [stats, recent] = await Promise.all([
    getDashboardStats(),
    getWishesByStatus(),
  ]);

  const cards = [
    { label: "Total Wishes", value: stats.totalWishes, icon: Gift, color: "text-accent-violet" },
    { label: "Pending", value: stats.pending, icon: Clock, color: "text-amber-400" },
    { label: "Approved", value: stats.approved, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Rejected", value: stats.rejected, icon: XCircle, color: "text-red-400" },
    { label: "Pinned", value: stats.pinned, icon: Pin, color: "text-accent-blue" },
    { label: "Featured", value: stats.featured, icon: Sparkles, color: "text-fuchsia-400" },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-white/50">
          {stats.today} new {stats.today === 1 ? "wish" : "wishes"} today.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <GlassCard key={c.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/55">{c.label}</span>
                <Icon className={`h-4 w-4 ${c.color}`} />
              </div>
              <p className="mt-3 text-3xl font-semibold">{c.value}</p>
            </GlassCard>
          );
        })}
      </div>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-white/50" />
          <h2 className="text-sm font-medium text-white/70">Recent activity</h2>
        </div>
        <GlassCard className="divide-y divide-white/5">
          {recent.slice(0, 8).map((w) => (
            <div key={w.id} className="flex items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">
                  <span className="font-medium">{w.visitor_name}</span>{" "}
                  <span className="text-white/45">{truncate(w.wish, 60)}</span>
                </p>
                <p className="text-xs text-white/35">
                  {formatDateTime(w.created_at)}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  w.status === "approved"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : w.status === "rejected"
                      ? "bg-red-500/15 text-red-300"
                      : "bg-amber-500/15 text-amber-300"
                }`}
              >
                {w.status}
              </span>
            </div>
          ))}
          {recent.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-white/40">
              No wishes yet. Share your site to start collecting them!
            </p>
          )}
        </GlassCard>
      </section>
    </div>
  );
}
