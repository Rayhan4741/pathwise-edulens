import { Clock, Pin, PinOff, Sparkles, X } from "lucide-react";
import type { LearningStep, StepStatus } from "@/types";

const STATUS_STYLES: Record<StepStatus, string> = {
  "In progress": "border border-blue-200 bg-blue-50 text-blue-900",
  "Up next": "border border-violet-200 bg-violet-50 text-violet-900",
  "Not started": "border border-slate-200 bg-slate-100 text-slate-800",
};

interface LearningStepCardProps {
  step: LearningStep;
  position: number;
  isPinned: boolean;
  isNew: boolean;
  disabled: boolean;
  onTogglePin: (step: LearningStep) => void;
  onSkip: (step: LearningStep) => void;
}

export default function LearningStepCard({
  step,
  position,
  isPinned,
  isNew,
  disabled,
  onTogglePin,
  onSkip,
}: LearningStepCardProps) {
  return (
    <article
      className={`rounded-xl border bg-white p-4 shadow-2xs transition sm:p-5 ${
        isPinned
          ? "border-violet-400 bg-violet-50/30 ring-1 ring-violet-200"
          : isNew
            ? "border-emerald-400 bg-emerald-50/25 ring-1 ring-emerald-200"
            : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
            isPinned
              ? "bg-violet-600 text-white"
              : isNew
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-white"
          }`}
        >
          {position}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
              {step.category}
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {step.level}
            </span>
            {isNew && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                <Sparkles className="h-3 w-3" aria-hidden /> New
              </span>
            )}
            {isPinned && (
              <span className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-900">
                <Pin className="h-3 w-3" aria-hidden /> Pinned
              </span>
            )}
          </div>

          <h3 className="mt-2.5 text-base font-bold leading-snug text-slate-900">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{step.description}</p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-800">
                <Clock className="h-3.5 w-3.5 text-violet-600" aria-hidden />
                {step.hoursPerWeek} hrs/week · {step.durationWeeks} weeks
              </span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[step.status]}`}>
                {step.status}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onTogglePin(step)}
                disabled={disabled}
                aria-pressed={isPinned}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  isPinned
                    ? "border-violet-300 bg-violet-100 text-violet-900 hover:bg-violet-200"
                    : "border-slate-300 bg-white text-slate-800 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-900"
                }`}
              >
                {isPinned ? <PinOff className="h-3.5 w-3.5" aria-hidden /> : <Pin className="h-3.5 w-3.5" aria-hidden />}
                {isPinned ? "Unpin" : "Pin step"}
              </button>
              <button
                type="button"
                onClick={() => onSkip(step)}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
                Skip
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
