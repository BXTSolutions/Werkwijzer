"use client";

import { Button } from "@/components/ui/button";
import { cancelLeave } from "@/app/(staff)/verlof/actions";

export function CancelLeaveButton({ leaveId }: { leaveId: string }) {
  return (
    <Button
      variant="outline"
      onClick={() => cancelLeave(leaveId)}
      className="h-11 w-full rounded-xl border-destructive/30 bg-destructive/5 text-base font-semibold text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive"
    >
      Intrekken
    </Button>
  );
}