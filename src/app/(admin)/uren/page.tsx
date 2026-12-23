import { prisma } from "@/lib/db";
import { addUTCDays, formatDayLabel, getAmsterdamToday, getWeekStart, parseDateKey } from "@/lib/dates";
import { durationHours, formatDuration, hasShiftEnded, shiftHours } from "@/lib/hours";
import { UrenFilters } from "@/components/uren/uren-filters";
import { GoedkeuringenSection } from "@/components/goedkeuringen/goedkeuringen-section";
import { Clock, UserRound } from "lucide-react";
import { SectionHeader } from "@/components/inklok/section-header";

export default async function UrenPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; userId?: string }>;
}) {
  const params = await searchParams;
  const defaultFrom = getWeekStart(getAmsterdamToday());
  const from = params.from ? parseDateKey(params.from) : defaultFrom;
  const to = params.to ? parseDateKey(params.to) : addUTCDays(defaultFrom, 6);

  const [staff, allShifts] = await Promise.all([
    prisma.user.findMany({
      where: { role: "STAFF", isActive: true },
      orderBy: { name: "asc" },
    }),
    prisma.shift.findMany({
      where: { date: { gte: from, lte: to }, status: "PUBLISHED" },
      orderBy: { date: "asc" },
    }),
  ]);
  const shifts = allShifts.filter(hasShiftEnded);

  const hoursByUser = new Map<string, number>();
  for (const shift of shifts) {
    if (!shift.assignedUserId) continue;
    const hours = shiftHours(shift.startTime, shift.endTime, shift.breakMinutes, shift.hoursBreakMinutes);
    hoursByUser.set(shift.assignedUserId, (hoursByUser.get(shift.assignedUserId) ?? 0) + hours);
  }

  const selectedStaff = params.userId ? staff.find((s) => s.id === params.userId) : undefined;
  const selectedShifts = selectedStaff
    ? shifts.filter((shift) => shift.assignedUserId === selectedStaff.id)
    : [];
  const selectedTotalHours = selectedShifts.reduce(
    (sum, shift) => sum + shiftHours(shift.startTime, shift.endTime, shift.breakMinutes, shift.hoursBreakMinutes),
    0
  );

  const head = "px-5 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase";

  return (
    <div className="flex flex-col gap-10">
      <GoedkeuringenSection />

      <section className="flex flex-col gap-4">
        <SectionHeader
          icon={Clock}
          title="Gewerkte uren"
          subtitle={`${formatDayLabel(from)} t/m ${formatDayLabel(to)}`}
        />
        <UrenFilters staff={staff.map((s) => ({ id: s.id, name: s.name }))} />

        <div className="overflow-hidden rounded-2xl border bg-card">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b bg-muted/40">
                <th className={head}>Medewerker</th>
                <th className={`${head} text-right`}>Gewerkte uren</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((member) => {
                const hours = hoursByUser.get(member.id) ?? 0;
                return (
                  <tr key={member.id} className="border-b last:border-b-0 transition-colors hover:bg-primary/5">
                    <td className="px-5 py-4 text-base font-semibold">{member.name}</td>
                    <td className="px-5 py-4 text-right text-base font-medium tabular-nums">
                      {formatDuration(hours)}
                    </td>
                  </tr>
                );
              })}
              {staff.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-5 py-10 text-center text-base text-muted-foreground">
                    Nog geen medewerkers.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-muted-foreground">
          Gebaseerd op gepubliceerde diensten in de gekozen periode waarvan de eindtijd al is
          verstreken, of die al zijn goedgekeurd via een inkloktijd. Concept-diensten en diensten
          die nog moeten plaatsvinden en nog niet zijn goedgekeurd tellen nog niet mee.
        </p>
      </section>

      {selectedStaff && (
        <section className="flex flex-col gap-4">
          <SectionHeader
            icon={UserRound}
            title={`Overzicht ${selectedStaff.name}`}
            subtitle="Gewerkte uren per dag in de gekozen periode"
          />

          <div className="flex items-center justify-between rounded-2xl border bg-card px-4 py-4 sm:px-6 sm:py-5">
            <span className="text-base text-muted-foreground">Totaal gewerkt</span>
            <span className="text-3xl font-semibold tracking-tight">{formatDuration(selectedTotalHours)}</span>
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
                {selectedShifts.map((shift) => (
                  <tr key={shift.id} className="border-b last:border-b-0 transition-colors hover:bg-primary/5">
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
                {selectedShifts.length === 0 && (
                  <tr>
                    <td colSpan={2} className="px-5 py-10 text-center text-base text-muted-foreground">
                      Geen gewerkte diensten in deze periode.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}