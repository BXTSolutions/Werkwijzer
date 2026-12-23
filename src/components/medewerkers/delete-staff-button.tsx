"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { deleteStaffMember } from "@/app/(admin)/medewerkers/actions";

const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";

export function DeleteStaffButton({ userId, name }: { userId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (!checked) return;
    setPending(true);
    await deleteStaffMember(userId);
    setOpen(false);
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-11 rounded-xl border-destructive/30 bg-destructive/5 px-4 text-base font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 data-icon="inline-start" />
        Medewerker verwijderen
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setChecked(false);
            setPending(false);
          }
        }}
      >
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogHeader className="flex-row items-center gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <Trash2 className="size-6" />
            </span>
            <DialogTitle className="text-xl font-semibold tracking-tight">Medewerker verwijderen</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
            <p className="text-sm text-muted-foreground">
              Dit verwijdert {name} volledig, inclusief het account en alle beschikbaarheids-,
              verlof- en ziekmeldingen. Diensten die al zijn ingepland blijven staan, maar
              worden niet meer aan {name} toegewezen.
            </p>
            <label className="flex items-start gap-2.5 rounded-xl border p-4 text-sm">
              <Checkbox
                checked={checked}
                onCheckedChange={(value) => setChecked(value === true)}
                className="mt-0.5"
              />
              <span>Weet je zeker dat je {name} wilt verwijderen? Dit kan je niet ongedaan maken.</span>
            </label>
          </div>
          <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
            <div className="flex sm:min-h-24 items-center justify-between gap-3 px-4 py-4 sm:px-8 sm:py-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className={`${ACTION_BUTTON} bg-background`}
              >
                Annuleren
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={!checked || pending}
                onClick={handleDelete}
                className={ACTION_BUTTON}
              >
                {pending ? "Verwijderen…" : "Verwijderen"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}