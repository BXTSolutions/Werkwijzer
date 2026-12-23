import { prisma } from "@/lib/db";
import {
  addUTCDays,
  formatDateWithYear,
  formatDayLabel,
  formatWeekRangeLabel,
  getAmsterdamToday,
  getMonthShort,
  getWeekDays,
  getWeekStart,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";
import { materializePermanentShiftsForWeek } from "@/lib/permanent-shifts";
import { getStaffColorIndexes } from "@/lib/staff-colors";
import { withLastStaffAtBottom } from "@/lib/staff-order";
import { RoosterGrid } from "@/components/rooster/rooster-grid";
import { WorkshopsPopup, type PopupWorkshop } from "@/components/workshops/workshops-popup";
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

  // Workshops van deze periode voor de knop "Workshops!" (gesorteerd op datum, zonder dubbelen).
  const seen = new Set<string>();
  const workshopList: PopupWorkshop[] = [];
  for (const w of workshops) {
    if (seen.has(w.id)) continue;
    if (dayKey && toDateKey(w.date) !== dayKey) continue; // dagweergave: alleen die dag
    seen.add(w.id);
    workshopList.push({
      id: w.id,
      name: w.name,
      dateLabel: formatDayLabel(w.date),
      day: w.date.getUTCDate(),
      month: getMonthShort(w.date),
      time: formatWorkshopTime(w.startTime, w.endTime) || null,
    });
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
        afterLabel={
          <WorkshopsPopup
            workshops={workshopList}
            periodLabel={dayKey ? formatDateWithYear(parseDateKey(dayKey)) : formatWeekRangeLabel(weekStart)}
          />
        }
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

      <RoosterGrid
        weekStartKey={weekStartKey}
        onlyDayKey={dayKey}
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
