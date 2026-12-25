# AI Workflow

## 1. Why did you use AI?

**What I asked AI to help with:**

- Setting up the Next.js 15 (App Router), TypeScript, and Tailwind CSS v4 project structure cleanly from scratch.
- Writing the first draft of the components (`StudentProfile`, `LifeUpdate`, `LearningPlan`, `LearningStepCard`, `PlanComparison`) and the deterministic scoring/diff functions in `lib/recommendationEngine.ts`.
- Running a structured audit and edge-case test script to catch subtle state bugs (like pinning all 3 steps, skipping multiple steps, or switching scenarios before submitting).

**What I decided and steered myself:**

- Kept the scope strictly to one simple, explainable page matching the EduLens brief—no login, no database, no extra settings pages, and no paid AI APIs.
- Reviewed the actual rendered app in the browser and decided what wasn't working visually (low text contrast, unbalanced two-column whitespace, and an empty-looking Before & After box).
- Chose the final visual direction (dark readable text, purple accent, sticky profile sidebar, and a clearer main workflow) and organized the repo with clean, logical commits.

**Why I split it this way:**

Using AI for boilerplate, TypeScript types, and repetitive JSX saved a lot of setup time inside a 3–4 hour window. That left me more time to focus on whether the student experience actually made sense—especially whether the Before & After explanations felt honest and whether the UI was genuinely easy to read.

---

## 2. How did you use AI to think through the problem?

### Example 1: Turning the brief into a clean, separated structure

**Prompt I typed:**

```
Build a single-page student learning plan application ("Pathwise") using Next.js (App Router), React, TypeScript, Tailwind CSS, and Lucide React. Keep the recommendation logic separate from UI components, use local deterministic rules (no AI API), preserve pinned steps across updates, and clearly explain what changed and why in a Before & After comparison.
```

**What AI suggested:** Separating the app into `types/index.ts`, `data/` (mock student, step catalog, scenarios), `lib/recommendationEngine.ts` (3 pure steps: `applyLifeUpdate` → `generatePlan` → `comparePlans`), and small UI components under `components/`.

**What I did with it:** I kept this structure because it is easy to trace and explain. Every update flows through one pure function (`updateLearningPlan`) and returns a `PlanUpdateResult` object containing both `previousPlan` and `plan`, which keeps the Before & After view tied to real data instead of hardcoded labels.

### Example 2: Catching edge cases through a structured audit

**Prompt I typed:**

```
Act as a Senior Frontend Engineer and QA Engineer. Audit the entire project against the EduLens assessment requirements. Test edge cases like empty custom updates, negative/zero/high study hours, pinning multiple steps, skipping steps, switching scenarios consecutively, and repeated career changes. Fix confirmed bugs without redesigning the app.
```

**What AI suggested:** Running an automated Node script against `lib/recommendationEngine.ts` and auditing form state transitions in `LifeUpdate.tsx` and `LearningPlan.tsx`.

**What I did with it:** This caught a few real bugs I hadn't noticed at first:
- Clicking **"Less study time"** auto-set the hours input to `8`, and if you switched to **"New interest: Robotics"** before submitting, the hours stayed stuck at `8`. We fixed `selectScenario` to restore `profile.weeklyHours`.
- When all 3 steps were pinned and the student added a new interest, the summary said *"Your current plan still fits"*, which was misleading. We changed it to clearly say all 3 steps are pinned and to unpin one to make room.
- When weekly hours were too low to fit 3 steps, the empty slot told the user to submit another update instead of telling them to increase their weekly study hours.

### An AI suggestion I disagreed with and had rewritten

**What AI suggested:** In the first version of the UI, AI used an indigo palette with a lot of `text-slate-400` and `text-slate-500` labels, stacked both the Student Profile and the Life Update form inside a narrow 380px left column, and used a plain dashed empty box for the Before & After comparison before any update happened.

**What I did instead:** After checking the running app in the browser, I rejected that layout and asked for a targeted UI refinement:
- Replaced faded text with dark, readable contrast (`text-slate-900` / `text-slate-700` / `text-slate-600` minimum) and locked `color-scheme: light`.
- Switched the primary accent to purple (`violet-600`) with clearer card borders and subtle shadows.
- Moved **Life Update** out of the left sidebar into the main column right below the 3-step roadmap so the 4 scenario cards sit in a clean 2×2 grid and the page whitespace is balanced.
- Turned the empty Before & After state into a small 3-card guide explaining how new, kept/pinned, and removed/skipped steps will appear once an update is submitted.

**Why:** The first layout looked washed out and unbalanced on a 1440px screen, and the empty dashed comparison box felt unfinished. Fixing contrast and layout hierarchy made the app much easier for a first-time student to scan.

---

## 3. How will you go forward from here?

**What would break or feel slow first with a real backend and thousands of students:**

- **State disappears on refresh:** Right now `profile`, `plan`, `pinnedIds`, and `skippedIds` only live in React `useState` inside `app/page.tsx`. Refreshing the page resets everything and nothing is saved per student.
- **Client-side catalog won't scale:** `STEP_CATALOG` has 12 hard-coded steps scored in the browser. With thousands of courses or learning modules, shipping the whole catalog to the browser would be slow and stale—ranking needs to happen on the server.
- **Simple keyword matching misses real notes:** `findInterestsInNote` only checks a small keyword list (`python`, `robot`, `ai`, etc.). Most real student notes ("I failed my midterm and need help with pointers") wouldn't be understood properly.
- **No real network error handling:** The 900ms loading state is just a `setTimeout`. With real API calls, slow networks, 500 errors, or rapid back-to-back requests could cause stale responses or broken UI states.

**3 practical improvements I would build next:**

1. **Persist profiles, pins, skips, and plan history through an API:** Store each student's profile, pinned/skipped step IDs, and versioned plans in a database so progress survives reloads and students can look back at how their route evolved over the semester.
2. **Move recommendation + diff generation to a backend endpoint with proper loading/error states:** Run ranking on the server against a real course catalog, add `AbortController` to prevent race conditions, and show clear error + retry UI if a request fails.
3. **Smarter custom-note parsing and prerequisite awareness:** Replace basic keyword matching with server-side topic/intent extraction (or structured tags alongside free text) and track step prerequisites so the engine doesn't suggest an intermediate project before a student has covered the basics.
