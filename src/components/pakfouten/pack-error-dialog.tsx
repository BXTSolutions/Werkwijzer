"use client";

import { useActionState, useEffect, useState } from "react";
import { PackageX, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  createPackError,
  deletePackError,
  updatePackError,
  type PackErrorActionState,
} from "@/app/(admin)/pakfouten/actions";
import type { PackErrorRow } from "./types";

const ACTION_BUTTON = "h-11 rounded-xl px-5 text-base font-semibold";
const DANGER_BUTTON =
  "h-11 rounded-xl border-destructive/30 bg-destructive/5 px-4 text-base font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive";
const FIELD = "h-12 rounded-xl px-4 text-base font-medium";

/** Venster om een pakfout vast te leggen (packError = null) of te wijzigen. Alleen voor beheerders. */
export function PackErrorDialog({
  open,
  onOpenChange,
  staff,
  packError,
  defaultUserId,
  todayKey,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff: { id: string; name: string }[];
  packError: PackErrorRow | null;
  defaultUserId?: string;
  todayKey: string;
}) {
  const [state, action, pending] = useActionState<PackErrorActionState, FormData>(
    packError ? updatePackError.bind(null, packError.id) : createPackError,
    undefined
  );
  const [userId, setUserId] = useState(packError?.userId ?? defaultUserId ?? "");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (state?.success) onOpenChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  async function handleDelete() {
    if (!packError) return;
    setDeleting(true);
    await deletePackError(packError.id);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <form action={action} className="flex flex-col">
          <input type="hidden" name="userId" value={userId} />

          <DialogHeader className="flex-row items-center gap-4 border-b bg-muted/40 px-4 py-4 sm:px-6 sm:py-5 pr-14">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <PackageX className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <DialogTitle className="text-xl font-semibold tracking-tight">
                {packError ? "Pakfout bewerken" : "Pakfout registreren"}
              </DialogTitle>
              <p className="text-sm text-muted-foreground">
                Kies de student, de datum en wat er is misgegaan bij het inpakken.
              </p>
            </div>
          </DialogHeader>

          <div className="flex flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
            {/* Student en datum van links naar rechts. */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="packErrorUser" className="text-sm font-semibold">
                  Student
                </Label>
                <Select value={userId || null} onValueChange={(value) => setUserId(value ?? "")}>
                  <SelectTrigger id="packErrorUser" className={cn(FIELD, "w-full data-[size=default]:h-12")}>
                    <SelectValue placeholder="Kies een student">
                      {() => staff.find((s) => s.id === userId)?.name ?? "Kies een student"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false} side="bottom" align="start">
                    {staff.map((member) => (
                      <SelectItem key={member.id} value={member.id} className="py-2 pl-3 text-base font-medium">
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="packErrorDate" className="text-sm font-semibold">
                  Datum
                </Label>
                <Input
                  id="packErrorDate"
                  name="date"
                  type="date"
                  required
                  defaultValue={packError?.dateKey ?? todayKey}
                  className={cn(FIELD, "block w-full max-w-full overflow-hidden")}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="packErrorDescription" className="text-sm font-semibold">
                Wat was de pakfout?
              </Label>
              <Textarea
                id="packErrorDescription"
                name="description"
                required
                maxLength={1000}
                defaultValue={packError?.description ?? ""}
                placeholder="Bijvoorbeeld: verkeerd artikel ingepakt bij order 12345"
                className="min-h-32 rounded-xl px-4 py-3 text-base"
              />
            </div>

            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
          </div>

          <DialogFooter className="m-0 block rounded-none border-t bg-muted/40 p-0">
            <div className="flex sm:min-h-24 flex-col-reverse items-stretch gap-3 px-4 py-4 sm:px-8 sm:py-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {packError && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={deleting}
                    onClick={handleDelete}
                    className={cn(DANGER_BUTTON, "w-full sm:w-auto")}
                  >
                    <Trash2 data-icon="inline-start" />
                    Verwijderen
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className={cn(ACTION_BUTTON, "flex-1 bg-background sm:flex-none")}
                >
                  Annuleren
                </Button>
                <Button
                  type="submit"
                  disabled={pending || !userId}
                  className={cn(ACTION_BUTTON, "min-w-32 flex-1 sm:flex-none")}
                >
                  {pending ? "Opslaan…" : "Opslaan"}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}