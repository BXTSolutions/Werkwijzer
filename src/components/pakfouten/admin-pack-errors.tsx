"use client";

import { useState } from "react";
import { ChevronRight, PackageX, Plus } from "lucide-react";
import { SectionHeader } from "@/components/inklok/section-header";
import { Button } from "@/components/ui/button";
import { PackErrorDialog } from "./pack-error-dialog";
import type { PackErrorRow } from "./types";

/** Overzicht van pakfouten voor de beheerder: kop met toevoegknop en een ruime tabel; klik op een
 * regel om hem te bewerken of te verwijderen. */
export function AdminPackErrors({
  rows,
  staff,
  userId,
  periodLabel,
  todayKey,
}: {
  rows: PackErrorRow[];
  staff: { id: string; name: string }[];
  userId?: string;
  periodLabel: string;
  todayKey: string;
}) {
  const [dialog, setDialog] = useState<{ row: PackErrorRow | null } | null>(null);
  const head = "px-5 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase";

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        icon={PackageX}
        title="Pakfouten"
        subtitle={`${rows.length} ${rows.length === 1 ? "pakfout" : "pakfouten"} · ${periodLabel}`}
        action={
          <Button
            type="button"
            onClick={() => setDialog({ row: null })}
            className="h-11 rounded-xl px-5 text-base font-semibold"
          >
            <Plus data-icon="inline-start" />
            Pakfout registreren
          </Button>
        }
      />

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-base text-muted-foreground">
          Geen pakfouten in deze periode.
        </div>
      ) : (
        <>
          {/* Telefoon: kaarten. */}
          <div className="flex flex-col gap-3 md:hidden">
            {rows.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => setDialog({ row })}
                className="flex flex-col gap-2 rounded-2xl border bg-card p-4 text-left"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-base font-semibold">{row.studentName}</span>
                  <span className="text-sm text-muted-foreground">{row.dateLabel}</span>
                </div>
                <p className="text-base text-muted-foreground">{row.description}</p>
              </button>
            ))}
          </div>

          {/* Breder scherm: tabel. */}
          <div className="hidden overflow-hidden rounded-2xl border bg-card md:block">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className={`${head} w-36`}>Datum</th>
                  <th className={`${head} w-60`}>Student</th>
                  <th className={head}>Pakfout</th>
                  <th className="w-12" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setDialog({ row })}
                    className="group cursor-pointer border-b transition-colors last:border-b-0 hover:bg-primary/5"
                  >
                    <td className="px-5 py-4 align-top text-base font-semibold whitespace-nowrap">
                      {row.dateLabel}
                    </td>
                    <td className="px-5 py-4 align-top text-base font-semibold">{row.studentName}</td>
                    <td className="px-5 py-4 align-top text-base text-muted-foreground">{row.description}</td>
                    <td className="pr-4 align-top pt-4">
                      <ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {dialog && (
        <PackErrorDialog
          key={dialog.row?.id ?? "nieuw"}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          staff={staff}
          packError={dialog.row}
          defaultUserId={userId}
          todayKey={todayKey}
        />
      )}
    </div>
  );
}