# LylaStorage

A site of small projects, each full screen with its own look, by [LylatierN](https://github.com/LylatierN).

## Projects

### QR Maker
Generate QR codes for URLs, plain text, Wi-Fi, email, phone numbers, and SMS. Customize colors (including separate eye-module color), error correction level, and size. Download as PNG or SVG, or copy to clipboard.

### RTnotes
A markdown editor with Obsidian-style live preview at `/rtnotes`: syntax is hidden until the cursor touches it. Notes are stored in the browser with Yjs and IndexedDB, and export as `.md` files. Built on CodeMirror 6.

### MyTable
A weekly class timetable maker at `/mytable`. Add classes from Monday to Saturday, 8:00 to 21:00, and save the week as a PNG. Classes are kept in the browser, and can be saved to or opened from a `.txt` file with one class per line:

```
Data Structures, MON, 13:00, 15:00, Computer Lab 2
```

The place is optional. Originally a standalone site: [LylatierN/MyTable](https://github.com/LylatierN/MyTable).

### KU Calendar
Kasetsart University's undergraduate academic calendar at `/kucalendar`, month by month, for your program (Thai or international), year of study and campus. Staff deadlines can be shown with a tickbox.

To publish a new year for everyone (needs Node 22.18 or later), run this, then commit the file it writes to `calendarData/` and deploy:

```bash
npm run calendar -- path/to/calendar.pdf
```

### LMT Check-in
A page at `/lmtcheckin` that explains [LMT Check-in](https://lmt-check-in.vercel.app/), a QR check-in website for the LMT camp, with a demo of the scanner. The website itself is a separate project, and only camp staff can sign in.

### KU Engineering Open House 2025
Fullscreen slide presentation for the KU Faculty of Engineering Open House 2025. Covers CPE and SKE programs.

Controls (on the slide page):
- `→` or `Space` — next slide
- `←` — previous slide
- `Escape` — reset to idle
- Click anywhere on idle screen — start
- Click right half of a slide — next
- Click left half of a slide — previous

Optionally, control slides remotely from another device via `/openhouse/remote` (requires Pusher — see below).

## Stack

- [Next.js 15](https://nextjs.org) (App Router)
- TypeScript
- Tailwind CSS
- [Pusher Channels](https://pusher.com) (optional, for remote slide control)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Remote Slide Control (Optional)

The `/openhouse/remote` page lets you control slides from a second device (e.g. your phone) in real time. This requires a free [Pusher](https://pusher.com) account.

Create a `.env.local` file at the project root:

```
NEXT_PUBLIC_PUSHER_KEY=your_app_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_cluster
PUSHER_APP_ID=your_app_id
PUSHER_SECRET=your_secret
```

See `.env.local.example` for a template. Without these variables, slides still work using keyboard and click controls.

## Deployment

Deployed on [Vercel](https://vercel.com). To enable remote slide control on Vercel, add the same four environment variables under **Project Settings → Environment Variables**, then redeploy.
