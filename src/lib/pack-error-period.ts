import {
  addUTCDays,
  formatWeekRangeLabel,
  getWeekStart,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";

export type PackErrorMode = "week" | "maand";

const MONTHS = [
  "januari",
  "februari",
  "maart",
  "april",
  "mei",
  "juni",
  "juli",
  "augustus",
  "september",
  "oktober",
  "november",
  "december",
];

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** De periode van de pakfouten-overzichten: één week of één maand, met navigatie naar de vorige
 * en volgende periode. `start` is een datum binnen de gewenste periode (standaard vandaag). */
export function resolvePackErrorPeriod(
  params: { periode?: string; start?: string },
  today: Date
) {
  const mode: PackErrorMode = params.periode === "maand" ? "maand" : "week";
  const anchor = params.start && DATE_KEY.test(params.start) ? parseDateKey(params.start) : today;

  if (mode === "week") {
    const from = getWeekStart(anchor);
    return {
      mode,
      from,
      to: addUTCDays(from, 6),
      label: formatWeekRangeLabel(from),
      anchorKey: toDateKey(anchor),
      prevKey: toDateKey(addUTCDays(from, -7)),
      nextKey: toDateKey(addUTCDays(from, 7)),
    };
  }

  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const from = new Date(Date.UTC(year, month, 1));
  const to = new Date(Date.UTC(year, month + 1, 0));
  return {
    mode,
    from,
    to,
    label: `${MONTHS[month]} ${year}`,
    anchorKey: toDateKey(anchor),
    prevKey: toDateKey(new Date(Date.UTC(year, month - 1, 1))),
    nextKey: toDateKey(new Date(Date.UTC(year, month + 1, 1))),
  };
}