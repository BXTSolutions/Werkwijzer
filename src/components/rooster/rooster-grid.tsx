"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import {
  getWeekDays,
  getWeekdayShort,
  isToday,
  parseDateKey,
  toDateKey,
  formatDayLabel,
} from "@/lib/dates";
import { cn } from "@/lib/utils";
import { ShiftDialog } from "./shift-dialog";
import { LeaveDialog } from "./leave-dialog";
import { LeaveBlock, ShiftBlock } from "./shift-block";
import { WorkshopChip, WorkshopChips, type DayWorkshop } from "@/components/workshops/workshop-chip";
import type { LeavePeriod, ShiftItem, StaffRow } from "./types";

export function RoosterGrid({
  weekStartKey,
  onlyDayKey = null,
  workshopsByDay = {},
  staff,
  shifts,
  leavePeriods = [],
}: {
  weekStartKey: string;
  /** Alleen deze dag tonen (dagweergave) in plaats van de hele week. */
  onlyDayKey?: string | null;
  /** Workshops per dag (YYYY-MM-DD), getoond als kleine melding in de dagkop. */
  workshopsByDay?: Record<string, DayWorkshop[]>;
  staff: StaffRow[];
  shifts: ShiftItem[];
  leavePeriods?: LeavePeriod[];
}) {
  const days = useMemo(() => {
    const week = getWeekDays(parseDateKey(weekStartKey));
    return onlyDayKey ? week.filter((day) => toDateKey(day) === onlyDayKey) : week;
  }, [weekStartKey, onlyDayKey]);
  const [selection, setSelection] = useState<{ staffId: string; dateKey: string; shift: ShiftItem | null } | null>(
    null
  );
  const [selectedLeave, setSelectedLeave] = useState<LeavePeriod | null>(null);
  const [mobileDayIndex, setMobileDayIndex] = useState(() => {
    const index = days.findIndex(isToday);
    return index === -1 ? 0 : index;
  });

  const shiftsByCell = useMemo(() => {
    const map = new Map<string, ShiftItem[]>();
    for (const shift of shifts) {
      const key = `${shift.assignedUserId}_${shift.date}`;
      const list = map.get(key) ?? [];
      list.push(shift);
      map.set(key, list);
    }
    return map;
  }, [shifts]);

  function leaveFor(userId: string, dateKey: string): LeavePeriod | undefined {
    return leavePeriods.find((l) => l.userId === userId && dateKey >= l.startDate && dateKey <= l.endDate);
  }

  const selectedStaff = staff.find((s) => s.id === selection?.staffId);
  const mobileDay = days[mobileDayIndex] ?? days[0];
  const mobileDateKey = toDateKey(mobileDay);

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {/* Mobiel: dagkiezer + Ã©Ã©n dag als lijst, zodat er niet gescrold hoeft te worden. */}
      <div className="md:hidden">
        <div className="flex gap-1 overflow-x-auto border-b p-2">
          {days.map((day, index) => {
            const active = index === mobileDayIndex;
            const today = isToday(day);
            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => setMobileDayIndex(index)}
                className={cn(
                  "flex shrink-0 flex-col items-center rounded-lg px-2.5 py-1 text-center",
                  active
                    ? "bg-primary text-primary-foreground"
                    : today
                      ? "text-primary"
                      : "text-muted-foreground hover:bg-accent"
                )}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide">
                  {getWeekdayShort(day)}
                </span>
                <span className="text-sm font-semibold leading-tight">{day.getUTCDate()}</span>
                {(workshopsByDay[toDateKey(day)] ?? []).length > 0 && (
                  <span className="mt-0.5 size-1.5 rounded-full bg-amber-500" aria-label="Workshop" />
                )}
              </button>
            );
          })}
        </div>

        {(workshopsByDay[mobileDateKey] ?? []).length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-b px-3 py-2">
            {(workshopsByDay[mobileDateKey] ?? []).map((workshop) => (
              <WorkshopChip key={workshop.id} workshop={workshop} className="max-w-full" />
            ))}
          </div>
        )}

        <div className="flex flex-col divide-y">
          {staff.map((member) => {
            const cellShifts = shiftsByCell.get(`${member.id}_${mobileDateKey}`) ?? [];
            const leave = leaveFor(member.id, mobileDateKey);
            return (
              <div key={member.id} className="flex items-center gap-2 p-2.5">
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{member.name}</span>
                <div className="flex w-36 shrink-0 flex-col items-stretch gap-1">
                  {leave && <LeaveBlock leave={leave} onClick={() => setSelectedLeave(leave)} />}
                  {cellShifts.map((shift) => (
                    <ShiftBlock
                      key={shift.id}
                      shift={shift}
                      colorIndex={member.colorIndex}
                      onClick={() => setSelection({ staffId: member.id, dateKey: mobileDateKey, shift })}
                    />
                  ))}
                  {!leave && cellShifts.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setSelection({ staffId: member.id, dateKey: mobileDateKey, shift: null })}
                      className="flex size-8 items-center justify-center self-end rounded-lg border border-dashed text-muted-foreground hover:bg-accent/40"
                    >
                      <Plus className="size-4" strokeWidth={2} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop/tablet: volledige weekgrid. */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[960px] border-collapse text-sm">
          <thead>
            <tr className="border-b">
              <th className="w-52 border-r bg-muted/30 px-4 py-3.5 text-left text-sm font-semibold">
                Medewerkers
              </th>
              {days.map((day) => {
                const today = isToday(day);
                return (
                  <th
                    key={day.toISOString()}
                    className={cn(
                      "min-w-[8rem] border-r bg-muted/30 px-4 py-3.5 text-left text-sm font-semibold last:border-r-0",
                      today && "bg-primary/10 text-primary"
                    )}
                  >
                    <div className="flex flex-col items-start gap-1">
                      <span>{formatDayLabel(day)}</span>
                      <WorkshopChips workshops={workshopsByDay[toDateKey(day)] ?? []} />
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr key={member.id} className="border-b last:border-b-0">
                <td className="border-r px-4 py-3 align-middle">
                  <span className="text-sm font-semibold">{member.name}</span>
                </td>
                {days.map((day) => {
                  const dateKey = toDateKey(day);
                  const cellShifts = shiftsByCell.get(`${member.id}_${dateKey}`) ?? [];
                  const leave = leaveFor(member.id, dateKey);
                  const today = isToday(day);
                  const isEmpty = cellShifts.length === 0 && !leave;
                  const addShift = () => setSelection({ staffId: member.id, dateKey, shift: null });
                  return (
                    <td
                      key={dateKey}
                      className={cn("border-r p-2 align-top last:border-r-0", today && "bg-primary/5")}
                    >
                      <div className="group relative flex min-h-14 flex-col gap-1.5">
                        {leave && <LeaveBlock leave={leave} onClick={() => setSelectedLeave(leave)} />}
                        {cellShifts.map((shift) => (
                          <ShiftBlock
                            key={shift.id}
                            shift={shift}
                            colorIndex={member.colorIndex}
                            onClick={() => setSelection({ staffId: member.id, dateKey, shift })}
                          />
                        ))}

                        {isEmpty ? (
                          <button
                            type="button"
                            onClick={addShift}
                            aria-label="Dienst toevoegen"
                            className="flex min-h-14 w-full flex-1 items-center justify-center rounded-lg border border-dashed border-transparent text-muted-foreground/60 transition-colors hover:border-border hover:bg-accent/40 hover:text-foreground"
                          >
                            <Plus className="size-4" strokeWidth={2} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={addShift}
                            aria-label="Nog een dienst toevoegen"
                            className="absolute right-0.5 bottom-0.5 flex size-5 items-center justify-center rounded-full border bg-background text-muted-foreground opacity-0 shadow-xs transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                          >
                            <Plus className="size-3" strokeWidth={2.5} />
                          </button>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selection && selectedStaff && (
        <ShiftDialog
          open
          onOpenChange={(open) => !open && setSelection(null)}
          staffId={selectedStaff.id}
          staffName={selectedStaff.name}
          dateKey={selection.dateKey}
          dateLabel={formatDayLabel(parseDateKey(selection.dateKey))}
          shift={selection.shift}
        />
      )}

      {selectedLeave && (
        <LeaveDialog
          open
          onOpenChange={(open) => !open && setSelectedLeave(null)}
          staffName={staff.find((s) => s.id === selectedLeave.userId)?.name ?? ""}
          leave={selectedLeave}
        />
      )}
    </div>
  );
}
