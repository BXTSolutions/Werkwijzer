"use client";

import { useActionState, useEffect } from "react";
import { CalendarOff, Trash2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  updateLeavePeriod,
  deleteLeavePeriod,
  removeLeaveDay,
  type ActionState,
} from "@/app/(admin)/rooster/actions";
import { formatDayLabel, parseDateKey } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { LeavePeriod } from "./types";

const TYPE_LABEL: Record<string, string> = { VERLOF: "Verlof", ZIEK: "Ziekmelding" };

/** Knoppen onderin: allemaal even hoog, afgerond en met dezelfde lettergrootte. */
const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";
const DANGER_BUTTON =
  "h-11 rounded-xl border-destructive/30 bg-destructive/5 px-4 text-base font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive";
const FIELD = "h-12 rounded-xl px-4 text-base font-medium";

export function LeaveDialog({
  open,
  onOpenChange,
  staffName,
  leave,
  dateKey,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staffName: string;
  leave: LeavePeriod;
  /** De dag waarop is geklikt; die kun je los uit het verlof halen. */
  dateKey: string;
}) {
  const boundAction = updateLeavePeriod.bind(null, leave.id);
  const [state, action, pending] = useActionState<ActionState, FormData>(boundAction, undefined);

  useEffect(() => {
    if (state && !state.error) {
      onOpenChange(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function handleDelete() {
    await deleteLeavePeriod(leave.id);
    onOpenChange(false);
  }

  async function handleDeleteDay() {
    await removeLeaveDay(leave.id, dateKey);
    onOpenChange(false);
  }

  const multiDay = leave.startDate !== leave.endDate;
  const periodLabel = multiDay
    ? `${formatDayLabel(parseDateKey(leave.startDate))} t/m ${formatDayLabel(parseDateKey(leave.endDate))}`
    : formatDayLabel(parseDateKey(leave.startDate));
  const dayLabel = formatDayLabel(parseDateKey(dateKey));
  const typeLabel = TYPE_LABEL[leave.type];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-4xl">
        <form action={action} className="flex flex-col">
          {/* Kop: wie, welk soort en welke periode. */}
          <DialogHeader className="flex-row items-center gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
              <CalendarOff className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-xl font-semibold tracking-tight">
                {typeLabel} bewerken
              </DialogTitle>
              <p className="text-sm text-muted-foreground">
                {staffName} · {periodLabel}
              </p>
            </div>
          </DialogHeader>

          <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
            {/* Type en datums van links naar rechts. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="leaveType" className="text-sm font-semibold">
                  Type
                </Label>
                <Select name="type" defaultValue={leave.type}>
                  <SelectTrigger id="leaveType" className={cn(FIELD, "w-full data-[size=default]:h-12")}>
                    <SelectValue>{(value: string | null) => TYPE_LABEL[value ?? "VERLOF"]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false} side="bottom" align="start">
                    <SelectItem value="VERLOF" className="py-2 pl-3 text-base font-medium">
                      Verlof
                    </SelectItem>
                    <SelectItem value="ZIEK" className="py-2 pl-3 text-base font-medium">
                      Ziekmelding
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="startDate" className="text-sm font-semibold">
                  Startdatum
                </Label>
                <Input
                  id="startDate"
                  name="startDate"
                  type="date"
                  required
                  className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
                  defaultValue={leave.startDate}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="endDate" className="text-sm font-semibold">
                  Einddatum
                </Label>
                <Input
                  id="endDate"
                  name="endDate"
                  type="date"
                  required
                  className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
                  defaultValue={leave.endDate}
                />
              </div>
            </div>

            {/* Tijden (optioneel) en toelichting. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="startTime" className="text-sm font-semibold">
                  Begintijd <span className="font-normal text-muted-foreground">(optioneel)</span>
                </Label>
                <Input
                  id="startTime"
                  name="startTime"
                  type="time"
                  className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
                  defaultValue={leave.startTime ?? ""}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="endTime" className="text-sm font-semibold">
                  Eindtijd <span className="font-normal text-muted-foreground">(optioneel)</span>
                </Label>
                <Input
                  id="endTime"
                  name="endTime"
                  type="time"
                  className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
                  defaultValue={leave.endTime ?? ""}
                />
              </div>
              <p className="self-end pb-3 text-sm text-muted-foreground">
                Laat de tijden leeg voor een hele dag.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="reason" className="text-sm font-semibold">
                Toelichting
              </Label>
              <Textarea
                id="reason"
                name="reason"
                defaultValue={leave.reason ?? ""}
                placeholder="Bijvoorbeeld: vakantie, ziekte…"
                className="sm:min-h-24 rounded-xl px-4 py-3 text-base"
              />
            </div>

            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          </div>

          <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
            <div className="flex sm:min-h-24 flex-col-reverse items-stretch gap-3 px-4 py-4 sm:px-8 sm:py-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                {multiDay && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDeleteDay}
                    className={cn(DANGER_BUTTON, "flex-1 whitespace-nowrap sm:flex-none")}
                  >
                    <Trash2 data-icon="inline-start" />
                    Alleen {dayLabel} verwijderen
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDelete}
                  className={cn(DANGER_BUTTON, "flex-1 whitespace-nowrap sm:flex-none")}
                >
                  <Trash2 data-icon="inline-start" />
                  {multiDay ? "Hele periode verwijderen" : `${typeLabel} verwijderen`}
                </Button>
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
