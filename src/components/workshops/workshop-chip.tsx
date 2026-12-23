import Link from "next/link";
import { PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";

export type DayWorkshop = { id: string; name: string; time: string | null };

/** Subtiele melding in de kop van een dag: klein, op één regel, klikbaar naar de workshop. */
export function WorkshopChip({ workshop, className }: { workshop: DayWorkshop; className?: string }) {
  return (
    <Link
      href={`/workshops/${workshop.id}`}
      title={`Workshop: ${workshop.name}${workshop.time ? ` · ${workshop.time}` : ""}`}
      className={cn(
        "inline-flex max-w-full items-center gap-1 rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-amber-900 transition-colors hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:hover:bg-amber-500/30",
        className
      )}
    >
      <PartyPopper className="size-3 shrink-0" />
      <span className="truncate">{workshop.name}</span>
    </Link>
  );
}

/** Alle workshops van een dag compact: de eerste met naam, de rest als "+N" (hover toont de namen). */
export function WorkshopChips({ workshops }: { workshops: DayWorkshop[] }) {
  if (workshops.length === 0) return null;
  const [first, ...rest] = workshops;
  return (
    <div className="flex w-full max-w-[9.5rem] min-w-0 items-center gap-1">
      <WorkshopChip workshop={first} className="min-w-0 shrink" />
      {rest.length > 0 && (
        <Link
          href="/workshops"
          title={rest.map((w) => w.name).join("\n")}
          className="shrink-0 rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] leading-4 font-semibold text-amber-900 transition-colors hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200"
        >
          +{rest.length}
        </Link>
      )}
    </div>
  );
}