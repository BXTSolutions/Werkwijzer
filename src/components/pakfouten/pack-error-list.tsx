import { PackageX } from "lucide-react";
import { SectionHeader } from "@/components/inklok/section-header";
import type { PackErrorRow } from "./types";

/** Alleen-lezen overzicht van de eigen pakfouten voor medewerkers. */
export function PackErrorList({ rows, periodLabel }: { rows: PackErrorRow[]; periodLabel: string }) {
  const head = "px-5 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase";

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        icon={PackageX}
        title="Mijn pakfouten"
        subtitle={`${rows.length} ${rows.length === 1 ? "pakfout" : "pakfouten"} · ${periodLabel}`}
      />

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-base text-muted-foreground">
          Geen pakfouten in deze periode. Goed bezig!
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 md:hidden">
            {rows.map((row) => (
              <div key={row.id} className="flex flex-col gap-2 rounded-2xl border bg-card p-4">
                <span className="text-sm font-semibold text-muted-foreground">{row.dateLabel}</span>
                <p className="text-base">{row.description}</p>
              </div>
            ))}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border bg-card md:block">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className={`${head} w-40`}>Datum</th>
                  <th className={head}>Pakfout</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b last:border-b-0">
                    <td className="px-5 py-4 align-top text-base font-semibold whitespace-nowrap">
                      {row.dateLabel}
                    </td>
                    <td className="px-5 py-4 align-top text-base">{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}