"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { formatClockDayLabel, formatClockTime } from "@/lib/dates";
import { durationHours, formatDuration } from "@/lib/hours";
import { TimeEntryApprovalDialog, type PendingTimeEntry } from "./time-entry-approval-dialog";

/** Ingediende tijden als kaarten, drie naast elkaar. */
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
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {entries.map((entry) => {
        const clockIn = new Date(entry.clockIn);
        const clockOut = new Date(entry.clockOut);
        return (
          <div key={entry.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-base font-semibold">{entry.employeeName}</span>
                <span className="text-sm text-muted-foreground">{formatClockDayLabel(clockIn)}</span>
              </div>
              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                {formatDuration(durationHours(clockIn, clockOut))}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Ingeklokt</span>
              <span className="font-semibold tabular-nums">
                {formatClockTime(clockIn)} - {formatClockTime(clockOut)}
              </span>
            </div>
            <Button onClick={() => setSelected(entry)} className="h-9 rounded-lg text-sm font-semibold">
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