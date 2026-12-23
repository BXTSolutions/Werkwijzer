"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Filters voor de pakfouten: week of maand met pijltjes, en (alleen voor beheerders) een student.
 * Gesynchroniseerd met ?periode=&start=&userId=. */
export function PackErrorFilters({
  mode,
  label,
  prevKey,
  nextKey,
  staff,
  userId,
}: {
  mode: "week" | "maand";
  label: string;
  prevKey: string;
  nextKey: string;
  /** Alleen meegeven voor beheerders: dan verschijnt de studentkeuze. */
  staff?: { id: string; name: string }[];
  userId?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function go(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    router.push(params.size > 0 ? `${pathname}?${params.toString()}` : pathname, { scroll: false });
  }

  const hasFilters = Boolean(searchParams.get("periode") || searchParams.get("start") || searchParams.get("userId"));

  return (
    <div className="flex flex-col gap-5 rounded-2xl border bg-card p-4 sm:p-5">
      <div className={cn("grid gap-4", staff ? "md:grid-cols-[1.2fr_1fr_1fr]" : "md:grid-cols-[1.2fr_1fr]")}>
        <div className="flex min-w-0 flex-col gap-2">
          <Label className="text-sm font-semibold">{mode === "week" ? "Week" : "Maand"}</Label>
          <div className="flex h-11 items-center justify-between gap-1 rounded-xl border bg-background px-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label={mode === "week" ? "Vorige week" : "Vorige maand"}
              onClick={() => go({ start: prevKey })}
            >
              <ChevronLeft className="size-5" />
            </Button>
            <span className="flex items-center justify-center gap-2 px-1 text-base font-semibold whitespace-nowrap">
              <CalendarDays className="size-4 text-muted-foreground" />
              {label}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label={mode === "week" ? "Volgende week" : "Volgende maand"}
              onClick={() => go({ start: nextKey })}
            >
              <ChevronRight className="size-5" />
            </Button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-sm font-semibold">Periode</span>
          <div role="radiogroup" aria-label="Periode" className="grid h-11 grid-cols-2 gap-1 rounded-xl bg-muted p-1">
            {(
              [
                { value: "week", label: "Deze week" },
                { value: "maand", label: "Deze maand" },
              ] as const
            ).map((option) => {
              const selected = mode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => !selected && go({ periode: option.value === "maand" ? "maand" : null })}
                  className={cn(
                    "rounded-lg px-3 text-base font-semibold transition-colors",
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
        </div>

        {staff && (
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="packErrorStaff" className="text-sm font-semibold">
              Student
            </Label>
            <Select
              value={userId || "all"}
              onValueChange={(value) => go({ userId: value === "all" ? null : (value ?? null) })}
            >
              <SelectTrigger
                id="packErrorStaff"
                className="h-11 w-full rounded-xl px-4 text-base font-medium data-[size=default]:h-11"
              >
                <SelectValue placeholder="Alle studenten">
                  {() => staff.find((s) => s.id === userId)?.name ?? "Alle studenten"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false} side="bottom" align="start">
                <SelectItem value="all" className="py-2 pl-3 text-base font-medium">
                  Alle studenten
                </SelectItem>
                {staff.map((member) => (
                  <SelectItem key={member.id} value={member.id} className="py-2 pl-3 text-base font-medium">
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {hasFilters && (
        <div className="flex justify-end border-t pt-4">
          <Button
            type="button"
            variant="ghost"
            className="h-10 rounded-xl px-4 text-base font-semibold"
            onClick={() => router.push(pathname, { scroll: false })}
          >
            <X data-icon="inline-start" />
            Filters wissen
          </Button>
        </div>
      )}
    </div>
  );
}