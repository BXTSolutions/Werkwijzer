import { prisma } from "@/lib/db";
import { formatDayLabel, getAmsterdamToday, toDateKey } from "@/lib/dates";
import { resolvePackErrorPeriod } from "@/lib/pack-error-period";
import { PackErrorFilters } from "@/components/pakfouten/pack-error-filters";
import { AdminPackErrors } from "@/components/pakfouten/admin-pack-errors";

export default async function PakfoutenPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string; start?: string; userId?: string }>;
}) {
  const params = await searchParams;
  const today = getAmsterdamToday();
  const period = resolvePackErrorPeriod(params, today);

  const [staff, packErrors] = await Promise.all([
    prisma.user.findMany({
      where: { role: "STAFF", isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.packError.findMany({
      where: {
        date: { gte: period.from, lte: period.to },
        ...(params.userId ? { userId: params.userId } : {}),
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      include: { user: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PackErrorFilters
        mode={period.mode}
        label={period.label}
        prevKey={period.prevKey}
        nextKey={period.nextKey}
        staff={staff}
        userId={params.userId}
      />

      <AdminPackErrors
        rows={packErrors.map((p) => ({
          id: p.id,
          userId: p.userId,
          studentName: p.user.name,
          dateKey: toDateKey(p.date),
          dateLabel: formatDayLabel(p.date),
          description: p.description,
        }))}
        staff={staff}
        userId={params.userId}
        periodLabel={period.label}
        todayKey={toDateKey(today)}
      />
    </div>
  );
}