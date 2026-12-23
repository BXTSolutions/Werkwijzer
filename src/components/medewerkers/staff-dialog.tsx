"use client";

import { useState, useTransition } from "react";
import { Link2, Power, UserRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  regenerateInvite,
  setContractType,
  toggleStaffActive,
  updateStaffName,
} from "@/app/(admin)/medewerkers/actions";
import { DeleteStaffButton } from "./delete-staff-button";
import { StatusPill, type StaffRow } from "./staff-status";

type Contract = "VAST" | "NUL_UREN" | null;

const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";

const CONTRACT_OPTIONS: { value: "VAST" | "NUL_UREN"; label: string }[] = [
  { value: "VAST", label: "Vast contract" },
  { value: "NUL_UREN", label: "Nul uren contract" },
];

/** Venster met alle gegevens van één medewerker: naam, contract, actief/inactief en uitnodiging. */
export function StaffDialog({
  member,
  onOpenChange,
  onInvite,
}: {
  member: StaffRow;
  onOpenChange: (open: boolean) => void;
  onInvite: (path: string) => void;
}) {
  const [name, setName] = useState(member.name);
  const [contract, setContract] = useState<Contract>(member.contractType);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const changed = name.trim() !== member.name || contract !== member.contractType;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const trimmed = name.trim();
      if (trimmed !== member.name) {
        const result = await updateStaffName(member.id, trimmed);
        if (result?.error) {
          setError(result.error);
          return;
        }
      }
      if (contract && contract !== member.contractType) {
        await setContractType(member.id, contract);
      }
      onOpenChange(false);
    });
  }

  function handleToggleActive() {
    startTransition(async () => {
      await toggleStaffActive(member.id);
    });
  }

  function handleInvite() {
    startTransition(async () => {
      const result = await regenerateInvite(member.id);
      if (result?.invitePath) {
        onInvite(result.invitePath);
        onOpenChange(false);
      }
    });
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {/* Kop: naam en e-mailadres met de huidige status rechts. */}
        <DialogHeader className="flex-row items-center justify-between gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserRound className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="truncate text-xl font-semibold tracking-tight">
                {member.name}
              </DialogTitle>
              <p className="truncate text-sm text-muted-foreground">{member.email}</p>
            </div>
          </div>
          <StatusPill member={member} />
        </DialogHeader>

        <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
          {/* Naam en contract van links naar rechts. */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="staffName" className="text-sm font-semibold">
                Naam
              </Label>
              <Input
                id="staffName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 rounded-xl px-4 text-base font-medium"
              />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-sm font-semibold">Contract</span>
              <div role="radiogroup" aria-label="Contract" className="grid h-12 grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                {CONTRACT_OPTIONS.map((option) => {
                  const selected = contract === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setContract(option.value)}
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
          </div>

          {/* Account: actief of inactief, en de uitnodiging. */}
          <div className="flex flex-col gap-3 rounded-2xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-base font-semibold">
                  {member.isActive ? "Account is actief" : "Account is inactief"}
                </span>
                <span className="text-sm text-muted-foreground">
                  {member.isActive
                    ? "Deze medewerker staat in het rooster en kan inloggen."
                    : "Deze medewerker staat niet meer in het rooster en kan niet inloggen."}
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={handleToggleActive}
                className={cn(ACTION_BUTTON, "bg-background")}
              >
                <Power data-icon="inline-start" />
                {member.isActive ? "Deactiveren" : "Activeren"}
              </Button>
            </div>

            {!member.hasAcceptedInvite && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                <div className="flex flex-col">
                  <span className="text-base font-semibold">Uitnodiging openstaand</span>
                  <span className="text-sm text-muted-foreground">
                    De medewerker heeft het account nog niet aangemaakt.
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={handleInvite}
                  className={cn(ACTION_BUTTON, "bg-background")}
                >
                  <Link2 data-icon="inline-start" />
                  Nieuwe link
                </Button>
              </div>
            )}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
          <div className="flex sm:min-h-24 flex-col-reverse items-stretch gap-3 px-4 py-4 sm:px-8 sm:py-6 sm:flex-row sm:items-center sm:justify-between">
            <DeleteStaffButton userId={member.id} name={member.name} />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className={cn(ACTION_BUTTON, "flex-1 bg-background sm:flex-none")}
              >
                Sluiten
              </Button>
              <Button
                type="button"
                disabled={pending || !changed || !name.trim()}
                onClick={handleSave}
                className={cn(ACTION_BUTTON, "min-w-32 flex-1 sm:flex-none")}
              >
                {pending ? "Opslaan…" : "Opslaan"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}