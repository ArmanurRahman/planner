# Model / Mind — AI Study Tracker

A 16-week, hands-on roadmap for learning to build and ship language models. The pace is designed for one focused hour per day: work through 4–5 checkpoints each week, then use the remaining sessions for review, milestone projects, or catch-up.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## MongoDB daily study log

Create a local `.env.local` from `.env.example` and set `MONGODB_URI` to your MongoDB connection string. `MONGODB_DB` is optional and defaults to `ai-study-tracker`. Start MongoDB locally or use a MongoDB Atlas URI, then restart the Next.js dev server.

The daily tracker saves one entry per date in the `studyDailyLogs` collection, including minutes studied and an optional note. Saving the same date again updates that day's entry. A unique date index prevents duplicate daily entries. Daily logs are limited to the most recent 30 entries in the app's initial load; existing weekly checkpoint completion remains stored in browser local storage.

The tracker currently has no sign-in and is intended for a single-user local/self-hosted app. Add authentication and per-user access controls before exposing it publicly.

## Use the tracker

- Choose a phase and week from the navigation.
- Mark learning checkpoints and milestone projects complete as you work.
- Log each day's study minutes and a takeaway; the dashboard shows a one-hour daily goal and the last seven days.
- Review overall, weekly, milestone, and daily progress on the dashboard.
- Weekly checkpoint completion is stored in this browser; daily study logs are stored in MongoDB.
- The learning resources at the bottom link to the courses, books, and papers in the roadmap.

The study plan content lives in `src/lib/study-plan.ts`. The app uses the Next.js App Router, TypeScript, and CSS Modules.

## Checks

```bash
npm run lint
npm run build
```
