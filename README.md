# Presidency University Library

A phone-first web app for the Presidency University library: a personal dashboard of your books, due dates, reservations and fines, plus Explore, Listen, a library assistant, Semester Kits and directions to the shelf.

This is a **concept prototype**. There is no server or database. All books, loans, fines, dates and opening hours are sample data, and anything you do (renewing, reserving, saving, onboarding choices) is kept in your browser's local storage.

The design lives in Paper ("Final Design — Mobile"). The product brief is in [`docs/library-redesign-brief.md`](docs/library-redesign-brief.md).

## Run it

```bash
npm install
npm run dev
```

Open the address it prints. You start at Welcome → Log in (any ID and password work) → onboarding → Home.

Add `?demo` to any address to skip log-in with fresh sample data, for example `http://localhost:5173/fines?demo`. **Profile → Reset the demo** puts the sample data back.

## Build

```bash
npm run build     # type-checks and builds to dist/
npm run preview   # serves the build locally
```

## Deploy on Vercel

Import the repository in Vercel. It detects Vite; `vercel.json` sets the build command, the `dist` output folder and a rewrite so every route (such as `/fines` or `/book/sapiens`) loads the app. No environment variables are needed.

## What's inside

- **Stack:** React 19, TypeScript, Vite, React Router and Motion (for the subtle animation, which turns off when the device asks for reduced motion).
- **Images and fonts are bundled:** book covers, icons, logo and illustrations are in `src/assets/paper/` (downloaded from the Paper file), and Creato Display is in `src/assets/fonts/`.
- **Sample data:** `src/data/books.ts` (catalogue) and `src/data/store.tsx` (the student's loans, reservations, fines, finds and settings, with the borrowing and fine rules).
- **Screens:** `src/screens/`, one folder per area: `start`, `home`, `chat`, `explore`, `find`, `study`, `listen`, `personal`.

| Route | Screen |
|---|---|
| `/welcome`, `/login`, `/onboarding/1`–`5`, `/first-shelf` | Get started |
| `/` | Home: your books, reservations, fines, new books |
| `/fines` | Fines and penalties (view only; pay at the front desk) |
| `/profile` | Profile, secrets found, saved things, settings |
| `/chat` | Library assistant (scripted, offline) |
| `/explore`, `/rabbit-hole/dreams`, `/egg/:id` | Explore, Rabbit Holes, Easter eggs |
| `/search`, `/search/advanced`, `/book/:id`, `/book/:id/shelf` | Find a book and Take Me to the Shelf |
| `/kit`, `/kit/check`, `/kit/:id`, `/talking-shelf/:code` | Semester Kit and Talking Shelves |
| `/listen`, `/listen/:id` | Listen and the player |
| `/alerts`, `/services` | Alerts and All Services |

### Before any real release

The fine amounts and rules (₹2 a day, borrowing stops at ₹100, lost-book fee, 3-day holds), opening hours, shelf locations and the payment methods are assumptions to confirm with the library. The book-and-birds symbol was traced from a small logo and should be replaced with the university's official file.
