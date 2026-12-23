import { prisma } from "@/lib/db";
import {
  addUTCDays,
  getAmsterdamToday,
  getWeekDays,
  getWeekStart,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";
import { materializePermanentShiftsForWeek } from "@/lib/permanent-shifts";
import { getStaffColorIndexes } from "@/lib/staff-colors";
import { withLastStaffAtBottom } from "@/lib/staff-order";
import { RoosterGrid } from "@/components/rooster/rooster-grid";
import { WorkshopChip, type DayWorkshop } from "@/components/workshops/workshop-chip";
import { formatWorkshopTime } from "@/components/workshops/types";
import { Button } from "@/components/ui/button";
import { WeekNav } from "@/components/layout/week-nav";
import { CurrentWeekGuard } from "@/components/layout/current-week-guard";
import { publishWeek } from "./actions";

export default async function RoosterPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; dag?: string }>;
}) {
  const params = await searchParams;
  const dayKey = params.dag && /^\d{4}-\d{2}-\d{2}$/.test(params.dag) ? params.dag : null;
  const weekStart = dayKey
    ? getWeekStart(parseDateKey(dayKey))
    : params.week
      ? parseDateKey(params.week)
      : getWeekStart(getAmsterdamToday());
  const weekStartKey = toDateKey(weekStart);
  const days = getWeekDays(weekStart);
  const from = days[0];
  const to = days[6];

  await materializePermanentShiftsForWeek(weekStart);

  // Workshops van de getoonde week, plus altijd vandaag en morgen als je de huidige week bekijkt
  // (zodat een workshop van maandag al zichtbaar is op zondag).
  const today = getAmsterdamToday();
  const weekContainsToday = today >= from && today <= to;
  const workshopDateFilters = [
    { date: { gte: from, lte: to } },
    ...(weekContainsToday ? [{ date: { gte: today, lte: addUTCDays(today, 1) } }] : []),
  ];

  const [colorIndexes, staff, shifts, leaveRequests, workshops] = await Promise.all([
    getStaffColorIndexes(),
    prisma.user.findMany({
      where: { role: "STAFF", isActive: true },
      orderBy: [{ contractType: { sort: "desc", nulls: "last" } }, { name: "asc" }],
    }),
    prisma.shift.findMany({
      where: { date: { gte: from, lte: to } },
    }),
    prisma.leaveRequest.findMany({
      where: { status: "APPROVED", startDate: { lte: to }, endDate: { gte: from } },
    }),
    prisma.workshop.findMany({
      where: { OR: workshopDateFilters },
      select: { id: true, name: true, date: true, startTime: true, endTime: true },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const hasDraft = shifts.some((s) => s.status === "DRAFT");

  // Workshops per dag voor de dagkoppen; wat buiten de getoonde dagen valt (bv. morgen op een
  // zondag) komt als slanke regel onder de balk.
  const shownDayKeys = new Set(days.map(toDateKey));
  const workshopsByDay: Record<string, DayWorkshop[]> = {};
  const outsideWeek: (DayWorkshop & { dateKey: string })[] = [];
  const seen = new Set<string>();
  for (const w of workshops) {
    if (seen.has(w.id)) continue;
    seen.add(w.id);
    const entry = { id: w.id, name: w.name, time: formatWorkshopTime(w.startTime, w.endTime) || null };
    const key = toDateKey(w.date);
    if (shownDayKeys.has(key)) (workshopsByDay[key] ??= []).push(entry);
    else outsideWeek.push({ ...entry, dateKey: key });
  }

  return (
    <div className="flex flex-col gap-3">
      <CurrentWeekGuard
        basePath="/rooster"
        weekKey={weekStartKey}
        todayKey={toDateKey(today)}
        explicitWeek={Boolean(params.week)}
      />

      <WeekNav
        basePath="/rooster"
        weekStartKey={weekStartKey}
        dayKey={dayKey}
        todayKey={toDateKey(today)}
      >
        <form action={publishWeek.bind(null, weekStartKey)} className="w-full sm:w-auto">
          <Button
            type="submit"
            disabled={!hasDraft}
            className="h-11 w-full rounded-xl px-6 text-base font-semibold sm:w-auto"
          >
            {hasDraft ? "Publiceren" : "Gepubliceerd"}
          </Button>
        </form>
      </WeekNav>

      {outsideWeek.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {outsideWeek.map((w) => (
            <span key={w.id} className="inline-flex items-center gap-1.5">
              Workshop {w.dateKey === toDateKey(addUTCDays(today, 1)) ? "morgen" : w.dateKey}:
              <WorkshopChip workshop={w} />
            </span>
          ))}
        </div>
      )}

      <RoosterGrid
        weekStartKey={weekStartKey}
        onlyDayKey={dayKey}
        workshopsByDay={workshopsByDay}
        staff={withLastStaffAtBottom(staff).map((s) => ({
          id: s.id,
          name: s.name,
          contractType: s.contractType,
          colorIndex: colorIndexes.get(s.id) ?? 0,
        }))}
        shifts={shifts.map((s) => ({
          id: s.id,
          date: toDateKey(s.date),
          startTime: s.startTime.toISOString(),
          endTime: s.endTime.toISOString(),
          breakMinutes: s.breakMinutes,
          notes: s.notes,
          status: s.status,
          assignedUserId: s.assignedUserId,
          permanentShiftId: s.permanentShiftId,
          correctionMinutes: s.correctionMinutes,
          correctionNote: s.correctionNote,
        }))}
        leavePeriods={leaveRequests.map((l) => ({
          id: l.id,
          userId: l.userId,
          type: l.type,
          startDate: toDateKey(l.startDate),
          endDate: toDateKey(l.endDate),
          startTime: l.startTime,
          endTime: l.endTime,
          reason: l.reason,
        }))}
      />
    </div>
  );
}
