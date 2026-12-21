import type { Metadata } from 'next';
import CalendarApp from './CalendarApp';
import KeyDates from './KeyDates';
import Notice from './Notice';
import { sharedCalendars } from './shared';

export function generateMetadata(): Metadata {
  const year = sharedCalendars()[0]?.year ?? '';
  const title = `ปฏิทินการศึกษา มก. ${year} | KU Calendar`;
  const description =
    `ปฏิทินการศึกษา มหาวิทยาลัยเกษตรศาสตร์ ปีการศึกษา ${year} ดูวันเปิดเทอม วันลงทะเบียน วันสอบ ตามหลักสูตรไทยหรืออินเตอร์ ชั้นปี และวิทยาเขต. ` +
    'Kasetsart University academic calendar by program, year and campus.';
  return {
    title,
    description,
    alternates: { canonical: '/kucalendar' },
    openGraph: { title, description, url: '/kucalendar', siteName: 'LyLatier', locale: 'th_TH', type: 'website' },
    twitter: { card: 'summary_large_image' },
  };
}

export default function CalendarPage() {
  const shared = sharedCalendars();
  return (
    <main>
      <Notice />
      <CalendarApp shared={shared} />
      {shared[0] && <KeyDates calendar={shared[0]} />}
    </main>
  );
}
