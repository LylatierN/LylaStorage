// The timetable's data: days, time slots, lanes, the .txt format, and storage.

export const DAYS = [
  { id: 'MON', label: 'Monday', color: '#ffc64b' },
  { id: 'TUE', label: 'Tuesday', color: '#f254ff' },
  { id: 'WED', label: 'Wednesday', color: '#20dc29' },
  { id: 'THU', label: 'Thursday', color: '#ff904b' },
  { id: 'FRI', label: 'Friday', color: '#1fbcff' },
  { id: 'SAT', label: 'Saturday', color: '#bb41fc' },
] as const;

export type Day = (typeof DAYS)[number]['id'];

/** The table runs from 8:00 to 21:00 in half-hour slots. */
export const FIRST_HOUR = 8;
export const HOURS = 13;
export const SLOTS = HOURS * 2;

export interface ClassInput {
  name: string;
  place: string;
  day: Day;
  start: string; // "HH:MM"
  end: string;
}

export interface ClassItem extends ClassInput {
  id: number;
}

/** Half-hour slot a time falls in, rounding down; NaN if it isn't a time. */
export function timeToSlot(time: string): number {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(time);
  if (!m) return NaN;
  return (Number(m[1]) - FIRST_HOUR) * 2 + (Number(m[2]) >= 30 ? 1 : 0);
}

/** Minutes the time pickers step by. */
export const MINUTE_STEP = 5;

const LAST_TIME = 24 * 60 - MINUTE_STEP;

/** Minutes since midnight; NaN if it isn't a time. */
function toMinutes(time: string): number {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(time);
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
}

const fromMinutes = (total: number) =>
  [Math.floor(total / 60), total % 60].map((n) => String(n).padStart(2, '0')).join(':');

/** Nearest time on a 5-minute step, without passing midnight. Anything that isn't a time is returned as is. */
export function snapTime(time: string): string {
  const total = toMinutes(time);
  if (Number.isNaN(total)) return time;
  return fromMinutes(Math.min(Math.round(total / MINUTE_STEP) * MINUTE_STEP, LAST_TIME));
}

/** `end` if it is after `start`; otherwise an hour after `start`, stopping where the table does. */
export function endAfter(start: string, end: string): string {
  const from = toMinutes(start);
  if (Number.isNaN(from) || toMinutes(end) > from) return end;
  const close = (FIRST_HOUR + HOURS) * 60;
  return fromMinutes(Math.min(from + 60, from < close ? close : LAST_TIME));
}

/** What is wrong with a class, or null if it can go in the table. */
export function validate(c: ClassInput): string | null {
  if (!c.name.trim()) return 'Enter a class name.';
  const start = timeToSlot(c.start);
  const end = timeToSlot(c.end);
  if (Number.isNaN(start) || Number.isNaN(end)) return 'Enter a start and end time.';
  if (start < 0 || end > SLOTS) return 'Classes must be between 08:00 and 21:00.';
  if (end <= start) return 'The end time must be at least one half-hour slot after the start time.';
  return null;
}

export interface PlacedClass {
  item: ClassItem;
  start: number;
  span: number;
  lane: number;
}

/** Positions a day's classes. Classes that overlap go in separate lanes, one below the other. */
export function layoutDay(classes: ClassItem[], day: Day): { placed: PlacedClass[]; lanes: number } {
  const laneEnds: number[] = [];
  const placed = classes
    .filter((c) => c.day === day)
    .map((item) => {
      const start = timeToSlot(item.start);
      return { item, start, span: timeToSlot(item.end) - start };
    })
    .sort((a, b) => a.start - b.start)
    .map((p) => {
      const free = laneEnds.findIndex((end) => end <= p.start);
      const lane = free === -1 ? laneEnds.length : free;
      laneEnds[lane] = p.start + p.span;
      return { ...p, lane };
    });
  return { placed, lanes: Math.max(1, laneEnds.length) };
}

// --- Text files: one "name, day, start, end, place" per line ---

export function toText(classes: ClassItem[]): string {
  return classes.map((c) => [c.name, c.day, c.start, c.end, c.place].join(', ')).join('\n');
}

// The day and times anchor the match, so names and places may contain commas.
const LINE = /^(.+?)\s*,\s*([a-z]+)\s*,\s*(\d{1,2}:\d{2})\s*,\s*(\d{1,2}:\d{2})\s*(?:,\s*(.*))?$/i;

/** Reads a text file; throws an Error naming the first bad line. */
export function parseText(text: string): ClassInput[] {
  const classes: ClassInput[] = [];
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const m = LINE.exec(line);
    if (!m) throw new Error(`Line ${i + 1}: expected "name, day, start, end, place (optional)".`);
    const day = DAYS.find((d) => d.id === m[2].toUpperCase())?.id;
    if (!day) throw new Error(`Line ${i + 1}: "${m[2]}" is not a day. Use ${DAYS.map((d) => d.id).join(', ')}.`);
    const item = { name: m[1], day, start: m[3].padStart(5, '0'), end: m[4].padStart(5, '0'), place: m[5] ?? '' };
    const problem = validate(item);
    if (problem) throw new Error(`Line ${i + 1}: ${problem}`);
    classes.push(item);
  });
  if (!classes.length) throw new Error('That file has no classes in it.');
  return classes;
}

// --- Storage ---

const STORAGE_KEY = 'mytable_classes';

export function loadClasses(): ClassItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveClasses(classes: ClassItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
  } catch {}
}
