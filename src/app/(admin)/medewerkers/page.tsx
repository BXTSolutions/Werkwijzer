import { prisma } from "@/lib/db";
import { StaffOverview } from "@/components/medewerkers/staff-overview";

export default async function MedewerkersPage() {
  const staff = await prisma.user.findMany({
    where: { role: "STAFF" },
    orderBy: { name: "asc" },
    include: { invite: true },
  });

  return (
    <StaffOverview
      staff={staff.map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        isActive: s.isActive,
        contractType: s.contractType,
        hasAcceptedInvite: !s.invite || s.invite.acceptedAt !== null,
      }))}
    />
  );
}