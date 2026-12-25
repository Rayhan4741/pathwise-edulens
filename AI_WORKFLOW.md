# AI Workflow

> **Note to self:** This is a draft. Replace every `[TODO: ...]` with what actually happened, in my own words. Don't keep anything that isn't true. Delete this note before submitting.

---

## 1. Why did you use AI?

**What I asked AI to help with:**

- [TODO: e.g. setting up the Next.js + Tailwind project, writing the first version of some components, suggesting edge cases to test]
- [TODO]

**What I designed or decided myself:**

- [TODO: e.g. the rules for the recommendation engine, how the before/after view should look, which scenarios to include]
- [TODO]

**Why I split it this way:**

[TODO: 2–4 sentences. For example: which parts were repetitive or boilerplate, and which parts needed my own judgement about the student experience.]

---

## 2. How did you use AI to think through the problem?

### Example 1: [TODO: short title, e.g. "Planning the React state"]

**Prompt I typed:**

```
[TODO: paste the real prompt]
```

**What AI suggested:** [TODO]

**What I did with it:** [TODO]

### Example 2: [TODO: short title, e.g. "Designing the before/after comparison"]

**Prompt I typed:**

```
[TODO: paste the real prompt]
```

**What AI suggested:** [TODO]

**What I did with it:** [TODO]

### Example 3 (optional): [TODO: short title, e.g. "Fixing a bug"]

**Prompt I typed:**

```
[TODO: paste the real prompt]
```

**What AI suggested:** [TODO]

**What I did with it:** [TODO]

### An AI suggestion I disagreed with or rewrote

**What AI suggested:** [TODO]

**What I did instead:** [TODO]

**Why:** [TODO: the real reason, e.g. it was too complex to explain, it didn't match the assessment, or it broke an edge case]

---

## 3. How will you go forward from here?

**What would break or feel slow first with a real backend and thousands of students:**

[TODO: my own thoughts. Things worth thinking about in this project:
- Everything lives in React state in one page, so pins, skips and plans are lost on refresh and aren't saved per student.
- The recommendation runs in the browser against a small hard-coded catalog. A real catalog would be much larger and should live on the server.
- The custom note only matches simple keywords, so most real notes won't be understood.
- There's no handling for slow or failed network requests, because nothing is fetched right now.]

**2–3 improvements I would build next:**

1. [TODO: e.g. save each student's profile, pins, skips and plan history through an API so they survive a refresh]
2. [TODO: e.g. move the recommendation logic to the server and add real loading, error and retry states]
3. [TODO: e.g. keep a history of plan versions so students can see how their route changed over time]
