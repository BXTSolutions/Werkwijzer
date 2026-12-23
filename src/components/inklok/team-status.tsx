import { formatClockTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export type TeamStatusRow = {
  id: string;
  name: string;
  openSince: string | null;
};

/** Eén kaart per medewerker met een duidelijke status: groen als hij of zij nu is ingeklokt. */
export function TeamStatus({ staff }: { staff: TeamStatusRow[] }) {
  if (staff.length === 0) {
    return <p className="text-sm text-muted-foreground">Nog geen medewerkers.</p>;
  }

  return (
    <div className="grid gap-2 sm:gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {staff.map((member) => {
        const active = member.openSince !== null;
        return (
          <div
            key={member.id}
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-3 py-2 sm:rounded-2xl sm:px-5 sm:py-4 transition-colors",
              active ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10" : "bg-card"
            )}
          >
            <span className="truncate text-base font-semibold">{member.name}</span>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-2.5 py-0.5 text-xs font-medium sm:px-3 sm:py-1 sm:text-sm",
                active
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <span className={cn("size-2 rounded-full", active ? "bg-emerald-500" : "bg-muted-foreground/40")} />
              {active ? `Ingeklokt sinds ${formatClockTime(new Date(member.openSince!))}` : "Niet ingeklokt"}
            </span>
          </div>
        );
      })}
    </div>
  );
}
