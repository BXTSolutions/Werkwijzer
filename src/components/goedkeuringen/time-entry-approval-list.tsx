"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { formatClockDayLabel, formatClockTime } from "@/lib/dates";
import { durationHours, formatDuration } from "@/lib/hours";
import { TimeEntryApprovalDialog, type PendingTimeEntry } from "./time-entry-approval-dialog";

/** Ingediende tijden als kaarten, twee naast elkaar. */
export function TimeEntryApprovalList({
  entries,
  onApprove,
  onReject,
}: {
  entries: PendingTimeEntry[];
  onApprove: (
    entryId: string,
    correctionMinutes: number,
    reviewNote: string | null,
    breakMinutes: number
  ) => Promise<{ error?: string } | undefined>;
  onReject: (entryId: string) => Promise<void>;
}) {
  const [selected, setSelected] = useState<PendingTimeEntry | null>(null);
  const router = useRouter();

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {entries.map((entry) => {
        const clockIn = new Date(entry.clockIn);
        const clockOut = new Date(entry.clockOut);
        return (
          <div key={entry.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-lg font-semibold">{entry.employeeName}</span>
                <span className="text-sm text-muted-foreground">{formatClockDayLabel(clockIn)}</span>
              </div>
              <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                {formatDuration(durationHours(clockIn, clockOut))}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3 text-base">
              <span className="text-muted-foreground">Ingeklokt</span>
              <span className="font-semibold tabular-nums">
                {formatClockTime(clockIn)} - {formatClockTime(clockOut)}
              </span>
            </div>
            <Button onClick={() => setSelected(entry)} className="h-11 rounded-xl text-base font-semibold">
              Beoordelen
            </Button>
          </div>
        );
      })}

      {selected && (
        <TimeEntryApprovalDialog
          open
          onOpenChange={(open) => {
            if (!open) {
              setSelected(null);
              router.refresh();
            }
          }}
          entry={selected}
          onApprove={onApprove}
          onReject={onReject}
        />
      )}
    </div>
  );
}