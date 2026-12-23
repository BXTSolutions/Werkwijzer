"use client";

import { useActionState, useEffect, useState } from "react";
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
import { Repeat, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  saveShift,
  deleteShift,
  deletePermanentShift,
  type ActionState,
} from "@/app/(admin)/rooster/actions";
import { formatTime, getWeekdayFullLabel, parseDateKey } from "@/lib/dates";
import type { ShiftItem } from "./types";

/** Alle knoppen onderin hebben dezelfde hoogte, afronding en lettergrootte. */
const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";
const DANGER_BUTTON =
  "h-11 rounded-xl border-destructive/30 bg-destructive/5 px-4 text-base font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive";

export function ShiftDialog({
  open,
  onOpenChange,
  staffId,
  staffName,
  dateKey,
  dateLabel,
  shift,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staffId: string;
  staffName: string;
  dateKey: string;
  dateLabel: string;
  shift: ShiftItem | null;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveShift, undefined);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [bulkDeleteChecked, setBulkDeleteChecked] = useState(false);
  const [bulkDeletePending, setBulkDeletePending] = useState(false);
  const [startTime, setStartTime] = useState(shift ? formatTime(new Date(shift.startTime)) : "09:00");
  const [endTime, setEndTime] = useState(shift ? formatTime(new Date(shift.endTime)) : "17:00");
  const [breakMinutes, setBreakMinutes] = useState(String(shift?.breakMinutes ?? 0));
  const [permanent, setPermanent] = useState(false);

  useEffect(() => {
    if (state && !state.error) {
      onOpenChange(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function handleDelete() {
    if (!shift) return;
    await deleteShift(shift.id);
    onOpenChange(false);
  }

  async function handleDeleteAllPermanent() {
    if (!shift?.permanentShiftId || !bulkDeleteChecked) return;
    setBulkDeletePending(true);
    await deletePermanentShift(shift.permanentShiftId);
    onOpenChange(false);
  }

  const weekdayLabel = getWeekdayFullLabel(parseDateKey(dateKey));
  const canMakePermanent = !shift || !shift.permanentShiftId;

  // Totale duur (eind min start min pauze), live bijgewerkt terwijl je typt.
  const toMinutes = (value: string) => {
    const [h, m] = value.split(":").map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
  };
  const startMin = toMinutes(startTime);
  const endMin = toMinutes(endTime);
  const totalMin =
    startMin !== null && endMin !== null && endMin > startMin
      ? Math.max(0, endMin - startMin - (Number(breakMinutes) || 0))
      : null;
  const durationLabel =
    totalMin === null
      ? "—"
      : `${Math.floor(totalMin / 60)} u${totalMin % 60 ? ` ${totalMin % 60} min` : ""}`;

  if (shift?.permanentShiftId && confirmBulkDelete) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hele reeks verwijderen</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Dit verwijdert alle nog komende {weekdayLabel}-diensten van {staffName} uit dit
              vaste patroon. Andere dagen (bijvoorbeeld een andere weekdag) blijven gewoon
              staan. Diensten die al zijn geweest blijven ook staan.
            </p>
            <label className="flex items-start gap-2.5 rounded-lg border p-3 text-sm">
              <Checkbox
                checked={bulkDeleteChecked}
                onCheckedChange={(checked) => setBulkDeleteChecked(checked === true)}
                className="mt-0.5"
              />
              <span>
                Weet je zeker dat je alle {weekdayLabel}-diensten van {staffName} wilt
                verwijderen? Dit kan je niet ongedaan maken.
              </span>
            </label>
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmBulkDelete(false)}
              className={ACTION_BUTTON}
            >
              Annuleren
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={!bulkDeleteChecked || bulkDeletePending}
              onClick={handleDeleteAllPermanent}
              className={ACTION_BUTTON}
            >
              {bulkDeletePending ? "Verwijderen…" : "Hele reeks verwijderen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <form action={action} className="flex flex-col">
          {shift && <input type="hidden" name="id" value={shift.id} />}
          <input type="hidden" name="assignedUserId" value={staffId} />
          <input type="hidden" name="date" value={dateKey} />
          {permanent && canMakePermanent && <input type="hidden" name="permanent" value="on" />}

          {/* Kop: wie en welke dag, met de totale duur rechts. */}
          <DialogHeader className="flex-row items-center justify-between gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-xl font-semibold tracking-tight">
                {shift ? "Dienst bewerken" : "Dienst toevoegen"}
              </DialogTitle>
              <p className="text-sm text-muted-foreground">
                {staffName} · {dateLabel}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end">
              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Totaal
              </span>
              <span className="text-lg font-semibold tabular-nums">{durationLabel}</span>
            </div>
          </DialogHeader>

          <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
            {/* Tijden van links naar rechts. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="startTime" className="text-sm font-semibold">
                  Starttijd
                </Label>
                <Input
                  id="startTime"
                  name="startTime"
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="block h-12 w-full max-w-full overflow-hidden rounded-xl px-4 text-base font-medium"
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="endTime" className="text-sm font-semibold">
                  Eindtijd
                </Label>
                <Input
                  id="endTime"
                  name="endTime"
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="block h-12 w-full max-w-full overflow-hidden rounded-xl px-4 text-base font-medium"
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="breakMinutes" className="text-sm font-semibold">
                  Pauze (minuten)
                </Label>
                <Input
                  id="breakMinutes"
                  name="breakMinutes"
                  type="number"
                  min={0}
                  max={240}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(e.target.value)}
                  className="h-12 rounded-xl px-4 text-base font-medium"
                />
              </div>
            </div>

            {/* Notities links, vaste uren rechts. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_16rem]">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="notes" className="text-sm font-semibold">
                  Notities
                </Label>
                <Textarea
                  id="notes"
                  name="notes"
                  defaultValue={shift?.notes ?? ""}
                  placeholder="Bijvoorbeeld: sleutel ophalen, andere taak…"
                  className="min-h-28 rounded-xl px-4 py-3 text-base"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold">Herhaling</span>
                {canMakePermanent ? (
                  <button
                    type="button"
                    aria-pressed={permanent}
                    onClick={() => setPermanent((value) => !value)}
                    className={cn(
                      "flex min-h-28 flex-1 flex-col items-start justify-between gap-3 rounded-xl border-2 p-4 text-left transition-colors",
                      permanent
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-dashed bg-background text-muted-foreground hover:border-primary/40 hover:bg-primary/5"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-lg",
                        permanent ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Repeat className="size-5" strokeWidth={2.25} />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-base font-semibold text-foreground">Vaste uren</span>
                      <span className="text-sm">
                        {permanent ? `Elke ${weekdayLabel} terugkerend` : `Elke ${weekdayLabel} herhalen`}
                      </span>
                    </span>
                  </button>
                ) : (
                  <div className="flex min-h-28 flex-1 flex-col items-start justify-between gap-3 rounded-xl border-2 border-primary/40 bg-primary/10 p-4">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                      <Repeat className="size-5" strokeWidth={2.25} />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-base font-semibold">Vaste uren</span>
                      <span className="text-sm text-muted-foreground">Elke {weekdayLabel} (vast patroon)</span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {shift && typeof shift.correctionMinutes === "number" && (
              <div className="rounded-xl border bg-muted/40 p-4 text-sm">
                <p className="font-medium">
                  Tijd aangepast
                  {shift.correctionMinutes !== 0 &&
                    ` (${shift.correctionMinutes > 0 ? "+" : ""}${shift.correctionMinutes} min)`}
                </p>
                {shift.correctionNote && <p className="mt-1 text-muted-foreground">{shift.correctionNote}</p>}
              </div>
            )}

            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          </div>

          <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
            <div className="flex sm:min-h-24 flex-col-reverse items-stretch gap-3 px-4 py-4 sm:px-8 sm:py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {shift && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDelete}
                    className={cn(DANGER_BUTTON, "flex-1 sm:flex-none")}
                  >
                    <Trash2 data-icon="inline-start" />
                    Verwijderen
                  </Button>
                  {shift.permanentShiftId && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setConfirmBulkDelete(true)}
                      className={cn(DANGER_BUTTON, "flex-1 sm:flex-none")}
                    >
                      <Repeat data-icon="inline-start" />
                      Hele reeks verwijderen
                    </Button>
                  )}
                </>
              )}
            </div>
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
                type="submit"
                disabled={pending}
                className={cn(ACTION_BUTTON, "min-w-32 flex-1 sm:flex-none")}
              >
                {pending ? "Opslaan…" : "Opslaan"}
              </Button>
            </div>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}