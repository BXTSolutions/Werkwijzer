export type PackErrorRow = {
  id: string;
  userId: string;
  studentName: string;
  /** YYYY-MM-DD */
  dateKey: string;
  /** Bv. "wo 23 dec". */
  dateLabel: string;
  description: string;
};