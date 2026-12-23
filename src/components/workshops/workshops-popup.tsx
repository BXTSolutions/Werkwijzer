"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatDateWithYear, formatWeekRangeLabel, parseDateKey } from "@/lib/dates";
import { ChevronRight, Clock, PartyPopper } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export type PopupWorkshop = {
  id: string;
  /** YYYY-MM-DD, om bij dagweergave alleen die dag te tonen. */
  dateKey: string;
  name: string;
  /** Bv. "do 31 dec". */
  dateLabel: string;
  day: number;
  month: string;
  time: string | null;
};

/** Knop "Workshops!" naast de periode; opent een venster met de workshops van deze periode,
 * zonder de pagina te verlaten. */
export function WorkshopsPopup({
  workshops: all,
  weekStartKey,
}: {
  workshops: PopupWorkshop[];
  weekStartKey: string;
}) {
  const [open, setOpen] = useState(false);
  // Bij dagweergave (?dag=) alleen de workshops van die dag.
  const dagParam = useSearchParams().get("dag");
  const dayKey = dagParam && /^\d{4}-\d{2}-\d{2}$/.test(dagParam) ? dagParam : null;
  const workshops = dayKey ? all.filter((w) => w.dateKey === dayKey) : all;
  const periodLabel = dayKey
    ? formatDateWithYear(parseDateKey(dayKey))
    : formatWeekRangeLabel(parseDateKey(weekStartKey));
  if (workshops.length === 0) return null;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-11 gap-2 rounded-xl border-amber-300 bg-amber-50 px-4 text-base font-semibold text-amber-900 hover:bg-amber-100 hover:text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 dark:hover:bg-amber-500/20"
      >
        <PartyPopper className="size-5" />
        Workshops!
        <span className="flex size-6 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white">
          {workshops.length}
        </span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
          <DialogHeader className="flex-row items-center gap-3 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
              <PartyPopper className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-xl font-semibold tracking-tight">
                {workshops.length === 1 ? "1 workshop" : `${workshops.length} workshops`}
              </DialogTitle>
              <p className="text-sm text-muted-foreground">{periodLabel}</p>
            </div>
          </DialogHeader>

          <ul className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            {workshops.map((workshop) => (
              <li key={workshop.id}>
                <Link
                  href={`/workshops/${workshop.id}`}
                  className="group flex items-center gap-4 rounded-xl border bg-background p-3 transition-colors hover:border-amber-300 hover:bg-amber-50/60 dark:hover:bg-amber-500/10"
                >
                  <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                    <span className="text-[10px] font-semibold uppercase tracking-wide">{workshop.month}</span>
                    <span className="text-xl leading-none font-bold">{workshop.day}</span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-base font-semibold">{workshop.name}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                      <span>{workshop.dateLabel}</span>
                      {workshop.time && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 tabular-nums dark:bg-amber-500/20 dark:text-amber-200">
                          <Clock className="size-3" />
                          {workshop.time}
                        </span>
                      )}
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>

          <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
            <div className="flex sm:min-h-20 items-center justify-end px-4 py-4 sm:px-8 sm:py-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="h-11 rounded-xl bg-background px-6 text-base font-semibold"
              >
                Sluiten
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
