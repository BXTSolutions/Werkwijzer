import { prisma } from "@/lib/db";
import { ClipboardCheck } from "lucide-react";
import { SectionHeader } from "@/components/inklok/section-header";
import { formatLeaveRangeLabel, formatTime, getAmsterdamDateKey, parseDateKey, toDateKey } from "@/lib/dates";
import { ApprovalButtons } from "@/components/goedkeuringen/approval-buttons";
import { TimeEntryApprovalList } from "@/components/goedkeuringen/time-entry-approval-list";
import {
  approveLeave,
  rejectLeave,
  approveTimeEntryRequest,
  rejectTimeEntryRequest,
} from "@/app/(admin)/goedkeuringen/actions";

const TYPE_LABEL: Record<string, string> = { VERLOF: "Verlof", ZIEK: "Ziekmelding" };

/** Openstaande aanvragen (ingediende tijden en verlof); staat bovenaan de Uren-pagina. */
export async function GoedkeuringenSection() {
  const [leaveRequests, pendingTimeEntries] = await Promise.all([
    prisma.leaveRequest.findMany({
      where: { status: "PENDING", type: "VERLOF" },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.timeEntry.findMany({
      where: { status: "PENDING" },
      include: { user: { select: { name: true } } },
      orderBy: { submittedAt: "asc" },
    }),
  ]);

  // Eén query voor de eventueel geplande diensten van alle ingediende tijden samen,
  // in plaats van een aparte query per registratie.
  const entryDateKeys = pendingTimeEntries.map((e) => getAmsterdamDateKey(e.clockIn));
  const relevantShifts =
    pendingTimeEntries.length > 0
      ? await prisma.shift.findMany({
          where: {
            assignedUserId: { in: [...new Set(pendingTimeEntries.map((e) => e.userId))] },
            date: {
              gte: parseDateKey(entryDateKeys.reduce((min, k) => (k < min ? k : min))),
              lte: parseDateKey(entryDateKeys.reduce((max, k) => (k > max ? k : max))),
            },
          },
        })
      : [];
  const shiftByUserDate = new Map(
    relevantShifts.map((s) => [`${s.assignedUserId}_${toDateKey(s.date)}`, s])
  );

  const timeEntriesWithSchedule = pendingTimeEntries.map((entry) => {
    const dateKey = getAmsterdamDateKey(entry.clockIn);
    const shift = shiftByUserDate.get(`${entry.userId}_${dateKey}`);
    return {
      id: entry.id,
      employeeName: entry.user.name,
      clockIn: entry.clockIn.toISOString(),
      clockOut: entry.clockOut!.toISOString(),
      scheduledStartTime: shift ? formatTime(shift.startTime) : null,
      scheduledEndTime: shift ? formatTime(shift.endTime) : null,
    };
  });

  const hasNothing = leaveRequests.length === 0 && timeEntriesWithSchedule.length === 0;

  return (
    <section className="flex flex-col gap-6">
      <SectionHeader
        icon={ClipboardCheck}
        title="Goedkeuringen"
        subtitle={
          hasNothing
            ? "Er staan geen aanvragen open"
            : `${timeEntriesWithSchedule.length + leaveRequests.length} open ter goedkeuring`
        }
      />

      {hasNothing && (
        <div className="rounded-2xl border border-dashed p-8 text-center text-base text-muted-foreground">
          Er staan geen aanvragen open ter goedkeuring.
        </div>
      )}

      {timeEntriesWithSchedule.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">Ingediende tijden</h3>
          <TimeEntryApprovalList
            entries={timeEntriesWithSchedule}
            onApprove={approveTimeEntryRequest}
            onReject={rejectTimeEntryRequest}
          />
        </div>
      )}

      {leaveRequests.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">Verlofaanvragen</h3>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {leaveRequests.map((request) => (
              <div key={request.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-base font-semibold">{request.user.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatLeaveRangeLabel(
                        request.startDate,
                        request.endDate,
                        request.startTime,
                        request.endTime
                      )}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                    {TYPE_LABEL[request.type]}
                  </span>
                </div>
                {request.reason && (
                  <p className="rounded-lg bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                    {request.reason}
                  </p>
                )}
                <ApprovalButtons
                  onApprove={approveLeave.bind(null, request.id)}
                  onReject={rejectLeave.bind(null, request.id)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}