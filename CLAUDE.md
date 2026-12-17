# LylaStorage

Personal portfolio and small tools. Next.js 16 (App Router), React 19, TypeScript, Tailwind 4. Deployed on Vercel. `@/` maps to the repo root.

Use this file to go straight to the right place instead of searching the repo. Update it when you add a route or move files.

## Commands

```bash
npm run dev            # http://localhost:3000
npm run build
npx tsc --noEmit       # errors only under .next/types are stale output; a build regenerates it
npx eslint app lib
```

There are no automated tests. Check changes with the commands above and in the browser.

## Where things are

Routes in `app/(main)/` share the nav and footer from its `layout.tsx`. `app/openhouse/` is full screen and sits outside that group.

| Route | Start at | Other files |
|---|---|---|
| `/` | `app/(main)/page.tsx` | The `projects` array at the top drives the cards |
| `/notes` | `app/(main)/notes/NotesApp.tsx` | See Notes below |
| `/qrmaker` | `app/(main)/qrmaker/page.tsx` | See QR Maker below |
| `/resume` | `app/(main)/resume/page.tsx` | `lib/resume.ts` reads the content from `resumeData/` |
| `/contact` | `app/(main)/contact/page.tsx` | |
| `/openhouse` | `app/openhouse/page.tsx` | See Open House below |
| `/openhouse/remote` | `app/openhouse/remote/page.tsx` | `lib/pusher.ts`, `app/api/pusher/route.ts` |

### QR Maker (`app/(main)/qrmaker/`)

`page.tsx` holds all state and generates the code. The rest is split by what you want to change:

| To change | Edit |
|---|---|
| Tabs, or the string a tab encodes | `payload.ts` |
| Input forms | `ContentPanel.tsx` |
| Size, margin, colour controls | `SettingsPanel.tsx` |
| Defaults, presets, saved settings | `settings.ts` (localStorage key `qrgen_state`) |
| How the code is drawn, PNG/SVG export | `render.ts` (canvas and SVG are separate functions: change both) |
| Hex parsing, contrast warning | `color.ts` |

### Notes

UI is in `app/(main)/notes/`, editor logic in `lib/notes/`. It is browser-only: `NotesLoader.tsx` turns off server rendering.

- `store.ts`: storage. Each note is its own Yjs doc in its own IndexedDB database, plus one index doc.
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

- Colours come from the CSS variables in `app/globals.css` (`--background`, `--foreground`, `--muted`, `--border`, `--surface`), used as `text-[var(--muted)]`. Dark mode follows the system through them. Open House has its own palette.
- Keep pure logic out of components, in a `.ts` file beside the page or in `lib/`.
- Import heavy browser libraries on demand, as QR Maker does with `qrcode-generator`.
- `cacheComponents` is on in `next.config.ts`. Calling `new Date()` while rendering a server component breaks the build, so use a module-level constant, as `app/(main)/layout.tsx` does.

## Adding a project

1. Create `app/(main)/<slug>/page.tsx`.
2. Add a card to `projects` in `app/(main)/page.tsx`.
3. Add it to the route table above and to `README.md`.
