"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  addUTCDays,
  formatDateWithYear,
  formatWeekRangeLabel,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";

/** Bovenbalk van het rooster: periode groot in beeld, pijltjes, "Vandaag" en een uitschuifmenu
 * om te wisselen tussen de hele week en alleen vandaag. Zonder ?dag= toont het de hele week. */
export function WeekNav({
  basePath,
  weekStartKey,
  dayKey,
  todayKey,
  afterLabel,
  children,
}: {
  basePath: string;
  weekStartKey: string;
  /** Alleen deze dag tonen (dagweergave); null = hele week. */
  dayKey: string | null;
  todayKey: string;
  /** Staat direct naast de periode (bv. de knop Workshops). */
  afterLabel?: React.ReactNode;
  /** Staat rechts in de balk (bv. de knop Publiceren). */
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // De gekozen knop staat direct in beeld, ook als de pagina nog aan het laden is.
  const [chosenMode, setChosenMode] = useState<"vandaag" | "week" | null>(null);
  const weekStart = parseDateKey(weekStartKey);

  function href(params: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  function go(params: Record<string, string>) {
    startTransition(() => router.push(href(params)));
  }

  // Alvast laden, zodat wisselen van weergave sneller gaat.
  useEffect(() => {
    router.prefetch(basePath);
    router.prefetch(`${basePath}?dag=${todayKey}`);
  }, [router, basePath, todayKey]);


  function step(delta: -1 | 1) {
    if (dayKey) {
      go({ dag: toDateKey(addUTCDays(parseDateKey(dayKey), delta)) });
    } else {
      go({ week: toDateKey(addUTCDays(weekStart, delta * 7)) });
    }
  }

  const label = dayKey ? formatDateWithYear(parseDateKey(dayKey)) : formatWeekRangeLabel(weekStart);
  const mode = pending && chosenMode ? chosenMode : dayKey ? "vandaag" : "week";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 [&_button]:text-base">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:flex-nowrap">
        <div className="flex h-11 items-center gap-2.5">
          <CalendarDays className="size-5 text-muted-foreground" />
          <span className="text-base font-semibold whitespace-nowrap">{label}</span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon" className="size-11"
            aria-label={dayKey ? "Vorige dag" : "Vorige week"}
            onClick={() => step(-1)}
          >
            <ChevronLeft className="size-5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon" className="size-11"
            aria-label={dayKey ? "Volgende dag" : "Volgende week"}
            onClick={() => step(1)}
          >
            <ChevronRight className="size-5" />
          </Button>
        </div>
        {afterLabel}
      </div>

      {/* Midden: Dag / Week als twee knoppen naast elkaar. */}
      <div
        role="radiogroup"
        aria-label="Weergave"
        className={cn(
          "inline-flex h-11 items-center gap-1 rounded-xl bg-muted p-1 transition-opacity sm:mx-auto",
          pending && "opacity-70"
        )}
      >
        {(
          [
            { value: "vandaag", label: "Dag" },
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
                setChosenMode(option.value);
                if (option.value === "vandaag") go({ dag: todayKey });
                else go({});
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

      <div className="flex items-center">{children}</div>
    </div>
  );
}