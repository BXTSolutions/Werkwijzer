"use client";

import { useActionState, useEffect, useState } from "react";
import { Plus, UserPlus } from "lucide-react";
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
import { createStaffMember, type StaffActionState } from "@/app/(admin)/medewerkers/actions";

const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";
const FIELD = "h-12 rounded-xl px-4 text-base font-medium";

const CONTRACT_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Geen label" },
  { value: "VAST", label: "Vast contract" },
  { value: "NUL_UREN", label: "Nul uren contract" },
];

export function AddStaffDialog({ onInvite }: { onInvite: (path: string) => void }) {
  const [open, setOpen] = useState(false);
  const [contract, setContract] = useState("");
  const [state, action, pending] = useActionState<StaffActionState, FormData>(
    createStaffMember,
    undefined
  );

  useEffect(() => {
    if (state?.invitePath) {
      onInvite(state.invitePath);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to a Server Action result, not derived render state
      setOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)} className={cn(ACTION_BUTTON, "h-11")}>
        <Plus data-icon="inline-start" />
        Medewerker toevoegen
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
          <form action={action} className="flex flex-col">
            <input type="hidden" name="contractType" value={contract} />

            <DialogHeader className="flex-row items-center gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <UserPlus className="size-6" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <DialogTitle className="text-xl font-semibold tracking-tight">Medewerker toevoegen</DialogTitle>
                <p className="text-sm text-muted-foreground">
                  De medewerker krijgt een uitnodigingslink om zelf een wachtwoord in te stellen.
                </p>
              </div>
            </DialogHeader>

            <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="name" className="text-sm font-semibold">
                    Naam
                  </Label>
                  <Input id="name" name="name" required className={FIELD} />
                </div>
                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="email" className="text-sm font-semibold">
                    E-mailadres
                  </Label>
                  <Input id="email" name="email" type="email" required className={FIELD} />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold">Contract</span>
                <div role="radiogroup" aria-label="Contract" className="grid h-12 grid-cols-3 gap-1 rounded-xl bg-muted p-1">
                  {CONTRACT_OPTIONS.map((option) => {
                    const selected = contract === option.value;
                    return (
                      <button
                        key={option.value || "geen"}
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

              {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            </div>

            <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
              <div className="flex sm:min-h-24 items-center justify-end gap-2 px-4 py-4 sm:px-8 sm:py-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className={cn(ACTION_BUTTON, "bg-background")}
                >
                  Annuleren
                </Button>
                <Button type="submit" disabled={pending} className={cn(ACTION_BUTTON, "min-w-32")}>
                  {pending ? "Bezig…" : "Uitnodigen"}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}