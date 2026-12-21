import { kindOf, rangeLabel } from './calendar';
import type { CalendarEvent } from './types';

export default function EventList({ events }: { events: CalendarEvent[] }) {
  return (
    <ul className="divide-y divide-[var(--border)]">
      {events.map((e, i) => (
        <li key={i} className="flex gap-3 py-3 text-sm">
          <span aria-hidden="true" className="mt-1 size-3 shrink-0 rounded-sm" style={{ background: kindOf(e).color }} />
          <div className="min-w-0 space-y-0.5">
            <p className="font-semibold">{e.start ? rangeLabel(e) : e.semester}</p>
            <p lang="th">{e.title}</p>
            {e.detail && <p lang="th" className="font-medium">{e.detail}</p>}
            {e.note && <p lang="th" className="text-xs text-[var(--muted)]">{e.note}</p>}
            {e.warning && <p className="text-xs font-medium text-[#a32d13]">{e.warning} Check with the university.</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
