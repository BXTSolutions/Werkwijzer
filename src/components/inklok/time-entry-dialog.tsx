"use client";

import { useState } from "react";
import { Clock, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatClockDayLabel, toDatetimeLocalValue } from "@/lib/dates";
import { durationHours, formatDuration } from "@/lib/hours";
import type { TimeEntryRow } from "./time-entry-list";

/** Knoppen onderin: allemaal even hoog, afgerond en met dezelfde lettergrootte. */
const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";
const DANGER_BUTTON =
  "h-11 rounded-xl border-destructive/30 bg-destructive/5 px-4 text-base font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive";
const FIELD = "block h-12 w-full max-w-full overflow-hidden rounded-xl px-4 text-base font-medium";

export function TimeEntryDialog({
  open,
  onOpenChange,
  entry,
  onSave,
  onDelete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: TimeEntryRow;
  onSave: (entryId: string, clockInIso: string, clockOutIso: string | null) => Promise<{ error?: string }>;
  onDelete: (entryId: string) => Promise<void>;
}) {
  const [clockIn, setClockIn] = useState(toDatetimeLocalValue(new Date(entry.clockIn)));
  const [clockOut, setClockOut] = useState(
    entry.clockOut ? toDatetimeLocalValue(new Date(entry.clockOut)) : ""
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSave() {
    setError(null);
    setPending(true);
    const clockInIso = new Date(clockIn).toISOString();
    const clockOutIso = clockOut ? new Date(clockOut).toISOString() : null;
    const result = await onSave(entry.id, clockInIso, clockOutIso);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onOpenChange(false);
  }

  async function handleDelete() {
    setPending(true);
    await onDelete(entry.id);
    setPending(false);
    onOpenChange(false);
  }

  // Totale duur, live bijgewerkt terwijl je de tijden aanpast.
  const start = clockIn ? new Date(clockIn) : null;
  const end = clockOut ? new Date(clockOut) : null;
  const totalLabel =
    start && end && end > start && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())
      ? formatDuration(durationHours(start, end))
      : "—";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-2xl">
        {/* Kop: wie en welke dag, met de totale duur rechts. */}
        <DialogHeader className="flex-row items-center justify-between gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Clock className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-xl font-semibold tracking-tight">Registratie bewerken</DialogTitle>
              <p className="truncate text-sm text-muted-foreground">
                {entry.employeeName ? `${entry.employeeName} · ` : ""}
                {formatClockDayLabel(new Date(entry.clockIn))}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Totaal</span>
            <span className="text-lg font-semibold tabular-nums">{totalLabel}</span>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
          {/* Ingeklokt en uitgeklokt van links naar rechts. */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="entryClockIn" className="text-sm font-semibold">
                Ingeklokt
              </Label>
              <Input
                id="entryClockIn"
                type="datetime-local"
                value={clockIn}
                onChange={(e) => setClockIn(e.target.value)}
                className={FIELD}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="entryClockOut" className="text-sm font-semibold">
                Uitgeklokt
              </Label>
              <Input
                id="entryClockOut"
                type="datetime-local"
                value={clockOut}
                onChange={(e) => setClockOut(e.target.value)}
                className={FIELD}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Laat uitgeklokt leeg als de medewerker nog ingeklokt is.</p>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
          <div className="flex sm:min-h-24 flex-col-reverse items-stretch gap-3 px-4 py-4 sm:px-8 sm:py-6 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              disabled={pending}
              className={cn(DANGER_BUTTON, "sm:flex-none")}
            >
              <Trash2 data-icon="inline-start" />
              Verwijderen
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className={cn(ACTION_BUTTON, "flex-1 bg-background sm:flex-none")}
              >
                Annuleren
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={pending}
                className={cn(ACTION_BUTTON, "min-w-32 flex-1 sm:flex-none")}
              >
                {pending ? "Opslaan…" : "Opslaan"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}