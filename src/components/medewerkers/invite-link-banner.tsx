"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function InviteLinkBanner({ path, onDismiss }: { path: string; onDismiss: () => void }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable; user can still select the text manually
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/5 px-5 py-4 text-sm">
      <div className="flex flex-col gap-1">
        <p className="font-medium">Uitnodigingslink klaar — deel deze met de medewerker</p>
        <code className="break-all text-muted-foreground">{url}</code>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="outline" onClick={handleCopy} className="h-10 rounded-xl bg-background px-4 text-base font-semibold">
          {copied ? "Gekopieerd!" : "Kopiëren"}
        </Button>
        <Button variant="ghost" onClick={onDismiss} className="h-10 rounded-xl px-4 text-base font-semibold">
          Sluiten
        </Button>
      </div>
    </div>
  );
}
