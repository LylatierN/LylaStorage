import qrcode from "qrcode-generator";
import Footer from "@/components/Footer";
import Demo from "./Demo";
import { OTHER_CODE, STUDENTS } from "./rules";

const APP_URL = "https://lmt-check-in.vercel.app/";

const steps = [
  { title: "Upload the list", text: "The head of registration uploads the camp's spreadsheet. Each student gets a random QR code with no personal details inside.", ready: false },
  { title: "Email the codes", text: "Each student is sent their own QR code by email before camp.", ready: false },
  { title: "Scan at the gate", text: "Staff open the site on their own phones, sign in and scan. Several people can scan at once.", ready: true },
  { title: "See who is missing", text: "A live list shows who has arrived and who hasn't.", ready: false },
];

const access = [
  { what: "Scan QR codes", staff: true },
  { what: "See nickname, full name and group", staff: true },
  { what: "See email and allergies", staff: false },
  { what: "Check in by name, or undo a check-in", staff: false },
  { what: "Upload students and send emails", staff: false },
];

function drawQr(text: string) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const size = qr.getModuleCount();
  let path = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    }
  }
  return { path, size };
}
const codes = Object.fromEntries([...STUDENTS.map((s) => s.code), OTHER_CODE].map((code) => [code, drawQr(code)]));

export default function LMTCheckInPage() {
  const heading = "font-display text-3xl font-semibold";
  return (
    <>
      <main className="mx-auto flex max-w-5xl flex-col gap-20 px-5 pt-12 pb-16 sm:pt-20">
        <section>
          <h2 className="font-display max-w-[18ch] text-4xl leading-tight font-semibold text-balance sm:text-6xl">
            Check in a whole camp by scanning QR codes
          </h2>
          <p className="mt-5 max-w-[58ch] text-lg text-[var(--muted)]">
            LMT Check-in is a website for the registration team at LMT, a student camp. Staff scan each student&apos;s
            QR code with a phone, and the screen says straight away whether to let them through.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href={APP_URL} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[var(--primary)] px-6 py-3 font-semibold text-white hover:bg-[#14213d]">
              Open LMT Check-in ↗
            </a>
            <p className="text-sm text-[var(--muted)]">Only camp staff can sign in. Everyone else can try the demo below.</p>
          </div>
        </section>

        <section>
          <h2 className={heading}>Try the scanner</h2>
          <p className="mt-2 mb-8 max-w-[58ch] text-[var(--muted)]">
            The students are made up and nothing is saved. The real site is in Thai, so the demo adds English.
          </p>
          <Demo codes={codes} />
        </section>

        <section>
          <h2 className={heading}>From sign-up list to camp gate</h2>
          <p className="mt-2 max-w-[58ch] text-[var(--muted)]">
            The site is still being built for the 2027 camp. Signing in and scanning came first; the steps marked
            &ldquo;planned&rdquo; come next.
          </p>
          <ol className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {steps.map(({ title, text, ready }, i) => (
              <li key={title} className="border-t-2 border-[var(--foreground)] pt-4">
                <h3 className="text-lg font-semibold">
                  {i + 1}. {title}
                  <span className="ml-2 text-sm font-normal text-[var(--muted)]">{ready ? "built" : "planned"}</span>
                </h3>
                <p className="mt-1 max-w-[46ch] text-[var(--muted)]">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-10 md:grid-cols-2 md:gap-14">
          <div>
            <h2 className={heading}>Who can do what</h2>
            <p className="mt-2 max-w-[46ch] text-[var(--muted)]">
              This is the plan for the finished site. Staff only get what they need at the gate. The database enforces this, so private details never reach a staff phone.
            </p>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-[var(--foreground)]">
                <th scope="col" className="py-2 pr-3 font-semibold">Action</th>
                <th scope="col" className="px-3 py-2 font-semibold">Staff</th>
                <th scope="col" className="py-2 pl-3 font-semibold">Head</th>
              </tr>
            </thead>
            <tbody>
              {access.map(({ what, staff }) => (
                <tr key={what} className="border-b border-[var(--border)]">
                  <th scope="row" className="py-3 pr-3 font-normal">{what}</th>
                  <td className={`px-3 py-3 ${staff ? "font-semibold" : "text-[var(--muted)]"}`}>{staff ? "Yes" : "No"}</td>
                  <td className="py-3 pl-3 font-semibold">Yes</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h2 className={heading}>What it&apos;s made with</h2>
          <p className="mt-2 max-w-[62ch] text-[var(--muted)]">
            Next.js and TypeScript on Vercel, with Supabase for sign-in and data. The database decides which scan came
            first: in a test with 20 simulated staff scanning the same 50 codes, it saved exactly 50 check-ins.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
