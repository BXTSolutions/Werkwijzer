"use client";

import { useState } from "react";
import { ChevronRight, Users } from "lucide-react";
import { SectionHeader } from "@/components/inklok/section-header";
import { AddStaffDialog } from "./add-staff-dialog";
import { InviteLinkBanner } from "./invite-link-banner";
import { StaffDialog } from "./staff-dialog";
import { ContractPill, StatusPill, type StaffRow } from "./staff-status";

/** Overzicht van alle medewerkers in nette kolommen; klik op een regel voor alle gegevens. */
export function StaffOverview({ staff }: { staff: StaffRow[] }) {
  const [invitePath, setInvitePath] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = staff.find((member) => member.id === selectedId) ?? null;

  const activeCount = staff.filter((member) => member.isActive).length;
  const head = "px-5 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase";

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        icon={Users}
        title="Medewerkers"
        subtitle={`${activeCount} actief · ${staff.length - activeCount} inactief`}
        action={<AddStaffDialog onInvite={setInvitePath} />}
      />

      {invitePath && <InviteLinkBanner path={invitePath} onDismiss={() => setInvitePath(null)} />}

      {staff.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-base text-muted-foreground">
          Nog geen medewerkers toegevoegd.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[56rem] border-collapse">
            <thead>
              <tr className="border-b bg-muted/40">
                <th className={head}>Naam</th>
                <th className={head}>E-mail</th>
                <th className={head}>Contract</th>
                <th className={head}>Status</th>
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {staff.map((member) => (
                <tr
                  key={member.id}
                  onClick={() => setSelectedId(member.id)}
                  className="group cursor-pointer border-b transition-colors last:border-b-0 hover:bg-primary/5"
                >
                  <td className="px-5 py-4 text-base font-semibold">{member.name}</td>
                  <td className="px-5 py-4 text-base text-muted-foreground">{member.email}</td>
                  <td className="px-5 py-4">
                    <ContractPill type={member.contractType} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusPill member={member} />
                  </td>
                  <td className="pr-4">
                    <ChevronRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <StaffDialog
          key={selected.id}
          member={selected}
          onOpenChange={(open) => !open && setSelectedId(null)}
          onInvite={setInvitePath}
        />
      )}
    </div>
  );
}