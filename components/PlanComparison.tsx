import { ArrowLeftRight, ArrowRight, Check, Info, Minus, Plus, Route, SkipForward, type LucideIcon } from "lucide-react";
import type { ChangeType, LearningStep, PlanChange, PlanUpdateResult } from "@/types";

const CHANGE_STYLES: Record<ChangeType, { label: string; icon: LucideIcon; badge: string; card: string }> = {
  added: {
    label: "New",
    icon: Plus,
    badge: "border border-emerald-200 bg-emerald-100 text-emerald-900",
    card: "border-emerald-300 bg-emerald-50/70",
  },
  replaced: {
    label: "Replaced",
    icon: ArrowLeftRight,
    badge: "border border-amber-300 bg-amber-100 text-amber-950",
    card: "border-amber-300 bg-amber-50/70",
  },
  removed: {
    label: "Removed",
    icon: Minus,
    badge: "border border-rose-200 bg-rose-100 text-rose-900",
    card: "border-rose-300 bg-rose-50/70",
  },
  skipped: {
    label: "Skipped",
    icon: SkipForward,
    badge: "border border-slate-300 bg-slate-200 text-slate-800",
    card: "border-dashed border-slate-300 bg-slate-50",
  },
  unchanged: {
    label: "Kept",
    icon: Check,
    badge: "border border-slate-200 bg-slate-100 text-slate-800",
    card: "border-slate-200 bg-white",
  },
};

const LEGEND: { type: ChangeType; label: string }[] = [
  { type: "added", label: "new" },
  { type: "replaced", label: "replaced" },
  { type: "removed", label: "removed" },
  { type: "skipped", label: "skipped" },
  { type: "unchanged", label: "kept" },
];

interface CompareRowProps {
  step: LearningStep;
  type: ChangeType;
  reason: string;
  related?: string; // e.g. "Replaced by …" or "Replaces …"
  crossedOut?: boolean;
}

function CompareRow({ step, type, reason, related, crossedOut = false }: CompareRowProps) {
  const style = CHANGE_STYLES[type];
  const Icon = style.icon;
  return (
    <li className={`rounded-xl border p-3.5 ${style.card}`}>
      <div className="flex items-start justify-between gap-2">
        <p className={`text-sm font-bold leading-snug ${crossedOut ? "text-slate-600 line-through" : "text-slate-900"}`}>
          {step.title}
        </p>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${style.badge}`}
        >
          <Icon className="h-3 w-3" aria-hidden />
          {style.label}
        </span>
      </div>
      <p className="mt-1 text-xs font-medium text-slate-600">
        {step.category} · {step.hoursPerWeek} hrs/week
      </p>
      {related && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden />
          {related}
        </p>
      )}
      <p className="mt-2 rounded-lg bg-white/80 px-2.5 py-1.5 text-xs leading-relaxed text-slate-800">
        <span className="font-bold text-slate-900">Why: </span>
        {reason}
      </p>
    </li>
  );
}

// How a step from the previous plan appears in the "Before" column.
function beforeRow(step: LearningStep, changes: PlanChange[]) {
  const asReplaced = changes.find((c) => c.type === "replaced" && c.previousStep?.id === step.id);
  if (asReplaced) {
    return (
      <CompareRow
        key={step.id}
        step={step}
        type="replaced"
        reason={asReplaced.previousReason ?? asReplaced.reason}
        related={`Replaced by “${asReplaced.step.title}”`}
        crossedOut
      />
    );
  }
  const change = changes.find((c) => c.step.id === step.id);
  if (!change) return null;
  return (
    <CompareRow
      key={step.id}
      step={step}
      type={change.type}
      reason={change.reason}
      crossedOut={change.type === "removed" || change.type === "skipped"}
    />
  );
}

// How a step from the new plan appears in the "After" column.
function afterRow(change: PlanChange) {
  return (
    <CompareRow
      key={change.step.id}
      step={change.step}
      type={change.type}
      reason={change.reason}
      related={change.previousStep ? `Replaces “${change.previousStep.title}”` : undefined}
    />
  );
}

interface PlanComparisonProps {
  result: PlanUpdateResult | null;
}

export default function PlanComparison({ result }: PlanComparisonProps) {
  if (!result) {
    return (
      <section
        aria-labelledby="compare-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Route className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <h2 id="compare-heading" className="text-lg font-bold text-slate-900">
              Before &amp; after comparison
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              No updates yet. Submit a life update above and you&apos;ll see a side-by-side diff of what was added,
              replaced, removed, or kept—with a clear reason for every change.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-900">
              <Plus className="h-3 w-3" aria-hidden /> New / Replaced
            </span>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              New steps are highlighted so you never miss what entered your roadmap.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-800">
              <Check className="h-3 w-3" aria-hidden /> Kept / Pinned
            </span>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Existing progress and pinned steps stay intact across updates.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-900">
              <Minus className="h-3 w-3" aria-hidden /> Removed / Skipped
            </span>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              Every removed step includes a plain-English explanation of why it moved out.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const { previousPlan, plan, changes, summary } = result;
  const afterChanges = changes.filter((c) => c.type === "added" || c.type === "replaced" || c.type === "unchanged");
  const counts = LEGEND.map((item) => ({
    ...item,
    count: changes.filter((c) => c.type === item.type).length,
  })).filter((item) => item.count > 0);

  return (
    <section aria-labelledby="compare-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 id="compare-heading" className="text-lg font-bold text-slate-900">
            What changed and why
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Comparing version {previousPlan.version} to version {plan.version}
          </p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Change summary">
          {counts.map((item) => (
            <li key={item.type} className={`rounded-full px-3 py-1 text-xs font-semibold ${CHANGE_STYLES[item.type].badge}`}>
              {item.count} {item.label}
            </li>
          ))}
        </ul>
      </div>

      <ul className="mt-4 space-y-2 rounded-xl border border-violet-200 bg-violet-50/50 p-3.5">
        {summary.map((line) => (
          <li key={line} className="flex items-start gap-2 text-sm font-medium text-slate-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-700" aria-hidden />
            {line}
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-700">
            Before · version {previousPlan.version}
          </h3>
          {previousPlan.steps.length > 0 ? (
            <ul className="space-y-2.5">{previousPlan.steps.map((step) => beforeRow(step, changes))}</ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-3.5 text-sm font-medium text-slate-700">
              No steps were in the previous plan.
            </p>
          )}
        </div>
        <div className="rounded-xl border border-violet-200 bg-violet-50/30 p-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-900">
            After · version {plan.version}
          </h3>
          {afterChanges.length > 0 ? (
            <ul className="space-y-2.5">{afterChanges.map(afterRow)}</ul>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-3.5 text-sm font-medium text-slate-700">
              No steps fit your current settings.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
