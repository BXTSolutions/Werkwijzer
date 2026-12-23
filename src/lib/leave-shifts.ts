import { prisma } from "@/lib/db";

/** Haalt de geplande diensten van een medewerker weg op de dagen van een goedgekeurd verlof
 * of ziekmelding voor hele dagen. Alleen dagen binnen de verlofperiode: diensten ervoor en
 * erna blijven staan.
 *
 * Veilig voor gewerkte uren: een dienst waar al een inkloktijd aan hangt (dus echt
 * gewerkte uren) wordt nooit verwijderd. Hoorde een dienst bij een vast patroon, dan wordt
 * die dag uitgesloten zodat het patroon hem niet opnieuw aanmaakt; de weken erna lopen
 * gewoon door. */
export async function removeShiftsDuringLeave(leave: {
  userId: string;
  startDate: Date;
  endDate: Date;
  startTime: string | null;
  endTime: string | null;
}) {
  // Verlof voor een deel van de dag laten we ongemoeid; alleen hele dagen.
  if (leave.startTime || leave.endTime) return 0;

  const shifts = await prisma.shift.findMany({
    where: {
      assignedUserId: leave.userId,
      date: { gte: leave.startDate, lte: leave.endDate },
      timeEntries: { none: {} },
      correctionMinutes: null,
    },
    select: { id: true, date: true, permanentShiftId: true },
  });
  if (shifts.length === 0) return 0;

  await prisma.$transaction([
    ...shifts
      .filter((shift) => shift.permanentShiftId)
      .map((shift) =>
        prisma.permanentShiftException.upsert({
          where: {
            permanentShiftId_date: {
              permanentShiftId: shift.permanentShiftId!,
              date: shift.date,
            },
          },
          create: { permanentShiftId: shift.permanentShiftId!, date: shift.date },
          update: {},
        })
      ),
    prisma.shift.deleteMany({ where: { id: { in: shifts.map((shift) => shift.id) } } }),
  ]);

  return shifts.length;
}
