// The scan rules of LMT Check-in, acted out in the browser with made-up students.
// The real rules are in that project's database function `check_in`.

export type TypeId = "in" | "out";

/** Thai as the real site shows it, with English for visitors. */
export const TYPES: Record<TypeId, { th: string; en: string }> = {
  in: { th: "เช็กอิน", en: "Check-in" },
  out: { th: "เช็กเอาต์", en: "Check-out" },
};

export const STUDENTS = [
  { code: "LMT-DEMAAAA2", nickname: "Mali", group: "Blue" },
  { code: "LMT-DEMBBBB3", nickname: "Ton", group: "Red" },
  { code: "LMT-DEMCCCC4", nickname: "Fah", group: "Green" },
];
/** A QR code that has nothing to do with the camp. */
export const OTHER_CODE = "https://lyla-storage.vercel.app/qrmaker";

/** Time of each check-in, by `recordKey`. */
export type Records = Record<string, string>;
export const recordKey = (code: string, type: TypeId) => `${type}:${code}`;

export type Look = "ready" | "success" | "warning" | "error" | "waiting";
export type Result = {
  look: Look;
  th: string;
  en: string;
  next?: { th: string; en: string };
  student?: { nickname: string; group: string };
};

export const READY: Result = {
  look: "ready",
  th: "พร้อมสแกน",
  en: "Ready to scan",
  next: { th: "หันกล้องไปที่ QR code ของนักเรียน", en: "Point the camera at the student's QR code" },
};

export const NOT_SAVED: Result = {
  look: "waiting",
  th: "ยังไม่บันทึก กำลังลองใหม่",
  en: "Not saved yet. Trying again",
  next: { th: "ให้นักเรียนรอจนกว่าหน้าจอจะเป็นสีเขียว", en: "Keep the student here until this turns green" },
};

/** Applies one scan. Returns the same `records` when nothing was saved. */
export function scan(
  records: Records,
  code: string,
  type: TypeId,
  time: string,
): { records: Records; result: Result } {
  const student = STUDENTS.find((s) => s.code === code);
  if (!student) {
    return {
      records,
      result: {
        look: "error",
        th: "ไม่พบ QR นี้ในระบบ",
        en: "QR code not recognised",
        next: { th: "กรุณาพานักเรียนไปพบหัวหน้าฝ่ายทะเบียน", en: "Send the student to the head of registration" },
      },
    };
  }

  if (type === "out" && !records[recordKey(code, "in")]) {
    return {
      records,
      result: {
        look: "warning",
        th: "ยังไม่ได้เช็กอิน",
        en: "Not checked in yet",
        next: {
          th: "ตรวจสอบประเภทที่เลือก หรือพานักเรียนไปพบหัวหน้าฝ่ายทะเบียน",
          en: "Check the selected type, or send the student to a head",
        },
      },
    };
  }

  const { th } = TYPES[type];
  const done = type === "in" ? "Checked in" : "Checked out";
  // Check-out only confirms, without the student's details.
  const details = type === "in" ? student : undefined;
  const key = recordKey(code, type);
  const first = records[key];
  if (first) {
    return {
      records,
      result: {
        look: "warning",
        th: `${th}ไปแล้ว ${first} โดย You`,
        en: `Already ${done.toLowerCase()}, ${first} by You`,
        student: details,
      },
    };
  }
  return {
    records: { ...records, [key]: time },
    result: { look: "success", th: `${th}สำเร็จ`, en: done, student: details },
  };
}
