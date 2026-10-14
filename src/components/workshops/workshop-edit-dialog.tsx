"use client";

import { useActionState, useEffect, useState } from "react";
import { Pencil } from "lucide-react";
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
import { updateWorkshopDetails, type WorkshopActionState } from "@/app/(admin)/workshops/actions";

/** Knop + venster om de naam en datum van een workshop te wijzigen. */
export function WorkshopEditDialog({
  workshopId,
  name,
  dateKey,
}: {
  workshopId: string;
  name: string;
  dateKey: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<WorkshopActionState, FormData>(
    updateWorkshopDetails.bind(null, workshopId),
    undefined
  );

  useEffect(() => {
    if (state?.success) setOpen(false);
  }, [state]);

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil data-icon="inline-start" />
        Naam en datum wijzigen
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Naam en datum wijzigen</DialogTitle>
          </DialogHeader>
          <form key={`${name}|${dateKey}`} action={action} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="editWorkshopName">Naam</Label>
              <Input id="editWorkshopName" name="name" required maxLength={200} defaultValue={name} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="editWorkshopDate">Datum</Label>
              <Input
                id="editWorkshopDate"
                name="date"
                type="date"
                required
                defaultValue={dateKey}
                className="block w-full max-w-full overflow-hidden"
              />
            </div>

            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

            <DialogFooter className="flex-col sm:flex-col items-stretch gap-2">
              <Button type="submit" disabled={pending} className="self-end">
                {pending ? "Bezig…" : "Opslaan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
