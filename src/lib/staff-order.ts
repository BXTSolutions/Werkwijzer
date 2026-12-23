/** Medewerkers die in het rooster altijd onderaan staan, ongeacht contracttype of naam.
 * Alleen de weergavevolgorde verandert; er wordt niets in de database gewijzigd. */
const ALWAYS_LAST = ["ehrenburg"];

export function withLastStaffAtBottom<T extends { name: string }>(staff: T[]): T[] {
  const isLast = (member: T) => ALWAYS_LAST.some((part) => member.name.toLowerCase().includes(part));
  return [...staff.filter((member) => !isLast(member)), ...staff.filter(isLast)];
}
