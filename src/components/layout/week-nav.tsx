"use client";

import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  getWeekStart,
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
  const weekStart = parseDateKey(weekStartKey);
  const thisWeekKey = toDateKey(getWeekStart(parseDateKey(todayKey)));

  function go(params: Record<string, string>) {
    const query = new URLSearchParams(params).toString();
    router.push(query ? `${basePath}?${query}` : basePath);
  }

  function step(delta: -1 | 1) {
    if (dayKey) {
      go({ dag: toDateKey(addUTCDays(parseDateKey(dayKey), delta)) });
    } else {
      go({ week: toDateKey(addUTCDays(weekStart, delta * 7)) });
    }
  }

  const label = dayKey ? formatDateWithYear(parseDateKey(dayKey)) : formatWeekRangeLabel(weekStart);
  const mode = dayKey ? "vandaag" : "week";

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

      <Button
        type="button"
        variant="outline"
        onClick={() => (dayKey ? go({ dag: todayKey }) : go({ week: thisWeekKey }))}
        className="px-4"
      >
        Vandaag
      </Button>

      <div className="flex items-center gap-2 sm:ml-auto">
        <span className="text-sm text-muted-foreground">Weergave</span>
        <Select
          value={mode}
          onValueChange={(value) => (value === "vandaag" ? go({ dag: todayKey }) : go({}))}
        >
          <SelectTrigger aria-label="Weergave" className="w-40">
            <SelectValue>{(value: string | null) => (value === "vandaag" ? "Vandaag" : "Deze week")}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="vandaag">Vandaag</SelectItem>
            <SelectItem value="week">Deze week</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
