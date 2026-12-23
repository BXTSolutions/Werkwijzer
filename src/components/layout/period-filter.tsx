"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  addUTCDays,
  formatWeekRangeLabel,
  getAmsterdamToday,
  getWeekStart,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";

/** Periodefilter in dezelfde stijl als de filters bij Inklokken: weekkiezer met pijltjes, Van en
 * Tot naast elkaar en snelkeuzes. Gesynchroniseerd met de ?from=&to= query-parameters. */
export function PeriodFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const hasFilters = Boolean(from || to);

  const thisWeekStart = getWeekStart(getAmsterdamToday());
  // Volledige week (maandag t/m zondag) of geen filter = week; anders een eigen periode.
  const shownStart = from ? getWeekStart(parseDateKey(from)) : thisWeekStart;
  const isWeek =
    (!from && !to) ||
    (from === toDateKey(shownStart) && to === toDateKey(addUTCDays(shownStart, 6)));

  function setRange(rangeFrom: string, rangeTo: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("from", rangeFrom);
    params.set("to", rangeTo);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(params.size > 0 ? `${pathname}?${params.toString()}` : pathname, { scroll: false });
  }

  function showWeek(start: Date) {
    setRange(toDateKey(start), toDateKey(addUTCDays(start, 6)));
  }

  function selectThisMonth() {
    const today = getAmsterdamToday();
    const first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
    const last = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0));
    setRange(toDateKey(first), toDateKey(last));
  }

  const FIELD = "h-11 rounded-xl px-4 text-base font-medium";

  return (
    <div className="flex flex-col gap-5 rounded-2xl border bg-card p-4 sm:p-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-[1.3fr_1fr_1fr] md:gap-4">
        <div className="col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1">
          <Label className="text-sm font-semibold">Week</Label>
          <div className="flex h-11 items-center justify-between gap-1 rounded-xl border bg-background px-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label="Vorige week"
              onClick={() => showWeek(addUTCDays(isWeek ? shownStart : thisWeekStart, isWeek ? -7 : 0))}
            >
              <ChevronLeft className="size-5" />
            </Button>
            <span className="flex items-center justify-center gap-2 px-1 text-base font-semibold whitespace-nowrap">
              <CalendarDays className="size-4 text-muted-foreground" />
              {isWeek ? formatWeekRangeLabel(shownStart) : "Eigen periode"}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label="Volgende week"
              onClick={() => showWeek(addUTCDays(isWeek ? shownStart : thisWeekStart, isWeek ? 7 : 0))}
            >
              <ChevronRight className="size-5" />
            </Button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="periodFrom" className="text-sm font-semibold">
            Van
          </Label>
          <Input
            id="periodFrom"
            type="date"
            value={from}
            onChange={(e) => setParam("from", e.target.value)}
            className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="periodTo" className="text-sm font-semibold">
            Tot en met
          </Label>
          <Input
            id="periodTo"
            type="date"
            value={to}
            onChange={(e) => setParam("to", e.target.value)}
            className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="inline-flex items-center gap-1 rounded-xl bg-muted p-1">
          {(
            [
              {
                label: "Deze week",
                active: isWeek && toDateKey(shownStart) === toDateKey(thisWeekStart),
                onClick: () => showWeek(thisWeekStart),
              },
              { label: "Deze maand", active: false, onClick: selectThisMonth },
            ] as const
          ).map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={option.onClick}
              className={cn(
                "h-10 rounded-lg px-4 text-base font-semibold transition-colors",
                option.active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            className="h-10 rounded-xl px-4 text-base font-semibold"
            onClick={() => router.push(pathname, { scroll: false })}
          >
            <X data-icon="inline-start" />
            Filters wissen
          </Button>
        )}
      </div>
    </div>
  );
}