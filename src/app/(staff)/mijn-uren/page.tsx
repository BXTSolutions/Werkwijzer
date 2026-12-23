import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { addUTCDays, formatDayLabel, getAmsterdamToday, getWeekStart, parseDateKey } from "@/lib/dates";
import { durationHours, formatDuration, hasShiftEnded, shiftHours } from "@/lib/hours";
import { Clock } from "lucide-react";
import { SectionHeader } from "@/components/inklok/section-header";
import { PeriodFilter } from "@/components/layout/period-filter";

export default async function MijnUrenPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const session = await auth();
  const userId = session!.user.id;

  const params = await searchParams;
  const defaultFrom = getWeekStart(getAmsterdamToday());
  const from = params.from ? parseDateKey(params.from) : defaultFrom;
  const to = params.to ? parseDateKey(params.to) : addUTCDays(defaultFrom, 6);

  const allShifts = await prisma.shift.findMany({
    where: { assignedUserId: userId, date: { gte: from, lte: to }, status: "PUBLISHED" },
    orderBy: { date: "asc" },
  });
  const shifts = allShifts.filter(hasShiftEnded);

  const totalHours = shifts.reduce(
    (sum, shift) => sum + shiftHours(shift.startTime, shift.endTime, shift.breakMinutes, shift.hoursBreakMinutes),
    0
  );

  const head = "px-5 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase";

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        icon={Clock}
        title="Mijn uren"
        subtitle={`${formatDayLabel(from)} t/m ${formatDayLabel(to)}`}
      />

      <PeriodFilter />

      <div className="flex items-center justify-between rounded-2xl border bg-card px-4 py-4 sm:px-6 sm:py-5">
        <span className="text-base text-muted-foreground">Totaal gewerkt</span>
        <span className="text-3xl font-semibold tracking-tight">{formatDuration(totalHours)}</span>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className={head}>Datum</th>
              <th className={`${head} text-right`}>Uren</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((shift) => (
              <tr key={shift.id} className="border-b transition-colors last:border-b-0 hover:bg-primary/5">
                <td className="px-5 py-4 text-base font-semibold">{formatDayLabel(shift.date)}</td>
                <td className="px-5 py-4 text-right text-base font-medium tabular-nums">
                  {formatDuration(shiftHours(shift.startTime, shift.endTime, shift.breakMinutes, shift.hoursBreakMinutes))}
                  {shift.hoursBreakMinutes > 0 && (
                    <span className="block text-xs font-normal text-muted-foreground">
                      Rooster {formatDuration(durationHours(shift.startTime, shift.endTime) - shift.breakMinutes / 60)} − pauze {shift.hoursBreakMinutes} min
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {shifts.length === 0 && (
              <tr>
                <td colSpan={2} className="px-5 py-10 text-center text-base text-muted-foreground">
                  Geen gepubliceerde diensten in deze periode.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}