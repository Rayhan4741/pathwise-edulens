import { GOAL_TOPICS, KNOWN_INTERESTS, STEP_CATALOG } from "../data/learningPlans";
import type {
  LearningPlan,
  LearningStep,
  LifeUpdate,
  PlanChange,
  PlanUpdateResult,
  StudentProfile,
  Topic,
} from "../types";

/*
 * Simple, deterministic recommendation rules (no AI):
 *
 * 1. Pinned steps always stay.
 * 2. A newly discovered interest or a new career goal gets one beginner step.
 * 3. Remaining slots are filled by score:
 *      +4 matches the career goal
 *      +2 matches one of the student's interests
 *      +2 already in the current plan (avoid changing things for no reason)
 *      +1 hands-on project
 * 4. The plan must fit the weekly study hours, and advanced steps
 *    need at least 10 hours a week.
 * 5. Skipped steps are never suggested until the student restores them.
 */

export const MAX_STEPS = 3;
export const ADVANCED_MIN_HOURS = 10;

// The topic the update just introduced (new interest or new goal).
interface Focus {
  topic: Topic;
  label: string;
  kind: "interest" | "goal";
}

interface ChangeContext {
  before: StudentProfile;
  after: StudentProfile;
  focus: Focus | null;
  pinnedIds: string[];
  skippedCount: number;
}

// ---------- Step 1: apply the life update to the profile ----------

export function findInterestsInNote(note: string): string[] {
  const text = note.toLowerCase();
  return KNOWN_INTERESTS.filter((interest) =>
    interest.keywords.some((word) => {
      // Short acronyms like "ai", "ml", "ui", "ux" require word boundaries so they don't match inside other words.
      if (word.length <= 2) {
        return new RegExp(`\\b${word}\\b`).test(text);
      }
      return text.includes(word);
    }),
  ).map((interest) => interest.label);
}

function interestTopics(interests: string[]): Topic[] {
  return KNOWN_INTERESTS.filter((interest) => interests.includes(interest.label)).map((interest) => interest.topic);
}

export function applyLifeUpdate(profile: StudentProfile, update: LifeUpdate) {
  const summary: string[] = [];

  let requestedInterests: string[] = [];
  if (update.scenarioId === "robotics") requestedInterests = ["Robotics"];
  if (update.scenarioId === "custom") requestedInterests = findInterestsInNote(update.note ?? "");

  const newInterests = requestedInterests.filter((label) => !profile.interests.includes(label));
  newInterests.forEach((label) => summary.push(`Added ${label} to your interests.`));

  const goalChanged =
    update.scenarioId === "career-change" && update.newGoal !== undefined && update.newGoal !== profile.careerGoal;
  const careerGoal = goalChanged && update.newGoal ? update.newGoal : profile.careerGoal;
  if (goalChanged) summary.push(`Career goal changed: ${profile.careerGoal} → ${careerGoal}.`);

  if (update.weeklyHours !== profile.weeklyHours) {
    summary.push(`Weekly study time changed: ${profile.weeklyHours} → ${update.weeklyHours} hrs.`);
  }

  if (update.scenarioId === "custom" && requestedInterests.length === 0) {
    summary.push("We couldn't link your note to a specific topic, so we used your study hours to adjust the plan.");
  }

  // A new goal takes priority over a new interest as the "focus" of this update.
  let focus: Focus | null = null;
  if (goalChanged) {
    focus = { topic: GOAL_TOPICS[careerGoal], label: careerGoal, kind: "goal" };
  } else {
    const firstNew = KNOWN_INTERESTS.find((interest) => newInterests.includes(interest.label));
    if (firstNew) focus = { topic: firstNew.topic, label: firstNew.label, kind: "interest" };
  }

  const updatedProfile: StudentProfile = {
    ...profile,
    interests: [...profile.interests, ...newInterests],
    careerGoal,
    weeklyHours: update.weeklyHours,
  };

  return { profile: updatedProfile, focus, summary };
}

// ---------- Step 2: generate the new plan ----------

function scoreStep(step: LearningStep, profile: StudentProfile, currentIds: string[]): number {
  const interests = interestTopics(profile.interests);
  let score = 0;
  if (step.topics.includes(GOAL_TOPICS[profile.careerGoal])) score += 4;
  if (step.topics.some((topic) => interests.includes(topic))) score += 2;
  if (currentIds.includes(step.id)) score += 2;
  if (step.isProject) score += 1;
  return score;
}

export function generatePlan(
  profile: StudentProfile,
  currentSteps: LearningStep[],
  pinnedIds: string[],
  skippedIds: string[],
  focus: Focus | null,
): LearningStep[] {
  const budget = profile.weeklyHours;
  const currentIds = currentSteps.map((step) => step.id);

  // Pinned steps always stay, even if they go over the budget.
  const selected: LearningStep[] = currentSteps.filter((step) => pinnedIds.includes(step.id));
  let usedHours = selected.reduce((total, step) => total + step.hoursPerWeek, 0);

  const isSelected = (step: LearningStep) => selected.some((s) => s.id === step.id);
  const fits = (step: LearningStep) =>
    usedHours + step.hoursPerWeek <= budget && (step.level !== "Advanced" || budget >= ADVANCED_MIN_HOURS);
  // Keep the status of steps the student already had.
  const withStatus = (step: LearningStep) => currentSteps.find((s) => s.id === step.id) ?? step;

  const candidates = STEP_CATALOG.filter((step) => !skippedIds.includes(step.id));

  // Give the new interest / goal a beginner-friendly starting step.
  if (focus && selected.length < MAX_STEPS) {
    const focusTopic = focus.topic;
    const alreadyCovered = selected.some((step) => step.topics.includes(focusTopic));
    const starter = candidates.find(
      (step) => !isSelected(step) && step.topics.includes(focusTopic) && step.level === "Beginner" && fits(step),
    );
    if (!alreadyCovered && starter) {
      selected.push(withStatus(starter));
      usedHours += starter.hoursPerWeek;
    }
  }

  // Fill the remaining slots by score (ties keep catalog order).
  const ranked = candidates
    .filter((step) => !isSelected(step))
    .map((step) => ({ step, score: scoreStep(step, profile, currentIds) }))
    .sort((a, b) => b.score - a.score);

  for (const { step } of ranked) {
    if (selected.length >= MAX_STEPS) break;
    if (fits(step)) {
      selected.push(withStatus(step));
      usedHours += step.hoursPerWeek;
    }
  }

  // Keep existing steps in their old order, then add the new ones.
  const kept = currentSteps.filter((step) => isSelected(step));
  const added = selected.filter((step) => !currentIds.includes(step.id));
  return [...kept, ...added];
}

// ---------- Step 3: compare old and new plans ----------

function addedReason(step: LearningStep, ctx: ChangeContext): string {
  const { before, after, focus } = ctx;
  const goalTopic = GOAL_TOPICS[after.careerGoal];

  if (focus?.kind === "interest" && step.topics.includes(focus.topic)) {
    return `Added because you discovered an interest in ${focus.label}.`;
  }
  if (focus?.kind === "goal" && step.topics.includes(focus.topic) && step.level === "Beginner") {
    return `Prioritized because it's a core skill for your new goal: ${focus.label}.`;
  }
  if (after.careerGoal !== before.careerGoal && step.topics.includes(goalTopic)) {
    return `Supports your updated career goal: ${after.careerGoal}.`;
  }
  if (after.weeklyHours < before.weeklyHours) {
    return `A lighter step that fits your new ${after.weeklyHours} hrs/week schedule.`;
  }
  if (after.weeklyHours > before.weeklyHours) {
    return `Added because you now have ${after.weeklyHours} hrs/week to study.`;
  }
  if (ctx.skippedCount > 0) return "Fills the slot left by a step you skipped.";
  if (step.topics.includes(goalTopic)) return `Supports your goal of becoming a ${after.careerGoal}.`;
  return "Matches your interests and fits your schedule.";
}

function removedReason(step: LearningStep, ctx: ChangeContext): string {
  const { before, after, focus } = ctx;
  const hoursDropped = after.weeklyHours < before.weeklyHours;

  if (hoursDropped && step.level === "Advanced" && after.weeklyHours < ADVANCED_MIN_HOURS) {
    return `Advanced lessons need more time than your new ${after.weeklyHours} hrs/week allows.`;
  }
  if (hoursDropped) return `Removed to keep your workload within ${after.weeklyHours} hrs/week.`;
  if (after.careerGoal !== before.careerGoal && !step.topics.includes(GOAL_TOPICS[after.careerGoal])) {
    return `Less relevant to your new goal: ${after.careerGoal}.`;
  }
  if (focus) {
    return `Made room for ${focus.label}, your new ${focus.kind === "goal" ? "career goal" : "interest"}.`;
  }
  return "Replaced by a step that better fits your profile.";
}

function keptReason(step: LearningStep, ctx: ChangeContext): string {
  if (ctx.pinnedIds.includes(step.id)) return "Pinned by you, so it stays in your plan.";
  if (step.status === "In progress") return "Kept because you're already working on it.";
  if (step.topics.includes(GOAL_TOPICS[ctx.after.careerGoal])) {
    return `Still supports your goal and fits ${ctx.after.weeklyHours} hrs/week.`;
  }
  return "Still a good fit for your interests and schedule.";
}

export function comparePlans(
  beforeSteps: LearningStep[],
  afterSteps: LearningStep[],
  skippedIds: string[],
  ctx: ChangeContext,
): PlanChange[] {
  const beforeIds = beforeSteps.map((step) => step.id);
  const afterIds = afterSteps.map((step) => step.id);

  const removed = beforeSteps.filter((step) => !afterIds.includes(step.id));
  const skipped = removed.filter((step) => skippedIds.includes(step.id));
  const dropped = removed.filter((step) => !skippedIds.includes(step.id));
  const added = afterSteps.filter((step) => !beforeIds.includes(step.id));

  const changes: PlanChange[] = afterSteps.map((step) => {
    if (beforeIds.includes(step.id)) {
      return { type: "unchanged", step, reason: keptReason(step, ctx) };
    }
    // Pair each new step with a dropped step (in order) to show it as a replacement.
    const previousStep = dropped[added.indexOf(step)];
    if (previousStep) {
      return {
        type: "replaced",
        step,
        reason: addedReason(step, ctx),
        previousStep,
        previousReason: removedReason(previousStep, ctx),
      };
    }
    return { type: "added", step, reason: addedReason(step, ctx) };
  });

  dropped.slice(added.length).forEach((step) => {
    changes.push({ type: "removed", step, reason: removedReason(step, ctx) });
  });
  skipped.forEach((step) => {
    changes.push({ type: "skipped", step, reason: "You chose to skip this suggestion." });
  });

  return changes;
}

// ---------- Putting it together ----------

export function updateLearningPlan(
  profile: StudentProfile,
  plan: LearningPlan,
  update: LifeUpdate,
  pinnedIds: string[],
  skippedIds: string[],
): PlanUpdateResult {
  const applied = applyLifeUpdate(profile, update);
  const activeSteps = plan.steps.filter((step) => !skippedIds.includes(step.id));
  const newSteps = generatePlan(applied.profile, activeSteps, pinnedIds, skippedIds, applied.focus);

  const changes = comparePlans(plan.steps, newSteps, skippedIds, {
    before: profile,
    after: applied.profile,
    focus: applied.focus,
    pinnedIds,
    skippedCount: plan.steps.length - activeSteps.length,
  });

  const summary = [...applied.summary];
  if (changes.every((change) => change.type === "unchanged")) {
    if (pinnedIds.length >= MAX_STEPS) {
      summary.push(`All ${MAX_STEPS} steps are pinned, so your plan stayed the same. Unpin a step to make room for new suggestions.`);
    } else {
      summary.push("Your current plan still fits, so no steps needed to change.");
    }
  }
  if (newSteps.length === 0) {
    summary.push(`No available steps fit within ${applied.profile.weeklyHours} hrs/week.`);
  } else if (newSteps.length < MAX_STEPS) {
    summary.push(
      `Only ${newSteps.length} ${newSteps.length === 1 ? "step fits" : "steps fit"} within ${applied.profile.weeklyHours} hrs/week.`,
    );
  }

  return {
    profile: applied.profile,
    previousPlan: plan,
    plan: { version: plan.version + 1, steps: newSteps },
    changes,
    summary,
  };
}
