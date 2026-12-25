# Pathwise

A single-page student learning plan that updates when a student's life changes, built for the **EduLens Frontend Engineer Intern Assessment**.

The idea is "Google Maps for student journeys": when a student's interests, career goal or weekly study time change, Pathwise recalculates their next 3 learning steps and shows exactly **what changed and why**.

## Features

- **Student profile**: a mock student with skills, interests, past projects, career goal and weekly study hours.
- **Starting plan**: 3 learning steps, each with a category, level, estimated time and status.
- **Life updates**: 3 sample scenarios (new interest in Robotics, less study time, new career goal) plus a custom note, along with a weekly study-hours input.
- **Rule-based recommendations**: a small, deterministic engine in `lib/recommendationEngine.ts` (no AI API). It scores steps by career goal, interests and what's already in the plan, and keeps the plan within the student's weekly hours.
- **Before & after comparison**: every step is labelled as new, replaced, removed, skipped or kept, with a one-line reason.
- **Student control**:
  - **Pin** a step so it stays through future updates.
  - **Skip** a step to remove it. It won't come back unless you restore it.
- **Validation and states**: errors for empty notes and invalid hours, a loading state that blocks repeat submissions, feedback messages, an empty comparison state and a "Reset demo" button.
- **Responsive** layout for mobile, tablet and desktop.

## Tech stack

- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- Lucide React (icons)
- Local mock data (no backend or database)

## Run locally

Requires Node.js 18.18 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Production build:

```bash
npm run build
npm start
```

Type check only: `npm run typecheck`

## Project structure

```
app/            layout, page (holds the app state), global styles
components/     Header, StudentProfile, LifeUpdate, LearningPlan, LearningStepCard, PlanComparison
data/           mock student, step catalog + starting plan, life update scenarios
lib/            recommendationEngine.ts (apply update → generate plan → compare plans)
types/          shared TypeScript types
```

## How the recommendation works

1. Apply the life update to the profile (new interest, new goal, new hours).
2. Keep all pinned steps.
3. If the update adds a new interest or goal, add one beginner step for it.
4. Fill the remaining slots (up to 3) by score: goal match +4, interest match +2, already in plan +2, hands-on project +1. Steps must fit the weekly hours, and advanced steps need at least 10 hrs/week.
5. Never suggest skipped steps.
6. Compare the old and new plans and attach a reason to every change.
