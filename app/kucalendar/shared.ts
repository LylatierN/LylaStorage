import fs from 'fs';
import path from 'path';
import type { AcademicCalendar } from './types';

/** The calendars published with the site, newest first. Added with `npm run calendar`. */
export function sharedCalendars(): AcademicCalendar[] {
  const dir = path.join(process.cwd(), 'calendarData');
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name): AcademicCalendar => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')))
    .sort((a, b) => b.year - a.year);
}
