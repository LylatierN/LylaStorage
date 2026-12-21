import type { AcademicCalendar, CalendarEvent, Program } from './types';

// Turns the drawn contents of KU's academic calendar PDF into events. The PDF is
// a table: what happens on the left, then a Thai and an international column for
// each semester. Cells are found from the table's lines, so rows can be added,
// removed or moved between years without changing this file.

export interface Box { x0: number; y0: number; x1: number; y1: number }
export interface PageContent {
  text: { x: number; y: number; str: string }[];
  lines: Box[];
}

interface Column { x0: number; x1: number; semester: string; program: Program }
interface Band { y0: number; y1: number }

// --- Table geometry ---

/** Groups numbers that are within `gap` of each other. */
function cluster<T>(items: T[], value: (item: T) => number, gap: number): T[][] {
  const groups: T[][] = [];
  let last = -Infinity;
  for (const item of [...items].sort((a, b) => value(a) - value(b))) {
    if (value(item) - last > gap) groups.push([]);
    groups[groups.length - 1].push(item);
    last = value(item);
  }
  return groups;
}

const midX = (b: Box) => (b.x0 + b.x1) / 2;
const midY = (b: Box) => (b.y0 + b.y1) / 2;
const mean = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length;

// Dashed lines are drawn as rows of tiny squares that cover half the length.
const COVERED = 0.35;

/** The rows between full-width horizontal lines, from the top down. */
function findBands(lines: Box[]): Band[] {
  const flat = lines.filter((l) => l.y1 - l.y0 < 3);
  if (!flat.length) return [];
  const width = Math.max(...flat.map((l) => l.x1)) - Math.min(...flat.map((l) => l.x0));
  const ys = cluster(flat, midY, 1.5)
    .filter((group) => group.reduce((sum, l) => sum + l.x1 - l.x0, 0) > width * COVERED)
    .map((group) => mean(group.map(midY)));
  return ys.slice(1).map((y1, i) => ({ y0: ys[i], y1 })).reverse();
}

/** Whether a vertical line, solid or dashed, crosses a row at x. */
function hasEdge(lines: Box[], band: Band, x: number): boolean {
  const covered = lines
    .filter((l) => l.x1 - l.x0 < 3 && Math.abs(midX(l) - x) < 1.5)
    .reduce((sum, l) => sum + Math.max(0, Math.min(l.y1, band.y1) - Math.max(l.y0, band.y0)), 0);
  return covered > (band.y1 - band.y0) * COVERED;
}

/** Where vertical lines cross a header row. */
function findEdges(lines: Box[], band: Band): number[] {
  // Taller than a dash: the dashes of a horizontal line would all count as one edge.
  const upright = lines.filter((l) => l.x1 - l.x0 < 3 && l.y1 - l.y0 > 3);
  return cluster(upright, midX, 1.5)
    .map((group) => mean(group.map(midX)))
    .filter((x) => hasEdge(lines, band, x));
}

/** The lines of text inside an area. */
function readLines(page: PageContent, x0: number, x1: number, band: Band): string[] {
  const inside = page.text.filter((t) => t.x >= x0 - 1 && t.x < x1 - 1 && t.y > band.y0 && t.y < band.y1);
  // sort() is stable, so each line keeps the order it was drawn in, which Thai marks need.
  return cluster(inside, (t) => -t.y, 2)
    .map((line) => fixThai(line.map((t) => t.str).join('')))
    .filter(Boolean);
}

/** The PDF's font has no text for the ring of "ำ", which leaves a space and "า". */
function fixThai(s: string): string {
  return s.replace(/ ([่-๋]?)[าำ]/g, '$1ำ').replace(/\s+/g, ' ').trim();
}

/** Reads the header rows. Null when the page does not have them. */
function findColumns(page: PageContent, bands: Band[]): { columns: Column[]; body: Band[] } | null {
  for (let i = 1; i < bands.length; i++) {
    const edges = findEdges(page.lines, bands[i]);
    const names = edges.slice(1).map((x1, c) => readLines(page, edges[c], x1, bands[i]).join(' '));
    if (!names.includes('หลักสูตรภาษาไทย') || !names.includes('หลักสูตรนานาชาติ')) continue;

    const top = findEdges(page.lines, bands[i - 1]);
    const semesters = top.slice(1).map((x1, c) => ({ x0: top[c], x1, name: readLines(page, top[c], x1, bands[i - 1]).join(' ') }));
    const columns = names.flatMap((name, c): Column[] => {
      if (!name.startsWith('หลักสูตร')) return [];
      const [x0, x1] = [edges[c], edges[c + 1]];
      const semester = semesters.find((s) => (x0 + x1) / 2 > s.x0 && (x0 + x1) / 2 < s.x1)?.name ?? '';
      return [{ x0, x1, semester, program: name === 'หลักสูตรนานาชาติ' ? 'international' : 'thai' }];
    });
    return { columns, body: bands.slice(i + 1) };
  }
  return null;
}

// --- Dates ---

const MONTHS = ['มค', 'กพ', 'มีค', 'เมย', 'พค', 'มิย', 'กค', 'สค', 'กย', 'ตค', 'พย', 'ธค'];
const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const WEEKDAY = '(อา|พฤ|จ|อ|พ|ศ|ส)\\s*\\.?\\s*';
const MONTH = '(ม\\.?ค|ก\\.?พ|มี\\.?ค|เม\\.?ย|พ\\.?ค|มิ\\.?ย|ก\\.?ค|ส\\.?ค|ก\\.?ย|ต\\.?ค|พ\\.?ย|ธ\\.?ค)\\.?\\s*';
// "จ.22 มิ.ย.69", "จ.2 - ศ.13 พ.ย.69", "จ.25 พ.ค. - ศ.12 มิ.ย.69", "พ.23 ธ.ค.69 - พฤ.21 ม.ค.70"
const DATE = new RegExp(
  `(?:${WEEKDAY}(\\d{1,2})\\s*(?:${MONTH}(\\d{2}(?:\\d{2})?)?)?\\s*[-–]\\s*)?${WEEKDAY}(\\d{1,2})\\s*${MONTH}(\\d{2}(?:\\d{2})?)(?!\\d)`,
);

const monthIndex = (s: string) => MONTHS.indexOf(s.replace(/\./g, ''));
const westernYear = (s: string) => (s.length === 2 ? 2500 + Number(s) : Number(s)) - 543;

function toDate(year: number, month: number, day: number): Date | null {
  const date = new Date(Date.UTC(year, month, day));
  return date.getUTCMonth() === month && date.getUTCDate() === day ? date : null;
}

export function parseDates(line: string) {
  const m = DATE.exec(line);
  if (!m) return null;
  const [match, startWeekday, startDay, startMonth, startYear, endWeekday, endDay, endMonth, endYear] = m;

  const month = monthIndex(endMonth);
  const year = westernYear(endYear);
  const end = toDate(year, month, Number(endDay));
  let start = end;
  if (startDay) {
    const m0 = startMonth ? monthIndex(startMonth) : month;
    const y0 = startYear ? westernYear(startYear) : m0 > month ? year - 1 : year;
    start = toDate(y0, m0, Number(startDay));
  }
  if (!start || !end || start > end) return null;

  const warning = [[start, startDay ? startWeekday : endWeekday] as const, [end, endWeekday] as const]
    .filter(([date, weekday], i) => (i === 0 || startDay) && WEEKDAYS[date.getUTCDay()] !== weekday)
    .map(([date, weekday]) => {
      const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
      return `The PDF says ${WEEKDAY_NAMES[WEEKDAYS.indexOf(weekday)]} for ${day}, but that is a ${WEEKDAY_NAMES[date.getUTCDay()]}.`;
    })
    .join(' ');
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  return { start: iso(start), end: iso(end), warning, rest: line.replace(match, '').trim() };
}

// --- Rows ---

type Entry = Pick<CalendarEvent, 'start' | 'end' | 'warning' | 'note'> & { round: string };

/** A cell can hold several dates, each with a line above naming its round, and notes below. */
function readCell(lines: string[]): Entry[] {
  if (lines.every((l) => /^[-–\s]*$/.test(l))) return [];
  const entries: Entry[] = [];
  let before: string[] = [];
  for (const line of lines) {
    const dates = parseDates(line);
    if (!dates) {
      before.push(line);
      continue;
    }
    const { rest, ...found } = dates;
    entries.push({ ...found, note: rest, round: before.join(' ') });
    before = [];
  }
  if (!entries.length) return [{ start: '', end: '', warning: '', note: before.join(' '), round: '' }];
  const last = entries[entries.length - 1];
  last.note = [last.note, ...before].filter(Boolean).join(' ');
  return entries;
}

const ARROW = /[➢\uf0d8]/;
const BULLET = /[•\uf09f\uf0b7]/;

const splitNote = (s: string) => {
  const [title, ...note] = s.replace(/\*{3}/g, '').split(/หมายเหตุ\s*:?/);
  return { title: title.replace(/\s+/g, ' ').trim(), note: note.join(' ').trim() };
};

/** Which students an event is for, from ID prefixes, "new students" or "asking to graduate" in its text. */
function readCohort(text: string, year: number): Pick<CalendarEvent, 'codes' | 'orBelow'> {
  const codes = [...text.matchAll(/รหัส\s*(\d{2})(?!\d)/g)].map((m) => Number(m[1]));
  if (codes.length) return { codes, orBelow: /รหัส\s*\d{2}\s*(และน้อยกว่า|ลงไป|และก่อนหน้า)/.test(text) };
  // Asking to graduate: year 4 and above.
  if (text.includes('ขอจบ')) return { codes: [(year % 100) - 3], orBelow: true };
  if (/นิสิต(เข้า)?ใหม่/.test(text)) return { codes: [year % 100], orBelow: false };
  return { codes: null, orBelow: false };
}

const CAMPUSES = ['บางเขน', 'กำแพงแสน', 'ศรีราชา', 'สกลนคร'];

function readCampuses(text: string): string[] | null {
  const found = CAMPUSES.filter((name) => text.includes(name));
  return found.length ? found : null;
}

/** Teachers' tasks, course reports (มคอ.) and handing in grades. */
const STAFF = /^อาจารย์|มคอ\.|ส่งคะแนน/;

export function parseCalendar(pages: PageContent[]): AcademicCalendar {
  const everything: Band = { y0: -Infinity, y1: Infinity };
  const heading = pages.flatMap((p) => readLines(p, -Infinity, Infinity, everything)).join('\n');
  const year = Number(/ปีการศึกษา\s*(25\d{2})/.exec(heading)?.[1]);
  if (!year) throw new Error('Could not find the academic year (ปีการศึกษา) in that PDF. Is it the academic calendar?');

  const events: CalendarEvent[] = [];
  let columns: Column[] = [];
  let titles: { title: string; note: string }[] = [];

  for (const page of pages) {
    const bands = findBands(page.lines);
    const header = findColumns(page, bands);
    if (header) columns = header.columns;
    if (!columns.length) continue;

    for (const band of header?.body ?? bands) {
      const label = readLines(page, -Infinity, columns[0].x0, band).join(' ');
      // One row can list several things that share its dates, each marked with an arrow.
      const [sub, ...items] = label.split(ARROW).map((s) => s.trim());
      let detail = sub; // no arrow: this row is part of the item above it
      if (items.length) {
        const last = items[items.length - 1].split(BULLET);
        detail = last.slice(1).join(' ');
        items[items.length - 1] = last[0];
        titles = items.map(splitNote);
      }
      const part = splitNote(detail.replace(BULLET, ''));

      for (let c = 0; c < columns.length; ) {
        // A cell without a line on its right is merged with the next one.
        let last = c;
        while (last < columns.length - 1 && !hasEdge(page.lines, band, columns[last].x1)) last++;
        const cell = columns.slice(c, last + 1);
        c = last + 1;

        for (const { round, note, ...dates } of readCell(readLines(page, cell[0].x0, cell[cell.length - 1].x1, band))) {
          for (const semester of new Set(cell.map((col) => col.semester))) {
            const programs = cell.filter((col) => col.semester === semester).map((col) => col.program);
            for (const item of titles) {
              const event = {
                title: item.title,
                detail: [part.title, round].filter(Boolean).join(' · '),
                note: [note, item.note, part.note].filter(Boolean).join(' '),
              };
              events.push({
                ...event, ...dates, semester, programs,
                campuses: readCampuses(`${event.title} ${event.detail} ${event.note}`),
                staff: STAFF.test(event.title),
                ...readCohort(`${event.title} ${event.detail} ${note}`, year),
              });
            }
          }
        }
      }
    }
  }
  if (!events.some((e) => e.start)) {
    throw new Error('Found the academic year but no dates in that PDF. Its table may have a different layout.');
  }
  return { year, events };
}
