import { cn } from "@/lib/utils";

export type StaffRow = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  contractType: "VAST" | "NUL_UREN" | null;
  hasAcceptedInvite: boolean;
};

export const CONTRACT_LABEL: Record<string, string> = {
  VAST: "Vast contract",
  NUL_UREN: "Nul uren contract",
};

/** Label met vaste breedte, zodat alle labels in een kolom netjes onder elkaar staan. */
export function Pill({
  className,
  dot,
  children,
}: {
  className: string;
  dot?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap md:w-44 md:px-3 md:py-1.5 md:text-sm",
        className
      )}
    >
      {dot && <span className={cn("size-2 rounded-full", dot)} />}
      {children}
    </span>
  );
}

export function ContractPill({ type }: { type: StaffRow["contractType"] }) {
  if (!type) return <span className="text-muted-foreground">—</span>;
  return (
    <Pill className={type === "VAST" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}>
      {CONTRACT_LABEL[type]}
    </Pill>
  );
}

export function StatusPill({ member }: { member: StaffRow }) {
  if (!member.hasAcceptedInvite) {
    return (
      <Pill className="bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200" dot="bg-amber-500">
        Uitnodiging open
      </Pill>
    );
  }
  return member.isActive ? (
    <Pill className="bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200" dot="bg-emerald-500">
      Actief
    </Pill>
  ) : (
    <Pill className="bg-muted text-muted-foreground" dot="bg-muted-foreground/50">
      Inactief
    </Pill>
  );
}