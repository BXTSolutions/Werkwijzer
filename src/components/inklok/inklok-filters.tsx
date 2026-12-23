"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function toInputDate(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** weekStart = maandag (YYYY-MM-DD) van de getoonde week, of null als er geen weekfilter actief is
 * (alle weken, of een eigen periode via Van/Tot). */
export function InklokFilters({
  staff,
  weekStart,
  weekLabel,
  prevWeek,
  nextWeek,
  thisWeek,
}: {
  staff: { id: string; name: string }[];
  weekStart: string | null;
  weekLabel: string;
  prevWeek: string;
  nextWeek: string;
  thisWeek: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const userId = searchParams.get("userId") ?? "";
  const hasFilters = Boolean(from || to || userId || searchParams.get("week"));
  const allWeeks = searchParams.get("week") === "alle";

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key === "from" || key === "to") params.delete("week");
    router.push(params.size > 0 ? `${pathname}?${params.toString()}` : pathname, { scroll: false });
  }

  function setRange(rangeFrom: string, rangeTo: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("week");
    params.set("from", rangeFrom);
    params.set("to", rangeTo);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function selectThisMonth() {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setRange(toInputDate(first), toInputDate(last));
  }

  /** Kiest een week (of "alle"); een eventuele eigen periode (Van/Tot) vervalt dan. */
  function setWeek(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("from");
    params.delete("to");
    params.set("week", value);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const FIELD = "h-11 rounded-xl px-4 text-base font-medium";
  const QUICK = "h-10 rounded-xl px-4 text-base font-semibold";

  return (
    <div className="flex flex-col gap-5 rounded-2xl border bg-card p-4 sm:p-5">
      {/* Filters verdeeld over de balk: week, medewerker en periode. */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1">
          <Label className="text-sm font-semibold">Week</Label>
          <div className="flex h-11 items-center justify-between gap-1 rounded-xl border bg-background px-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label="Vorige week"
              onClick={() => setWeek(weekStart ? prevWeek : thisWeek)}
            >
              <ChevronLeft className="size-5" />
            </Button>
            <span className="flex items-center justify-center gap-2 px-1 text-base font-semibold whitespace-nowrap">
              <CalendarDays className="size-4 text-muted-foreground" />
              {weekStart ? weekLabel : allWeeks ? "Alle weken" : "Eigen periode"}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label="Volgende week"
              onClick={() => setWeek(weekStart ? nextWeek : thisWeek)}
            >
              <ChevronRight className="size-5" />
            </Button>
          </div>
        </div>

        <div className="col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1">
          <Label htmlFor="filterStaff" className="text-sm font-semibold">
            Medewerker
          </Label>
          <Select
            value={userId || "all"}
            onValueChange={(value) => setParam("userId", value === "all" ? "" : (value ?? ""))}
          >
            <SelectTrigger id="filterStaff" className={cn(FIELD, "w-full data-[size=default]:h-11")}>
              <SelectValue placeholder="Alle medewerkers">
                {() => staff.find((s) => s.id === userId)?.name ?? "Alle medewerkers"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} side="bottom" align="start">
              <SelectItem value="all" className="py-2 pl-3 text-base font-medium">
                Alle medewerkers
              </SelectItem>
              {staff.map((member) => (
                <SelectItem key={member.id} value={member.id} className="py-2 pl-3 text-base font-medium">
                  {member.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="filterFrom" className="text-sm font-semibold">
            Van
          </Label>
          <Input
            id="filterFrom"
            type="date"
            value={from}
            onChange={(e) => setParam("from", e.target.value)}
            className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="filterTo" className="text-sm font-semibold">
            Tot en met
          </Label>
          <Input
            id="filterTo"
            type="date"
            value={to}
            onChange={(e) => setParam("to", e.target.value)}
            className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
          />
        </div>
      </div>

      {/* Snelkeuzes. */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div className="inline-flex items-center gap-1 rounded-xl bg-muted p-1">
          {(
            [
              { label: "Deze week", active: weekStart === thisWeek, onClick: () => setWeek(thisWeek) },
              { label: "Alle weken", active: allWeeks, onClick: () => setWeek("alle") },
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
            className={QUICK}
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