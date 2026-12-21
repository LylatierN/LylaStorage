import { addDays, dayLabel, kindOf, layOutWeek, monthOf, weeksOf } from './calendar';
import type { CalendarEvent } from './types';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_LANES = 4;

interface Props {
  month: string;
  today: string;
  events: CalendarEvent[];
  selected: string | null;
  onSelect: (day: string) => void;
}

export default function MonthGrid({ month, today, events, selected, onSelect }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="grid grid-cols-7 border-b border-[var(--border)] text-center text-xs font-medium text-[var(--muted)]">
        {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
      </div>
      {weeksOf(month).map((week) => {
        const bars = layOutWeek(events, week);
        return (
          <div key={week} className="relative grid grid-cols-7 border-b border-[var(--border)] last:border-b-0">
            {WEEKDAYS.map((_, i) => {
              const day = addDays(week, i);
              const here = bars.filter((b) => b.column <= i && b.column + b.span > i);
              const hidden = here.filter((b) => b.lane >= MAX_LANES).length;
              return (
                <button
                  key={day}
                  onClick={() => onSelect(day)}
                  aria-pressed={selected === day}
                  aria-label={`${dayLabel(day)}, ${here.length} ${here.length === 1 ? 'event' : 'events'}`}
                  className={`flex h-20 flex-col items-center justify-between border-r border-[var(--border)] p-1 text-sm last:border-r-0 sm:h-36 sm:items-start ${
                    selected === day ? 'bg-[#d5ebe0]' : 'hover:bg-[var(--background)]'
                  } ${monthOf(day) === month ? '' : 'text-[var(--muted)] opacity-60'}`}
                >
                  <span className={`grid size-6 place-items-center rounded-full ${day === today ? 'bg-[var(--bar)] font-semibold text-[var(--bar-ink)]' : ''}`}>
                    {Number(day.slice(8))}
                  </span>
                  {hidden > 0 && <span className="text-xs text-[var(--muted)]">+{hidden}<span className="hidden sm:inline"> more</span></span>}
                </button>
              );
            })}
            {/* Bars are for the eye only: the day buttons and the list carry the same information. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-8 grid auto-rows-[6px] grid-cols-7 gap-y-0.5 sm:auto-rows-[20px]">
              {bars.filter((b) => b.lane < MAX_LANES).map((b) => (
                <div
                  key={`${b.lane}-${b.column}`}
                  className="mx-0.5 truncate rounded px-1.5 text-xs leading-5 text-[#10261f]"
                  style={{ gridColumn: `${b.column + 1} / span ${b.span}`, gridRow: b.lane + 1, background: kindOf(b.event).color }}
                >
                  <span className="hidden sm:inline">{b.starts ? '' : '… '}{b.event.title}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
