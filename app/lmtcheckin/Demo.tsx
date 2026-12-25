"use client";

import { useState } from "react";
import {
  NOT_SAVED, OTHER_CODE, READY, STUDENTS, TYPES, recordKey, scan,
  type Look, type Records, type Result, type TypeId,
} from "./rules";

type Qr = { path: string; size: number };

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok" });
const now = () => clock.format(new Date());

const icons: Record<Exclude<Look, "ready">, string> = {
  success: "M10 18.5l5.5 5.5L26 13",
  warning: "M18 9v11M18 26.5v.5",
  error: "M12 12l12 12M24 12L12 24",
  waiting: "M10 18h.1M18 18h.1M26 18h.1",
};
const iconInk = { success: "#0f7a3d", warning: "#ffc53d", error: "#c22a2a", waiting: "#3d4860" };

function QrImage({ path, size }: Qr) {
  return (
    <svg viewBox={`-2 -2 ${size + 4} ${size + 4}`} aria-hidden="true" className="w-full bg-white" shapeRendering="crispEdges">
      <path d={path} fill="#14213d" />
    </svg>
  );
}

/** `codes` holds a drawn QR code for each student's code and for OTHER_CODE. */
export default function Demo({ codes }: { codes: Record<string, Qr> }) {
  const [type, setType] = useState<TypeId>("in");
  const [records, setRecords] = useState<Records>({});
  const [result, setResult] = useState<Result>(READY);
  const [inView, setInView] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  // A scan made without internet, waiting to be sent.
  const [waiting, setWaiting] = useState<{ code: string; type: TypeId } | null>(null);

  function save(code: string, scanType: TypeId) {
    const next = scan(records, code, scanType, now());
    setRecords(next.records);
    setResult(next.result);
    setWaiting(null);
  }

  function onScan(code: string) {
    setInView(code);
    if (online) return save(code, type);
    setWaiting({ code, type });
    setResult(NOT_SAVED);
  }

  function onConnection(connected: boolean) {
    setOnline(connected);
    if (connected && waiting) save(waiting.code, waiting.type);
  }

  function onType(next: TypeId) {
    setType(next);
    setInView(null);
    setResult(READY);
  }

  function reset() {
    setRecords({});
    setWaiting(null);
    setOnline(true);
    onType("in");
  }

  const count = STUDENTS.filter((s) => records[recordKey(s.code, type)]).length;
  const cards = [
    ...STUDENTS.map((s) => ({ code: s.code, name: s.nickname })),
    { code: OTHER_CODE, name: "Not a camp code" },
  ];

  return (
    <div className="grid items-center gap-8 md:grid-cols-[320px_1fr] md:gap-14">
      <div className="mx-auto w-full max-w-80 overflow-hidden rounded-[32px] border-8 border-[#14213d] bg-[#14213d]">
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-white">
          <span lang="th" className="font-display text-base">{TYPES[type].th}</span>
          <span>{count} of {STUDENTS.length} done</span>
        </div>
        <div className="grid h-48 place-items-center">
          <div className="grid size-36 place-items-center rounded-2xl border-4 border-white/80 p-3">
            {inView && <QrImage {...codes[inView]} />}
          </div>
        </div>
        <div aria-live="polite" className={`flex min-h-64 flex-col justify-center gap-3 px-5 py-5 checkin-${result.look}`}>
          <div className="flex items-center gap-3">
            {result.look !== "ready" && (
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0">
                <circle cx="18" cy="18" r="18" fill="currentColor" />
                <path d={icons[result.look]} stroke={iconInk[result.look]} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <div>
              <p lang="th" className="font-display text-xl leading-snug font-semibold">{result.th}</p>
              <p className="text-sm">{result.en}</p>
            </div>
          </div>
          {result.student && (
            <div>
              <p className="font-display text-5xl leading-tight font-semibold">{result.student.nickname}</p>
              <p className="mt-1">Group {result.student.group}</p>
            </div>
          )}
          {result.next && (
            <div>
              <p lang="th" className="leading-snug">{result.next.th}</p>
              <p className="mt-1 text-sm">{result.next.en}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-7">
        <fieldset>
          <legend className="font-semibold">1. Choose what you are scanning for</legend>
          <div className="mt-3 flex flex-wrap gap-x-6">
            {(Object.keys(TYPES) as TypeId[]).map((id) => (
              <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="radio" name="type" className="size-5" checked={type === id} onChange={() => onType(id)} />
                {TYPES[id].en}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <p className="font-semibold">2. Scan a QR code</p>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
            {cards.map(({ code, name }) => (
              <button
                key={code}
                onClick={() => onScan(code)}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-xs font-medium sm:p-3 sm:text-sm hover:border-[var(--primary)]"
              >
                <QrImage {...codes[code]} />
                <span><span className="sr-only">Scan: </span>{name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold">3. Try to break it</p>
          <p className="mt-2 max-w-[52ch] text-[var(--muted)]">
            Scan someone twice, check out a student who never arrived, or scan with the internet off and then turn it back on.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6">
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input type="checkbox" className="size-5" checked={!online} onChange={(e) => onConnection(!e.target.checked)} />
              Turn off the internet
            </label>
            <button onClick={reset} className="min-h-11 cursor-pointer font-medium text-[var(--primary)] underline underline-offset-4">
              Start over
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
