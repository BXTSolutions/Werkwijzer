"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Afwijzen en Goedkeuren naast elkaar, even groot en over de breedte van de kaart verdeeld. */
export function ApprovalButtons({
  onApprove,
  onReject,
}: {
  onApprove: () => Promise<void>;
  onReject: () => Promise<void>;
}) {
  const [isPending, startTransition] = useTransition();
  const base = "h-11 flex-1 rounded-xl text-base font-semibold";

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        disabled={isPending}
        onClick={() => startTransition(onReject)}
        className={cn(base, "bg-background")}
      >
        Afwijzen
      </Button>
      <Button disabled={isPending} onClick={() => startTransition(onApprove)} className={base}>
        Goedkeuren
      </Button>
    </div>
  );
}