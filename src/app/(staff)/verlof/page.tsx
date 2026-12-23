import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatLeaveRangeLabel } from "@/lib/dates";
import { CalendarOff } from "lucide-react";
import { SectionHeader } from "@/components/inklok/section-header";
import { LeaveForm } from "./leave-form";
import { CancelLeaveButton } from "@/components/verlof/cancel-leave-button";

const TYPE_LABEL: Record<string, string> = { VERLOF: "Verlof", ZIEK: "Ziekmelding" };
const STATUS_LABEL: Record<string, string> = {
  PENDING: "In afwachting",
  APPROVED: "Goedgekeurd",
  REJECTED: "Afgewezen",
};

const STATUS_STYLE: Record<string, { pill: string; dot: string }> = {
  PENDING: { pill: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200", dot: "bg-amber-500" },
  APPROVED: { pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200", dot: "bg-emerald-500" },
  REJECTED: { pill: "bg-muted text-muted-foreground", dot: "bg-muted-foreground/50" },
};

export default async function VerlofPage() {
  const session = await auth();
  const userId = session!.user.id;

  const requests = await prisma.leaveRequest.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-10">
      <LeaveForm />

      <section className="flex flex-col gap-4">
        <SectionHeader
          icon={CalendarOff}
          title="Mijn aanvragen"
          subtitle={
            requests.length === 0
              ? "Je hebt nog geen verlof of ziekmeldingen ingediend"
              : `${requests.length} ${requests.length === 1 ? "aanvraag" : "aanvragen"}`
          }
        />

        {requests.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center text-base text-muted-foreground">
            Je hebt nog geen verlof of ziekmeldingen ingediend.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {requests.map((request) => (
              <div key={request.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-lg font-semibold">{TYPE_LABEL[request.type]}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatLeaveRangeLabel(
                        request.startDate,
                        request.endDate,
                        request.startTime,
                        request.endTime
                      )}
                    </span>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${STATUS_STYLE[request.status].pill}`}
                  >
                    <span className={`size-2 rounded-full ${STATUS_STYLE[request.status].dot}`} />
                    {STATUS_LABEL[request.status]}
                  </span>
                </div>
                {request.reason && (
                  <p className="rounded-xl bg-muted/50 px-4 py-3 text-base text-muted-foreground">
                    {request.reason}
                  </p>
                )}
                {request.status === "PENDING" && <CancelLeaveButton leaveId={request.id} />}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}