"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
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

/** Van/Tot-periodefilter met medewerker-dropdown voor de Uren-pagina, gesynchroniseerd
 * met de ?from=&to=&userId= query-parameters. */
export function UrenFilters({ staff }: { staff: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const userId = searchParams.get("userId") ?? "";
  const hasFilters = Boolean(from || to || userId);

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(params.size > 0 ? `${pathname}?${params.toString()}` : pathname);
  }

  function setRange(rangeFrom: string, rangeTo: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("from", rangeFrom);
    params.set("to", rangeTo);
    router.push(`${pathname}?${params.toString()}`);
  }

  function selectThisWeek() {
    const now = new Date();
    const mondayOffset = (now.getDay() + 6) % 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    setRange(toInputDate(monday), toInputDate(sunday));
  }

  function selectThisMonth() {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setRange(toInputDate(first), toInputDate(last));
  }

  const FIELD = "h-11 rounded-xl px-4 text-base font-medium";

  return (
    <div className="flex flex-col gap-5 rounded-2xl border bg-card p-4 sm:p-5">
      {/* Filters verdeeld over de balk: medewerker en periode. */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        <div className="col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1">
          <Label htmlFor="urenStaff" className="text-sm font-semibold">
            Medewerker
          </Label>
          <Select
            value={userId || "all"}
            onValueChange={(value) => setParam("userId", value === "all" ? "" : (value ?? ""))}
          >
            <SelectTrigger id="urenStaff" className={cn(FIELD, "w-full data-[size=default]:h-11")}>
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
          <Label htmlFor="urenFrom" className="text-sm font-semibold">
            Van
          </Label>
          <Input
            id="urenFrom"
            type="date"
            value={from}
            onChange={(e) => setParam("from", e.target.value)}
            className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="urenTo" className="text-sm font-semibold">
            Tot en met
          </Label>
          <Input
            id="urenTo"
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
              { label: "Deze week", onClick: selectThisWeek },
              { label: "Deze maand", onClick: selectThisMonth },
            ] as const
          ).map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={option.onClick}
              className="h-10 rounded-lg px-4 text-base font-semibold text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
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
            onClick={() => router.push(pathname)}
          >
            <X data-icon="inline-start" />
            Filters wissen
          </Button>
        )}
      </div>
    </div>
  );
}