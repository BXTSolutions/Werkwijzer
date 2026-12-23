"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  addUTCDays,
  formatDateWithYear,
  formatWeekRangeLabel,
  getWeekStart,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** Bovenbalk van het rooster: periode groot in beeld, pijltjes en de knoppen Dag / Week.
 *
 * Wisselen tussen Dag en Week en bladeren van dag naar dag binnen de geladen week gebeurt direct
 * in de browser (de gegevens van de hele week zijn al binnen), zonder de server te vragen.
 * Alleen een andere week laden gaat via de server; die pagina's worden vooraf al geladen. */
export function WeekNav({
  basePath,
  weekStartKey,
  todayKey,
  afterLabel,
  children,
}: {
  basePath: string;
  weekStartKey: string;
  todayKey: string;
  /** Staat direct naast de periode (bv. de knop Workshops). */
  afterLabel?: React.ReactNode;
  /** Staat rechts in de balk (bv. de knop Publiceren). */
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dagParam = searchParams.get("dag");
  const dayKey = dagParam && DATE_KEY.test(dagParam) ? dagParam : null;

  const weekStart = parseDateKey(weekStartKey);
  const weekEndKey = toDateKey(addUTCDays(weekStart, 6));
  const thisWeekKey = toDateKey(getWeekStart(parseDateKey(todayKey)));
  const inLoadedWeek = (key: string) => key >= weekStartKey && key <= weekEndKey;

  const weekHref = (key: string) => (key === thisWeekKey ? basePath : `${basePath}?week=${key}`);
  const dayHref = (key: string) => `${basePath}?dag=${key}`;

  /** Direct wisselen zonder server: alleen de adresbalk en de weergave passen mee. */
  function showLocally(href: string) {
    window.history.replaceState(null, "", href);
  }

  function showDay(key: string) {
    if (inLoadedWeek(key)) showLocally(dayHref(key));
    else router.push(dayHref(key));
  }

  function stepDay(delta: -1 | 1) {
    if (dayKey) showDay(toDateKey(addUTCDays(parseDateKey(dayKey), delta)));
  }

  const prevWeekKey = toDateKey(addUTCDays(weekStart, -7));
  const nextWeekKey = toDateKey(addUTCDays(weekStart, 7));

  const label = dayKey ? formatDateWithYear(parseDateKey(dayKey)) : formatWeekRangeLabel(weekStart);
  const mode = dayKey ? "dag" : "week";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 xl:grid xl:grid-cols-[1fr_auto_1fr] [&_button]:text-base">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 xl:flex-nowrap">
        <div className="flex h-11 items-center gap-2.5">
          <CalendarDays className="size-5 text-muted-foreground" />
          <span className="text-base font-semibold whitespace-nowrap">{label}</span>
        </div>

        <div className="flex items-center gap-1">
          {dayKey ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label="Vorige dag"
                onClick={() => stepDay(-1)}
              >
                <ChevronLeft className="size-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label="Volgende dag"
                onClick={() => stepDay(1)}
              >
                <ChevronRight className="size-5" />
              </Button>
            </>
          ) : (
            <>
              {/* Link met prefetch: de volgende en vorige week worden alvast geladen. */}
              <Button
                variant="ghost"
                size="icon"
                className="size-11"
                nativeButton={false}
                render={
                  <Link href={weekHref(prevWeekKey)} prefetch aria-label="Vorige week">
                    <ChevronLeft className="size-5" />
                  </Link>
                }
              />
              <Button
                variant="ghost"
                size="icon"
                className="size-11"
                nativeButton={false}
                render={
                  <Link href={weekHref(nextWeekKey)} prefetch aria-label="Volgende week">
                    <ChevronRight className="size-5" />
                  </Link>
                }
              />
            </>
          )}
        </div>
        {afterLabel}
      </div>

      {/* Midden: Dag / Week; blijft op dezelfde plek, ook als links een knop bijkomt. */}
      <div
        role="radiogroup"
        aria-label="Weergave"
        className="inline-flex h-11 items-center gap-1 rounded-xl bg-muted p-1 sm:mx-auto"
      >
        {(
          [
            { value: "dag", label: "Dag" },
            { value: "week", label: "Week" },
          ] as const
        ).map((option) => {
          const selected = mode === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                if (selected) return;
                if (option.value === "dag") {
                  // Vandaag als die in deze week valt, anders de eerste dag van de getoonde week.
                  showDay(inLoadedWeek(todayKey) ? todayKey : weekStartKey);
                } else {
                  showLocally(weekHref(weekStartKey));
                }
              }}
              className={cn(
                "h-full min-w-24 rounded-lg px-5 text-base font-semibold transition-colors",
                selected
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="flex items-center xl:justify-end">{children}</div>
    </div>
  );
}