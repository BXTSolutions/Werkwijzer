import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/permissions";
import { formatDayLabel, getAmsterdamToday, toDateKey } from "@/lib/dates";
import { resolvePackErrorPeriod } from "@/lib/pack-error-period";
import { PackErrorFilters } from "@/components/pakfouten/pack-error-filters";
import { PackErrorList } from "@/components/pakfouten/pack-error-list";

export default async function MijnPakfoutenPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string; start?: string }>;
}) {
  const user = await requireStaff();
  const params = await searchParams;
  const period = resolvePackErrorPeriod(params, getAmsterdamToday());

  // Alleen de eigen pakfouten; medewerkers kunnen ze alleen inzien.
  const packErrors = await prisma.packError.findMany({
    where: { userId: user.id, date: { gte: period.from, lte: period.to } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="flex flex-col gap-6">
      <PackErrorFilters
        mode={period.mode}
        label={period.label}
        prevKey={period.prevKey}
        nextKey={period.nextKey}
      />

      <PackErrorList
        rows={packErrors.map((p) => ({
          id: p.id,
          userId: p.userId,
          studentName: "",
          dateKey: toDateKey(p.date),
          dateLabel: formatDayLabel(p.date),
          description: p.description,
        }))}
        periodLabel={period.label}
      />
    </div>
  );
}