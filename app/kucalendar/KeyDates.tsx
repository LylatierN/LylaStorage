import type { AcademicCalendar, Program } from './types';

// The term dates people search for, in Thai. Rendered on the server so that they
// are in the page itself; the calendar above only appears once its script runs.

const ROWS = [
  { label: 'วันเปิดภาคการศึกษา', match: /^วันเปิดภาคการศึกษา/ },
  { label: 'สอบกลางภาค', match: /^วันสอบกลางภาค/ },
  { label: 'สอบไล่ (ปลายภาค)', match: /^วันสอบไล่/ },
  { label: 'วันปิดภาคการศึกษา', match: /^วันปิดภาคการศึกษา/ },
];

const COLUMNS: { id: Program; label: string }[] = [
  { id: 'thai', label: 'หลักสูตรภาษาไทย' },
  { id: 'international', label: 'หลักสูตรนานาชาติ (อินเตอร์)' },
];

const thaiDate = (iso: string) =>
  new Date(iso).toLocaleDateString('th-TH-u-ca-buddhist', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function KeyDates({ calendar }: { calendar: AcademicCalendar }) {
  // By opening day: in the PDF's reading order, summer can come before the second semester.
  const opens = calendar.events.filter((e) => e.start && ROWS[0].match.test(e.title)).sort((x, y) => x.start.localeCompare(y.start));
  const semesters = [...new Set(opens.map((e) => e.semester))];
  const dates = (semester: string, program: Program, match: RegExp) => {
    const event = calendar.events.find((e) => e.start && e.semester === semester && e.programs.includes(program) && match.test(e.title));
    if (!event) return '–';
    return event.start === event.end ? thaiDate(event.start) : `${thaiDate(event.start)} – ${thaiDate(event.end)}`;
  };

  return (
    <section lang="th" className="mx-auto max-w-7xl space-y-4 px-4 pb-12">
      <h2 className="font-display text-2xl font-semibold">ปฏิทินการศึกษา มก. ปีการศึกษา {calendar.year}</h2>
      <p className="max-w-3xl text-sm">
        ปฏิทินการศึกษาระดับปริญญาตรี มหาวิทยาลัยเกษตรศาสตร์ (KU) ปีการศึกษา {calendar.year} ทั้งหลักสูตรภาษาไทยและหลักสูตรนานาชาติ
        เลือกดูตามชั้นปีและวิทยาเขตได้ ทั้งวันลงทะเบียนเรียน วันชำระเงิน วันเพิ่มถอนรายวิชา วันสอบกลางภาค และวันสอบไล่
      </p>
      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--muted)]">
              <th scope="col" className="p-3 font-medium">กำหนดการ</th>
              {COLUMNS.map((c) => <th key={c.id} scope="col" className="p-3 font-medium">{c.label}</th>)}
            </tr>
          </thead>
          {semesters.map((semester) => (
            <tbody key={semester} className="border-b border-[var(--border)] last:border-b-0">
              <tr><th scope="rowgroup" colSpan={3} className="px-3 pt-3 font-semibold">{semester}</th></tr>
              {ROWS.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="px-3 py-2 font-normal">{row.label}</th>
                  {COLUMNS.map((c) => <td key={c.id} className="px-3 py-2">{dates(semester, c.id, row.match)}</td>)}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}
