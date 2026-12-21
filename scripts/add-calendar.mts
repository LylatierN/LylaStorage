// Adds a KU academic calendar PDF to the site: npm run calendar -- path/to/file.pdf
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCalendar } from '../app/kucalendar/parse.ts';
import { readOperations } from '../app/kucalendar/pdf.ts';

const path = process.argv[2];
if (!path) {
  console.error('Usage: npm run calendar -- path/to/calendar.pdf');
  process.exit(1);
}

const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync(path)) }).promise;
const pages = [];
for (let n = 1; n <= doc.numPages; n++) {
  const { fnArray, argsArray } = await (await doc.getPage(n)).getOperatorList();
  pages.push(readOperations(pdfjs.OPS, fnArray, argsArray));
}
const calendar = parseCalendar(pages);
const out = `calendarData/${calendar.year}.json`;
writeFileSync(out, JSON.stringify(calendar, null, 1) + '\n');

console.log(`Wrote ${out}: ${calendar.events.length} events.`);
for (const line of new Set(calendar.events.filter((e) => e.warning).map((e) => `${e.warning} (${e.title})`))) console.log(`Check: ${line}`);
