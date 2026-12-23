"use client";

import { useActionState, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { requestLeave, type LeaveActionState } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const FIELD = "block h-12 w-full max-w-full overflow-hidden rounded-xl px-4 text-base font-medium";

const TYPES: { value: "VERLOF" | "ZIEK"; label: string }[] = [
  { value: "VERLOF", label: "Verlof" },
  { value: "ZIEK", label: "Ziekmelding" },
];

export function LeaveForm() {
  const [state, action, pending] = useActionState<LeaveActionState, FormData>(requestLeave, undefined);
  const [type, setType] = useState<"VERLOF" | "ZIEK">("VERLOF");

  return (
    <form action={action} className="overflow-hidden rounded-2xl border bg-card">
      <input type="hidden" name="type" value={type} />

      <div className="flex items-center gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CalendarPlus className="size-6" />
        </span>
        <div className="flex flex-col gap-0.5">
          <h3 className="text-xl font-semibold tracking-tight">Nieuwe aanvraag</h3>
          <p className="text-sm text-muted-foreground">Vraag verlof aan of meld je ziek.</p>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
        {/* Type en datums van links naar rechts. */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          <div className="col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1">
            <span className="text-sm font-semibold">Type</span>
            <div role="radiogroup" aria-label="Type" className="grid h-12 grid-cols-2 gap-1 rounded-xl bg-muted p-1">
              {TYPES.map((option) => {
                const selected = type === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setType(option.value)}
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
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="startDate" className="text-sm font-semibold">
              Startdatum
            </Label>
            <Input id="startDate" name="startDate" type="date" required className={FIELD} />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="endDate" className="text-sm font-semibold">
              Einddatum
            </Label>
            <Input id="endDate" name="endDate" type="date" required className={FIELD} />
          </div>
        </div>

        {/* Tijden (optioneel) en toelichting. */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="startTime" className="text-sm font-semibold">
              Begintijd <span className="font-normal text-muted-foreground">(optioneel)</span>
            </Label>
            <Input id="startTime" name="startTime" type="time" className={FIELD} />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Label htmlFor="endTime" className="text-sm font-semibold">
              Eindtijd <span className="font-normal text-muted-foreground">(optioneel)</span>
            </Label>
            <Input id="endTime" name="endTime" type="time" className={FIELD} />
          </div>
          <p className="col-span-2 text-sm text-muted-foreground md:col-span-1 md:self-end md:pb-3">
            Laat de tijden leeg voor een hele dag. Vul ze alleen in als het om een deel van de dag gaat.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="reason" className="text-sm font-semibold">
            Toelichting <span className="font-normal text-muted-foreground">(optioneel)</span>
          </Label>
          <Textarea
            id="reason"
            name="reason"
            placeholder="Bijvoorbeeld: vakantie, tentamen, afspraak…"
            className="sm:min-h-24 rounded-xl px-4 py-3 text-base"
          />
        </div>
      </div>

      <div className="flex sm:min-h-24 flex-col-reverse items-stretch gap-3 border-t bg-muted/40 px-4 py-4 sm:px-8 sm:py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm">
          {state?.error && <p className="text-destructive">{state.error}</p>}
          {state?.success && <p className="font-medium text-emerald-600">Aanvraag ingediend.</p>}
        </div>
        <Button type="submit" disabled={pending} className="h-11 min-w-36 rounded-xl px-6 text-base font-semibold">
          {pending ? "Bezig…" : "Indienen"}
        </Button>
      </div>
    </form>
  );
}