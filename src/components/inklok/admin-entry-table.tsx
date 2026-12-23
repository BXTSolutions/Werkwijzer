"use client";

import { cn } from "@/lib/utils";
import { formatClockDayLabel, formatClockTime } from "@/lib/dates";
import { durationHours, formatDuration } from "@/lib/hours";
import type { TimeEntryRow } from "./time-entry-list";

const STATUS: Record<string, { label: string; className: string; dot: string }> = {
  APPROVED: {
    label: "Goedgekeurd",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
    dot: "bg-emerald-500",
  },
  PENDING: {
    label: "In afwachting",
    className: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200",
    dot: "bg-amber-500",
  },
};

function Pill({ className, dot, children }: { className: string; dot: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium", className)}>
      <span className={cn("size-2 rounded-full", dot)} />
      {children}
    </span>
  );
}

/** Ruime, moderne tabel met registraties voor de beheerder (alleen op bredere schermen). */
export function AdminEntryTable({
  entries,
  onSelect,
}: {
  entries: TimeEntryRow[];
  onSelect: (entry: TimeEntryRow) => void;
}) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center text-base text-muted-foreground">
        Geen registraties in deze periode.
      </div>
    );
  }

  const head = "px-5 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase";

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b bg-muted/40">
            <th className={head}>Medewerker</th>
            <th className={head}>Datum</th>
            <th className={head}>Ingeklokt</th>
            <th className={head}>Uitgeklokt</th>
            <th className={head}>Duur</th>
            <th className={head}>Status</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const clockIn = new Date(entry.clockIn);
            const clockOut = entry.clockOut ? new Date(entry.clockOut) : null;
            return (
              <tr
                key={entry.id}
                onClick={() => onSelect(entry)}
                className="cursor-pointer border-b transition-colors last:border-b-0 hover:bg-primary/5"
              >
                <td className="px-5 py-4 text-base font-semibold">{entry.employeeName}</td>
                <td className="px-5 py-4 text-base">{formatClockDayLabel(clockIn)}</td>
                <td className="px-5 py-4 text-base tabular-nums">{formatClockTime(clockIn)}</td>
                <td className="px-5 py-4 text-base tabular-nums">
                  {clockOut ? (
                    formatClockTime(clockOut)
                  ) : (
                    <Pill className="bg-primary/10 text-primary" dot="bg-primary">
                      Nog bezig
                    </Pill>
                  )}
                </td>
                <td className="px-5 py-4 text-base font-medium">
                  {clockOut ? formatDuration(durationHours(clockIn, clockOut)) : "—"}
                </td>
                <td className="px-5 py-4">
                  {entry.status ? (
                    <div className="flex flex-col items-start gap-1">
                      <Pill className={STATUS[entry.status].className} dot={STATUS[entry.status].dot}>
                        {STATUS[entry.status].label}
                      </Pill>
                      {entry.status === "APPROVED" && !!entry.correctionMinutes && (
                        <span className="text-xs text-muted-foreground">
                          Correctie: {entry.correctionMinutes > 0 ? "+" : ""}
                          {entry.correctionMinutes} min
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
