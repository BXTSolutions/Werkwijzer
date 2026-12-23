"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  formatDayLabel,
  getWeekDays,
  getWeekdayFullLabel,
  isToday,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";
import { cn } from "@/lib/utils";
import { StaffShiftDialog } from "./staff-shift-dialog";
import { LeaveBlock, ShiftBlock } from "./shift-block";
import type { LeavePeriod, ShiftItem, StaffRow } from "./types";

export function StaffWeekGrid({
  weekStartKey,
  staff,
  shifts,
  leavePeriods = [],
}: {
  weekStartKey: string;
  staff: StaffRow[];
  shifts: ShiftItem[];
  leavePeriods?: LeavePeriod[];
}) {
  // Dagweergave (?dag=) wordt direct in de browser omgezet; de weekgegevens zijn al geladen.
  const dagParam = useSearchParams().get("dag");
  const onlyDayKey = dagParam && /^\d{4}-\d{2}-\d{2}$/.test(dagParam) ? dagParam : null;
  const weekDays = getWeekDays(parseDateKey(weekStartKey));
  const days = onlyDayKey ? weekDays.filter((day) => toDateKey(day) === onlyDayKey) : weekDays;
  const [selectedShift, setSelectedShift] = useState<ShiftItem | null>(null);
  const [mobileDayIndex, setMobileDayIndex] = useState(() => {
    const index = days.findIndex(isToday);
    return index === -1 ? 0 : index;
  });

  const shiftsByCell = new Map<string, ShiftItem[]>();
  for (const shift of shifts) {
    const key = `${shift.assignedUserId}_${shift.date}`;
    const list = shiftsByCell.get(key) ?? [];
    list.push(shift);
    shiftsByCell.set(key, list);
  }

  function leaveFor(userId: string, dateKey: string): LeavePeriod | undefined {
    return leavePeriods.find((l) => l.userId === userId && dateKey >= l.startDate && dateKey <= l.endDate);
  }

  const mobileDay = days[mobileDayIndex] ?? days[0];
  const mobileDateKey = toDateKey(mobileDay);

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {/* Mobiel: dagkiezer + één dag als lijst, zodat er niet gescrold hoeft te worden. */}
      <div className="md:hidden">
        <div className="flex gap-0 border-b p-1">
          {days.map((day, index) => {
            const active = index === mobileDayIndex;
            const today = isToday(day);
            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => setMobileDayIndex(index)}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-0 py-2 text-center",
                  active
                    ? "bg-primary text-primary-foreground"
                    : today
                      ? "text-primary"
                      : "text-muted-foreground hover:bg-accent"
                )}
              >
                <span className="text-[9px] font-medium tracking-tight">
                  {getWeekdayFullLabel(day).toLowerCase()}
                </span>
                <span className="text-sm font-semibold leading-tight">{day.getUTCDate()}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col divide-y">
          {staff.map((member) => {
            const cellShifts = shiftsByCell.get(`${member.id}_${mobileDateKey}`) ?? [];
            const leave = leaveFor(member.id, mobileDateKey);
            if (cellShifts.length === 0 && !leave) return null;
            return (
              <div key={member.id} className="flex items-center gap-2 p-2.5">
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{member.name}</span>
                <div className="flex w-36 shrink-0 flex-col items-stretch gap-1">
                  {leave && <LeaveBlock leave={leave} />}
                  {cellShifts.map((shift) => (
                    <ShiftBlock
                      key={shift.id}
                      shift={shift}
                      colorIndex={member.colorIndex}
                      onClick={() => setSelectedShift(shift)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
          {staff.every((member) => {
            const cellShifts = shiftsByCell.get(`${member.id}_${mobileDateKey}`) ?? [];
            return cellShifts.length === 0 && !leaveFor(member.id, mobileDateKey);
          }) && <p className="p-3 text-sm text-muted-foreground">Geen diensten op deze dag.</p>}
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
                    {formatDayLabel(day)}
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
                  return (
                    <td
                      key={dateKey}
                      className={cn("border-r p-2 align-top last:border-r-0", today && "bg-primary/5")}
                    >
                      <div className="flex min-h-14 flex-col gap-1.5">
                        {leave && <LeaveBlock leave={leave} />}
                        {cellShifts.map((shift) => (
                          <ShiftBlock
                            key={shift.id}
                            shift={shift}
                            colorIndex={member.colorIndex}
                            onClick={() => setSelectedShift(shift)}
                          />
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedShift && (
        <StaffShiftDialog
          open
          onOpenChange={(open) => !open && setSelectedShift(null)}
          dateLabel={formatDayLabel(parseDateKey(selectedShift.date))}
          shift={selectedShift}
        />
      )}
    </div>
  );
}
