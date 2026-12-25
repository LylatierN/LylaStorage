# LylaStorage

Personal site of small projects, in the spirit of neal.fun: an illustrated card for each project on the home page, and each project full screen with its own look. Next.js 16 (App Router), React 19, TypeScript, Tailwind 4. Deployed on Vercel. `@/` maps to the repo root.

Use this file to go straight to the right place instead of searching the repo. Update it when you add a route or move files.

## Commands

```bash
npm run dev            # http://localhost:3000
npm run build
npx tsc --noEmit       # errors only under .next/types are stale output; a build regenerates it
npx eslint app lib components scripts
npm run calendar -- file.pdf   # add a KU Calendar year to the site
```

There are no automated tests. Check changes with the commands above and in the browser.

## Where things are

Each project is a folder in `app/` with its own `layout.tsx`. Only `/resume` and `/contact` are in `app/(main)/`, which adds the shared nav and footer.

| Route | Start at | Other files |
|---|---|---|
| `/` | `app/page.tsx` | `projects` array at the top; card pictures in `app/_home/art.tsx`, colours in `app/_home/home.css` |
| `/rtnotes` | `app/rtnotes/NotesApp.tsx` | See RTnotes below. `/notes` redirects here (`next.config.ts`) |
| `/qrmaker` | `app/qrmaker/page.tsx` | See QR Maker below |
| `/mytable` | `app/mytable/page.tsx` | See MyTable below |
| `/kucalendar` | `app/kucalendar/CalendarApp.tsx` | See KU Calendar below |
| `/lmtcheckin` | `app/lmtcheckin/page.tsx` | See LMT Check-in below |
| `/resume` | `app/(main)/resume/page.tsx` | `lib/resume.ts` reads the content from `resumeData/` |
| `/contact` | `app/(main)/contact/page.tsx` | |
| `/openhouse` | `app/openhouse/page.tsx` | See Open House below |
| `/openhouse/remote` | `app/openhouse/remote/page.tsx` | `lib/pusher.ts`, `app/api/pusher/route.ts` |

### QR Maker (`app/qrmaker/`)

`page.tsx` holds all state and generates the code. The rest is split by what you want to change:

| To change | Edit |
|---|---|
| Tabs, or the string a tab encodes | `payload.ts` |
| Input forms | `ContentPanel.tsx` |
| Size, margin, colour controls | `SettingsPanel.tsx` |
| Defaults, presets, saved settings | `settings.ts` (localStorage key `qrgen_state`) |
| How the code is drawn, PNG/SVG export | `render.ts` (canvas and SVG are separate functions: change both) |
| Hex parsing, contrast warning | `color.ts` |

### MyTable (`app/mytable/`)

- `schedule.ts`: days and colours, time slots, validation, overlap lanes, the `.txt` format, storage (localStorage key `mytable_classes`).
- `Timetable.tsx` draws the week on the page and `render.ts` draws it again for the PNG: change both.
- `ClassForm.tsx`: the form for adding and editing. `page.tsx`: state, files, class list.

### KU Calendar (`app/kucalendar/`)

Shows KU's yearly undergraduate calendar. The years everyone sees are `calendarData/<year>.json`, made from the PDF by `scripts/add-calendar.mts` and read at build time by `shared.ts`. The visitor's choices are kept in localStorage key `calendar_state`. `pdf.ts` and `parse.ts` are only used by the script.

- `pdf.ts`: pdf.js drawing operations to visible text and table lines. Do not switch to `getTextContent`: it also returns hidden text that Excel leaves on pages 2 and up.
- `parse.ts`: text and lines to events (cells, dates, and who each is for: ID prefixes, campus, staff). After changing it, run the script on each year's PDF again. `types.ts`: the event shape.
- `calendar.ts`: date helpers, filtering by program, year, campus and staff, colours, storage.
- `MonthGrid.tsx`, `EventList.tsx`: markup only. `CalendarApp.tsx`: state and controls.
- `KeyDates.tsx`: Thai term dates for search engines, server-rendered. `page.tsx`: Thai title and description, using the newest year.
- `Notice.tsx`: the "not an official page" pop-up, once per visit (sessionStorage key `calendar_notice_seen`).

### LMT Check-in (`app/lmtcheckin/`)

Explains https://lmt-check-in.vercel.app, a separate project (`LMTCheckIn`) that needs a staff login. `page.tsx` holds the text, including which steps are `ready` (built) or planned: update it as that project grows. `rules.ts` copies its scan rules and Thai wording with made-up students, and `Demo.tsx` is the phone.

### RTnotes

UI is in `app/rtnotes/`, editor logic in `lib/notes/`. It is browser-only: `NotesLoader.tsx` turns off server rendering.

- `store.ts`: storage. Do not rename its databases: people's saved notes would be lost. Each note is its own Yjs doc in its own IndexedDB database, plus one index doc.
- `editorSetup.ts`: CodeMirror extensions and shortcuts.
- `livePreview.ts`: hides markdown syntax until the cursor touches it.
- `Editor.tsx`: mounts one note. `NotesApp.tsx`: note list and actions.

Change note text through Yjs, never by replacing the whole string; live sharing will depend on this.

### Open House (`app/openhouse/`)

- `page.tsx`: slide state, keyboard, Pusher events, intro/outro videos. Slide `-1` is the idle screen.
- `IdleScreen.tsx`, `SlideView.tsx`: markup only.
- Slides are in `public/data.json`; images in `public/syl/`, videos in `public/videos/`.
- The remote posts to `/api/pusher`, which sends `slide-change` on `slides-channel`. It needs the variables in `.env.local.example`; without them, keyboard and click still work.

### Resume content (`resumeData/`)

Text edits need no code. `meta.json` has the header, skills and languages. Each entry is a markdown file with frontmatter and a bullet list, ordered by its `01-` prefix. Fields are typed in `lib/resume.ts`.

## Conventions

- Colours come from the CSS variables in `app/globals.css` (`--background`, `--foreground`, `--muted`, `--border`, `--surface`), used as `text-[var(--muted)]`. Dark mode follows the system through them. A project recolours itself by overriding them in a theme class (`.theme-rtnotes`, `.theme-qrmaker`, `.theme-mytable`, `.theme-calendar`, `.theme-checkin`), along with `--bar` and `--bar-ink` for its header. Open House has its own palette.
- `components/ProjectBar.tsx` is the header for a project: Home, title, Contact me. `font-display` (Mitr, Latin and Thai) is for titles.
- Keep pure logic out of components, in a `.ts` file beside the page or in `lib/`.
- `lib/download.ts` saves a blob as a file.
- Import heavy browser libraries on demand, as QR Maker does with `qrcode-generator`.
- `cacheComponents` is on in `next.config.ts`. Calling `new Date()` while rendering a server component breaks the build, so use a module-level constant, as `components/Footer.tsx` does.

## Adding a project

1. Create `app/<slug>/` with `page.tsx`, a `layout.tsx` (metadata, theme class, `ProjectBar`) and an `icon.svg`. Copy `app/qrmaker/` for the pattern.
2. Draw its picture in `app/_home/art.tsx`, add its colours to `app/_home/home.css`, and add it to `projects` in `app/page.tsx`.
3. Add it to the route table above, to `README.md`, and to `PATHS` in `app/sitemap.ts`.
