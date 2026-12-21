export type Program = 'thai' | 'international';

export interface CalendarEvent {
  title: string;
  /** Campus, student group or admission round, when the row is split by one. */
  detail: string;
  note: string;
  semester: string;
  programs: Program[];
  /** ISO dates, both included. Empty when the PDF gives words instead of a date. */
  start: string;
  end: string;
  /** Student ID prefixes this is for (69 = entered in 2569). Null means everyone. */
  codes: number[] | null;
  /** Also for every prefix below the lowest in `codes`. */
  orBelow: boolean;
  /** Campuses this is for, as written in the PDF. Null means all of them. */
  campuses: string[] | null;
  /** Something teachers or departments do, not students. */
  staff: boolean;
  /** Set when a weekday printed in the PDF does not match its date. */
  warning: string;
}

export interface AcademicCalendar {
  /** Buddhist-era academic year, e.g. 2569. */
  year: number;
  events: CalendarEvent[];
}
