"use client";

import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import LearningPlan from "@/components/LearningPlan";
import LifeUpdate from "@/components/LifeUpdate";
import PlanComparison from "@/components/PlanComparison";
import StudentProfile from "@/components/StudentProfile";
import { getStepById, initialPlan } from "@/data/learningPlans";
import { initialStudent } from "@/data/student";
import { updateLearningPlan } from "@/lib/recommendationEngine";
import type { LearningPlan as Plan, LearningStep, LifeUpdate as LifeUpdateData, PlanUpdateResult } from "@/types";

const UPDATE_DELAY_MS = 900; // simulated "thinking" time, since everything is local
const FEEDBACK_DURATION_MS = 4000;

export default function Home() {
  const [profile, setProfile] = useState(initialStudent);
  const [plan, setPlan] = useState<Plan>(initialPlan);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [lastUpdate, setLastUpdate] = useState<PlanUpdateResult | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0); // remounts the form on reset

  const updateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const planRef = useRef<HTMLDivElement>(null);

  // Skipped steps are hidden from the active plan (they are kept in `plan` for the comparison).
  const activeSteps = plan.steps.filter((step) => !skippedIds.includes(step.id));
  const skippedSteps = skippedIds
    .map((id) => getStepById(id))
    .filter((step): step is LearningStep => step !== undefined);
  const newStepIds = (lastUpdate?.changes ?? [])
    .filter((change) => change.type === "added" || change.type === "replaced")
    .map((change) => change.step.id);

  // Hide feedback messages after a few seconds.
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), FEEDBACK_DURATION_MS);
    return () => clearTimeout(timer);
  }, [feedback]);

  // Clear a pending update if the page unmounts.
  useEffect(() => {
    return () => {
      if (updateTimer.current) clearTimeout(updateTimer.current);
    };
  }, []);

  function handleUpdate(update: LifeUpdateData) {
    if (isUpdating) return;
    setIsUpdating(true);
    setFeedback(null);
    planRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

    updateTimer.current = setTimeout(() => {
      const result = updateLearningPlan(profile, plan, update, pinnedIds, skippedIds);
      setProfile(result.profile);
      setPlan(result.plan);
      setLastUpdate(result);
      setIsUpdating(false);
      setFeedback("Your plan has been updated. See what changed below.");
    }, UPDATE_DELAY_MS);
  }

  function handleTogglePin(step: LearningStep) {
    if (pinnedIds.includes(step.id)) {
      setPinnedIds((ids) => ids.filter((id) => id !== step.id));
      setFeedback(`Unpinned “${step.title}”. It may change in future updates.`);
    } else {
      setPinnedIds((ids) => [...ids, step.id]);
      setFeedback(`Pinned “${step.title}”. It will stay in your plan during future updates.`);
    }
  }

  function handleSkip(step: LearningStep) {
    setSkippedIds((ids) => (ids.includes(step.id) ? ids : [...ids, step.id]));
    setPinnedIds((ids) => ids.filter((id) => id !== step.id));
    setFeedback(`Skipped “${step.title}”. It won't be suggested again unless you restore it.`);
  }

  function handleRestore(step: LearningStep) {
    setSkippedIds((ids) => ids.filter((id) => id !== step.id));
    const backInPlan = plan.steps.some((s) => s.id === step.id);
    setFeedback(
      backInPlan
        ? `Restored “${step.title}” to your plan.`
        : `“${step.title}” can be suggested again in your next update.`,
    );
  }

  function handleReset() {
    if (updateTimer.current) clearTimeout(updateTimer.current);
    setProfile(initialStudent);
    setPlan(initialPlan);
    setPinnedIds([]);
    setSkippedIds([]);
    setLastUpdate(null);
    setIsUpdating(false);
    setFeedback(null);
    setFormKey((key) => key + 1);
  }

  const canReset = lastUpdate !== null || pinnedIds.length > 0 || skippedIds.length > 0;

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-slate-900">
      <Header canReset={canReset} onReset={handleReset} />

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-8">
        <aside className="lg:sticky lg:top-24">
          <StudentProfile profile={profile} />
        </aside>

        <div ref={planRef} className="scroll-mt-24 space-y-6">
          <LearningPlan
            steps={activeSteps}
            version={plan.version}
            weeklyHours={profile.weeklyHours}
            pinnedIds={pinnedIds}
            newStepIds={newStepIds}
            skippedSteps={skippedSteps}
            isUpdating={isUpdating}
            feedback={feedback}
            onTogglePin={handleTogglePin}
            onSkip={handleSkip}
            onRestore={handleRestore}
          />
          <LifeUpdate key={formKey} profile={profile} isUpdating={isUpdating} onSubmit={handleUpdate} />
          <PlanComparison result={lastUpdate} />
        </div>
      </main>
    </div>
  );
}
