import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DashboardStats, Wish } from "@/types";

/** Admin-only data access. Callers must already be authenticated (middleware). */

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = createAdminClient();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const counts = async (filter: (q: any) => any) => {
    let query = supabase
      .from("wishes")
      .select("*", { count: "exact", head: true });
    query = filter(query);
    const { count } = await query;
    return count ?? 0;
  };

  const [totalWishes, pending, approved, rejected, pinned, featured, today] =
    await Promise.all([
      counts((q) => q),
      counts((q) => q.eq("status", "pending")),
      counts((q) => q.eq("status", "approved")),
      counts((q) => q.eq("status", "rejected")),
      counts((q) => q.eq("is_pinned", true)),
      counts((q) => q.eq("is_featured", true)),
      counts((q) => q.gte("created_at", startOfDay.toISOString())),
    ]);

  return { totalWishes, pending, approved, rejected, pinned, featured, today };
}

/** Fetch wishes by status (or all), newest first. */
export async function getWishesByStatus(
  status?: "pending" | "approved" | "rejected",
): Promise<Wish[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("wishes")
    .select("*")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data } = await query;
  return (data as Wish[]) ?? [];
}

/** Daily submission counts for the last N days (for the analytics chart). */
export async function getDailySubmissions(
  days = 14,
): Promise<{ date: string; count: number }[]> {
  const supabase = createAdminClient();
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const { data } = await supabase
    .from("wishes")
    .select("created_at")
    .gte("created_at", since.toISOString());

  const buckets = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const row of data ?? []) {
    const key = new Date(row.created_at).toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  return Array.from(buckets.entries()).map(([date, count]) => ({ date, count }));
}

/** Most active hour of day across all submissions. */
export async function getMostActiveHour(): Promise<number | null> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("wishes").select("created_at");
  if (!data || data.length === 0) return null;
  const hours = new Array(24).fill(0);
  for (const row of data) hours[new Date(row.created_at).getHours()]++;
  let max = 0;
  let hour = 0;
  hours.forEach((c, h) => {
    if (c > max) {
      max = c;
      hour = h;
    }
  });
  return hour;
}
