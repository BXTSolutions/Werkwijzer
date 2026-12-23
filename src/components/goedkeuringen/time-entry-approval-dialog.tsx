"use client";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ClipboardCheck, Coffee, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatClockDayLabel, formatClockTime } from "@/lib/dates";
import { durationHours, formatDuration } from "@/lib/hours";

export type PendingTimeEntry = {
  id: string;
  employeeName: string;
  clockIn: string;
  clockOut: string;
  scheduledStartTime: string | null;
  scheduledEndTime: string | null;
};

export function TimeEntryApprovalDialog({
  open,
  onOpenChange,
  entry,
  onApprove,
  onReject,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: PendingTimeEntry;
  onApprove: (
    entryId: string,
    correctionMinutes: number,
    reviewNote: string | null,
    breakMinutes: number
  ) => Promise<{ error?: string } | undefined>;
  onReject: (entryId: string) => Promise<void>;
}) {
  const [correctionMinutes, setCorrectionMinutes] = useState("0");
  const [reviewNote, setReviewNote] = useState("");
  const [breakOn, setBreakOn] = useState(false);
  const [breakMinutes, setBreakMinutes] = useState("30");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);
  const [rejectChecked, setRejectChecked] = useState(false);
  const [rejectPending, setRejectPending] = useState(false);

  const clockIn = new Date(entry.clockIn);
  const clockOut = new Date(entry.clockOut);
  const correction = Number(correctionMinutes) || 0;
  const adjustedEnd = new Date(clockOut.getTime() + correction * 60_000);
  const pause = breakOn ? Math.max(0, Math.round(Number(breakMinutes) || 0)) : 0;
  const workedHours = Math.max(0, durationHours(clockIn, adjustedEnd) - pause / 60);

  async function handleApprove() {
    setError(null);
    setPending(true);
    const result = await onApprove(entry.id, correction, reviewNote.trim() || null, pause);
    setPending(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    onOpenChange(false);
  }

  async function handleReject() {
    if (!rejectChecked) return;
    setRejectPending(true);
    await onReject(entry.id);
    setRejectPending(false);
    onOpenChange(false);
  }

  const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";
  const DANGER_BUTTON =
    "h-11 rounded-xl border-destructive/30 bg-destructive/5 px-4 text-base font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive";

  if (confirmReject) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogHeader className="flex-row items-center gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <Trash2 className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-xl font-semibold tracking-tight">Tijd afwijzen</DialogTitle>
              <p className="text-sm text-muted-foreground">{entry.employeeName}</p>
            </div>
          </DialogHeader>
          <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
            <p className="text-sm text-muted-foreground">
              Deze registratie wordt volledig verwijderd en verdwijnt ook bij {entry.employeeName}{" "}
              uit het overzicht bij Inklokken.
            </p>
            <label className="flex items-start gap-2.5 rounded-xl border p-4 text-sm">
              <Checkbox
                checked={rejectChecked}
                onCheckedChange={(checked) => setRejectChecked(checked === true)}
                className="mt-0.5"
              />
              <span>Weet je zeker dat je deze registratie wilt afwijzen? Dit kan je niet ongedaan maken.</span>
            </label>
          </div>
          <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
            <div className="flex sm:min-h-24 items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmReject(false)}
                className={cn(ACTION_BUTTON, "bg-background")}
              >
                Terug
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={!rejectChecked || rejectPending}
                onClick={handleReject}
                className={ACTION_BUTTON}
              >
                {rejectPending ? "Afwijzen…" : "Afwijzen"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  const hasPlanned = entry.scheduledStartTime && entry.scheduledEndTime;
  const stat = "flex flex-col gap-1 rounded-xl bg-muted/50 px-4 py-3";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {/* Kop: wie en welke dag, met het gewerkte totaal rechts. */}
        <DialogHeader className="flex-row items-center justify-between gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ClipboardCheck className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-xl font-semibold tracking-tight">Tijd beoordelen</DialogTitle>
              <p className="truncate text-sm text-muted-foreground">
                {entry.employeeName} · {formatClockDayLabel(clockIn)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Gewerkt</span>
            <span className="text-lg font-semibold tabular-nums">
              {formatDuration(workedHours)}
            </span>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
          {/* Ingeklokt, uitgeklokt en gepland van links naar rechts. */}
          <div className={cn("grid grid-cols-1 gap-3", hasPlanned ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
            <div className={stat}>
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Ingeklokt</span>
              <span className="text-lg font-semibold tabular-nums">{formatClockTime(clockIn)}</span>
            </div>
            <div className={stat}>
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Uitgeklokt</span>
              <span className="text-lg font-semibold tabular-nums">{formatClockTime(clockOut)}</span>
            </div>
            {hasPlanned && (
              <div className={stat}>
                <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Gepland</span>
                <span className="text-lg font-semibold tabular-nums">
                  {entry.scheduledStartTime} - {entry.scheduledEndTime}
                </span>
              </div>
            )}
          </div>

          {/* Correctie en notities. */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[16rem_1fr]">
            <div className="flex flex-col gap-2">
              <Label htmlFor="correctionMinutes" className="text-sm font-semibold">
                Correctie (minuten)
              </Label>
              <Input
                id="correctionMinutes"
                type="number"
                step={1}
                value={correctionMinutes}
                onChange={(e) => setCorrectionMinutes(e.target.value)}
                className="block h-12 w-full max-w-full overflow-hidden rounded-xl px-4 text-base font-medium"
              />
              <p className="text-sm text-muted-foreground">
                Positief = erbij, negatief = eraf. Nieuwe eindtijd:{" "}
                <span className="font-semibold text-foreground">{formatClockTime(adjustedEnd)}</span>
              </p>

              {/* Pauze: gaat alleen van de gewerkte uren af, niet van de tijden in het rooster. */}
              <button
                type="button"
                onClick={() => setBreakOn((v) => !v)}
                aria-pressed={breakOn}
                className={cn(
                  "mt-2 flex h-12 items-center justify-center gap-2 rounded-xl border text-base font-semibold transition-colors",
                  breakOn
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-input bg-background text-foreground hover:bg-muted"
                )}
              >
                <Coffee className="size-5" />
                Pauze
              </button>
              {breakOn && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="breakMinutes" className="text-sm font-semibold">
                    Pauze (minuten)
                  </Label>
                  <Input
                    id="breakMinutes"
                    type="number"
                    min={0}
                    step={1}
                    value={breakMinutes}
                    onChange={(e) => setBreakMinutes(e.target.value)}
                    className="block h-12 w-full max-w-full overflow-hidden rounded-xl px-4 text-base font-medium"
                  />
                  <p className="text-sm text-muted-foreground">
                    Gaat alleen van de gewerkte uren af. In het rooster blijft de tijd staan.
                  </p>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="reviewNote" className="text-sm font-semibold">
                Notities
              </Label>
              <Textarea
                id="reviewNote"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Reden voor de aanpassing (optioneel)"
                className="min-h-28 rounded-xl px-4 py-3 text-base"
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
          <div className="flex sm:min-h-24 flex-col-reverse items-stretch gap-3 px-4 py-4 sm:px-8 sm:py-6 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmReject(true)}
              className={cn(DANGER_BUTTON, "sm:flex-none")}
            >
              <Trash2 data-icon="inline-start" />
              Afwijzen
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
                onClick={handleApprove}
                disabled={pending}
                className={cn(ACTION_BUTTON, "min-w-36 flex-1 sm:flex-none")}
              >
                {pending ? "Bezig…" : "Goedkeuren"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}