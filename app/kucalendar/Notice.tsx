'use client';

import { useEffect, useRef } from 'react';

const SEEN_KEY = 'calendar_notice_seen';

/** Tells visitors, once per visit, that this is not the university's own page. */
export default function Notice() {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {}
    if (!seen && !dialog.current?.open) dialog.current?.showModal();
  }, []);

  // Also runs when the dialog is closed with Escape.
  function remember() {
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {}
  }

  return (
    <dialog
      ref={dialog}
      lang="th"
      aria-labelledby="notice-title"
      onClose={remember}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[var(--surface)] p-6 text-[var(--foreground)] backdrop:bg-black/50"
    >
      <h2 id="notice-title" className="font-display text-2xl font-semibold">เว็บไซต์นี้ไม่ใช่เว็บทางการ</h2>
      <p className="mt-3">
        หน้านี้ไม่ใช่เว็บไซต์ทางการของมหาวิทยาลัยเกษตรศาสตร์ ข้อมูลปฏิทินมาจากไฟล์ PDF ของมหาวิทยาลัย ซึ่งผู้จัดทำอัปโหลดเองทุกปี จึงอาจมีข้อผิดพลาดหรือไม่เป็นปัจจุบัน
      </p>
      <p className="mt-3">โปรดตรวจสอบวันสำคัญกับประกาศของมหาวิทยาลัยอีกครั้ง</p>
      <form method="dialog" className="mt-6">
        <button className="w-full rounded-lg bg-[var(--bar)] px-4 py-3 font-medium text-[var(--bar-ink)] hover:opacity-90">รับทราบ</button>
      </form>
    </dialog>
  );
}
