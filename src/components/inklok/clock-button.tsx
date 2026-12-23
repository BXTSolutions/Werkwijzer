"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClockTime } from "@/lib/dates";

type ClockActionResult = { error?: string; entry?: { clockIn: string; clockOut: string | null } };

export function ClockButton({
  initialClockIn,
  onClockIn,
  onClockOut,
}: {
  initialClockIn: string | null;
  onClockIn: () => Promise<ClockActionResult>;
  onClockOut: () => Promise<ClockActionResult>;
}) {
  const [clockIn, setClockIn] = useState(initialClockIn);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = clockIn ? await onClockOut() : await onClockIn();
      if (result.error) {
        setError(result.error);
        return;
      }
      setClockIn(clockIn ? null : (result.entry?.clockIn ?? new Date().toISOString()));
      router.refresh();
    });
  }

  const isClockedIn = clockIn !== null;

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-5 rounded-2xl border p-8 text-center transition-colors",
        isClockedIn
          ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10"
          : "bg-card"
      )}
    >
      <span
        className={cn(
          "flex size-16 items-center justify-center rounded-2xl",
          isClockedIn ? "bg-emerald-500 text-white" : "bg-primary/10 text-primary"
        )}
      >
        <Clock className="size-8" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-2xl font-semibold tracking-tight">
          {isClockedIn ? `Ingeklokt sinds ${formatClockTime(new Date(clockIn!))}` : "Niet ingeklokt"}
        </p>
        <p className="text-base text-muted-foreground">
          {isClockedIn ? "Klik om je dienst te beëindigen" : "Klik om je dienst te starten"}
        </p>
      </div>
      <Button
        type="button"
        variant={isClockedIn ? "destructive" : "default"}
        disabled={pending}
        onClick={handleClick}
        className="h-14 w-full rounded-xl px-10 text-lg font-semibold sm:w-auto"
      >
        {pending ? "Bezig…" : isClockedIn ? "Uitklokken" : "Inklokken"}
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}