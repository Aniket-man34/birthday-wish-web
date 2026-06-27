import { Clock, Gift, CheckCircle2, Pin } from "lucide-react";
import {
  getDashboardStats,
  getDailySubmissions,
  getMostActiveHour,
} from "@/lib/admin-data";
import { GlassCard } from "@/components/ui/GlassCard";
import { BarChart } from "@/components/admin/BarChart";

export default async function AnalyticsPage() {
  const [stats, daily, activeHour] = await Promise.all([
    getDashboardStats(),
    getDailySubmissions(14),
    getMostActiveHour(),
  ]);

  const hourLabel =
    activeHour === null
      ? "—"
      : new Date(0, 0, 0, activeHour).toLocaleTimeString("en-US", {
          hour: "numeric",
          hour12: true,
        });

  const tiles = [
    { label: "Total wishes", value: stats.totalWishes, icon: Gift },
    { label: "Approved", value: stats.approved, icon: CheckCircle2 },
    { label: "Submitted today", value: stats.today, icon: Clock },
    { label: "Pinned", value: stats.pinned, icon: Pin },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="mt-1 text-sm text-white/50">
          Submission trends over the last 14 days.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => {
          const Icon = t.icon;
          return (
            <GlassCard key={t.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/55">{t.label}</span>
                <Icon className="h-4 w-4 text-accent-violet" />
              </div>
              <p className="mt-3 text-3xl font-semibold">{t.value}</p>
            </GlassCard>
          );
        })}
      </div>

      <GlassCard className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-sm font-medium text-white/70">Daily submissions</h2>
          <span className="text-xs text-white/40">
            Most active hour: <span className="text-white/70">{hourLabel}</span>
          </span>
        </div>
        <BarChart data={daily} />
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="mb-4 text-sm font-medium text-white/70">Status breakdown</h2>
        <div className="space-y-3">
          {[
            { label: "Approved", value: stats.approved, color: "bg-emerald-500" },
            { label: "Pending", value: stats.pending, color: "bg-amber-500" },
            { label: "Rejected", value: stats.rejected, color: "bg-red-500" },
          ].map((row) => {
            const pct = stats.totalWishes
              ? Math.round((row.value / stats.totalWishes) * 100)
              : 0;
            return (
              <div key={row.label}>
                <div className="mb-1 flex justify-between text-xs text-white/55">
                  <span>{row.label}</span>
                  <span>
                    {row.value} ({pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/5">
                  <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
