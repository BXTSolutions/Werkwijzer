"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
}: {
  basePath: string;
  weekStartKey: string;
  /** Alleen deze dag tonen (dagweergave); null = hele week. */
  dayKey: string | null;
  todayKey: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Het gekozen menu-item staat direct in beeld, ook als de pagina nog aan het laden is.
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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex items-center gap-2.5">
        <CalendarDays className="size-5 text-muted-foreground" />
        <span className="text-lg font-semibold tracking-tight whitespace-nowrap">{label}</span>
      </div>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={dayKey ? "Vorige dag" : "Vorige week"}
          onClick={() => step(-1)}
        >
          <ChevronLeft className="size-5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={dayKey ? "Volgende dag" : "Volgende week"}
          onClick={() => step(1)}
        >
          <ChevronRight className="size-5" />
        </Button>
      </div>

      <div className={cn("flex items-center gap-2 transition-opacity sm:ml-auto", pending && "opacity-60")}>
        <span className="text-lg font-semibold tracking-tight">Weergave</span>
        <Select
          value={mode}
          onValueChange={(value) => {
            setChosenMode(value === "vandaag" ? "vandaag" : "week");
            if (value === "vandaag") go({ dag: todayKey });
            else go({});
          }}
        >
          <SelectTrigger aria-label="Weergave" className="h-11 w-52 px-4 text-lg font-semibold">
            <SelectValue>{(value: string | null) => (value === "vandaag" ? "Vandaag" : "Deze week")}</SelectValue>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom" align="start" className="min-w-52">
            <SelectItem value="vandaag" className="py-2 pl-3 text-lg font-semibold">
              Vandaag
            </SelectItem>
            <SelectItem value="week" className="py-2 pl-3 text-lg font-semibold">
              Deze week
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
