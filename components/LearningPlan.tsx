import { CircleCheck, LoaderCircle, Undo2 } from "lucide-react";
import LearningStepCard from "./LearningStepCard";
import { MAX_STEPS } from "@/lib/recommendationEngine";
import type { LearningStep } from "@/types";

interface LearningPlanProps {
  steps: LearningStep[];
  version: number;
  weeklyHours: number;
  pinnedIds: string[];
  newStepIds: string[];
  skippedSteps: LearningStep[];
  isUpdating: boolean;
  feedback: string | null;
  onTogglePin: (step: LearningStep) => void;
  onSkip: (step: LearningStep) => void;
  onRestore: (step: LearningStep) => void;
}

export default function LearningPlan({
  steps,
  version,
  weeklyHours,
  pinnedIds,
  newStepIds,
  skippedSteps,
  isUpdating,
  feedback,
  onTogglePin,
  onSkip,
  onRestore,
}: LearningPlanProps) {
  const usedHours = steps.reduce((total, step) => total + step.hoursPerWeek, 0);
  const isOverBudget = usedHours > weeklyHours;
  const usedPercent = weeklyHours > 0 ? Math.min(100, Math.round((usedHours / weeklyHours) * 100)) : 0;
  const openSlots = Math.max(0, MAX_STEPS - steps.length);
  const remainingHours = Math.max(0, weeklyHours - usedHours);

  return (
    <section aria-labelledby="plan-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="plan-heading" className="text-lg font-bold text-slate-900">
              Your next {MAX_STEPS} steps
            </h2>
            <span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-900">
              {version === 1 ? "Starting plan" : `Version ${version}`}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Pin steps you want to keep, or skip suggestions that don&apos;t fit your goals.
          </p>
        </div>

        <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 sm:w-56">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-700">Weekly study load</span>
            <span className={isOverBudget ? "text-amber-800" : "text-slate-900"}>
              {usedHours} / {weeklyHours} hrs
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? "bg-amber-500" : "bg-violet-600"}`}
              style={{ width: `${usedPercent}%` }}
            />
          </div>
        </div>
      </div>

      {isOverBudget && (
        <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-950">
          Your pinned steps need {usedHours - weeklyHours} more hrs than your weekly budget. Consider unpinning one.
        </p>
      )}

      <div aria-live="polite">
        {feedback && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-950">
            <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden />
            {feedback}
          </p>
        )}
      </div>

      <div className="relative mt-5">
        {isUpdating && (
          <div className="absolute inset-0 z-10 flex items-start justify-center rounded-xl bg-white/80 pt-12 backdrop-blur-[2px]">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-violet-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-md">
              <LoaderCircle className="h-4 w-4 animate-spin text-violet-600" aria-hidden />
              Recalculating your route…
            </p>
          </div>
        )}

        <ol className="space-y-3.5">
          {steps.map((step, index) => (
            <li key={step.id}>
              <LearningStepCard
                step={step}
                position={index + 1}
                isPinned={pinnedIds.includes(step.id)}
                isNew={newStepIds.includes(step.id)}
                disabled={isUpdating}
                onTogglePin={onTogglePin}
                onSkip={onSkip}
              />
            </li>
          ))}
          {Array.from({ length: openSlots }, (_, index) => (
            <li
              key={`open-slot-${index}`}
              className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-medium text-slate-700 sm:p-5"
            >
              {remainingHours >= 3 || skippedSteps.length > 0
                ? "Open slot — submit a life update below and we'll suggest a step that fits."
                : "Open slot — increase your weekly study hours to fit another step."}
            </li>
          ))}
        </ol>
      </div>

      {skippedSteps.length > 0 && (
        <div className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="text-sm font-bold text-slate-900">Skipped suggestions</h3>
          <p className="mt-0.5 text-xs text-slate-600">
            These won&apos;t be suggested again unless you restore them.
          </p>
          <ul className="mt-3 space-y-2">
            {skippedSteps.map((step) => (
              <li
                key={step.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
              >
                <span className="min-w-0 truncate font-medium text-slate-700 line-through">{step.title}</span>
                <button
                  type="button"
                  onClick={() => onRestore(step)}
                  disabled={isUpdating}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-2.5 py-1 text-xs font-semibold text-violet-700 transition hover:bg-violet-50 disabled:opacity-50"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden />
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
