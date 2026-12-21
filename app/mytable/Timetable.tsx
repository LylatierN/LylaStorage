import { DAYS, FIRST_HOUR, HOURS, layoutDay, SLOTS, type ClassItem } from './schedule';

const LANE_HEIGHT = 80;

/** The week grid. render.ts draws the same thing for the saved image: change both. */
export default function Timetable({ classes, onSelect }: { classes: ClassItem[]; onSelect: (id: number) => void }) {
  return (
    <div className="min-w-[1000px] border-r border-[var(--border)] text-[11px]">
      <div className="flex font-bold border-b border-[var(--border)]">
        <div className="w-20 shrink-0 py-2">Day / Time</div>
        {Array.from({ length: HOURS }, (_, i) => (
          <div key={i} className="flex-1 py-2 pl-1 border-l border-[var(--border)]">{FIRST_HOUR + i}:00</div>
        ))}
      </div>
      {DAYS.map(({ id, color }) => {
        const { placed, lanes } = layoutDay(classes, id);
        return (
          <div key={id} className="flex border-b border-[var(--border)]" style={{ height: lanes * LANE_HEIGHT }}>
            <div className="w-20 shrink-0 flex items-center justify-center font-black text-black" style={{ background: color }}>{id}</div>
            <div className="relative flex-1">
              <div className="absolute inset-0 flex" aria-hidden="true">
                {Array.from({ length: HOURS }, (_, i) => (
                  <div key={i} className="flex-1 border-l border-[var(--border)]" />
                ))}
              </div>
              {placed.map(({ item, start, span, lane }) => (
                <div
                  key={item.id}
                  className="absolute p-px"
                  style={{
                    left: `${(start / SLOTS) * 100}%`,
                    width: `${(span / SLOTS) * 100}%`,
                    top: lane * LANE_HEIGHT,
                    height: LANE_HEIGHT,
                  }}
                >
                  <button
                    onClick={() => onSelect(item.id)}
                    className="flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-md px-2 py-1.5 text-left leading-4 text-black hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white"
                    style={{ background: color }}
                    title={`Edit ${item.name}, ${item.start}–${item.end}${item.place ? `, ${item.place}` : ''}`}
                  >
                    <span className="w-full truncate">{item.start} – {item.end}</span>
                    <span className="w-full shrink-0 font-bold line-clamp-2 break-words">{item.name}</span>
                    <span className="w-full truncate text-black/70">{item.place}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
