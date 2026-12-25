"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CircleAlert,
  Hourglass,
  LoaderCircle,
  Minus,
  PenLine,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { CAREER_GOALS } from "@/data/learningPlans";
import { LESS_TIME_HOURS, SCENARIOS } from "@/data/scenarios";
import type { CareerGoal, LifeUpdate as LifeUpdateData, ScenarioId, StudentProfile } from "@/types";

const MIN_HOURS = 1;
const MAX_HOURS = 40;
const MAX_NOTE_LENGTH = 200;

const SCENARIO_ICONS: Record<ScenarioId, LucideIcon> = {
  robotics: Bot,
  "less-time": Hourglass,
  "career-change": Briefcase,
  custom: PenLine,
};

interface FormErrors {
  scenario?: string;
  note?: string;
  hours?: string;
}

function validateHours(value: string): string | undefined {
  if (value.trim() === "") return "Please enter your weekly study hours.";
  const hours = Number(value);
  if (!Number.isFinite(hours)) return "Study hours must be a number.";
  if (hours < 0) return "Study hours can't be negative.";
  if (!Number.isInteger(hours)) return "Please use whole hours, for example 8.";
  if (hours < MIN_HOURS) return `You need at least ${MIN_HOURS} hour a week to follow a plan.`;
  if (hours > MAX_HOURS) return `Please enter ${MAX_HOURS} hours or fewer per week.`;
  return undefined;
}

interface LifeUpdateProps {
  profile: StudentProfile;
  isUpdating: boolean;
  onSubmit: (update: LifeUpdateData) => void;
}

export default function LifeUpdate({ profile, isUpdating, onSubmit }: LifeUpdateProps) {
  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(null);
  const [note, setNote] = useState("");
  const [hoursInput, setHoursInput] = useState(String(profile.weeklyHours));
  const [selectedGoal, setSelectedGoal] = useState<CareerGoal | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  // Only offer goals that differ from the current one.
  const goalOptions = CAREER_GOALS.filter((goal) => goal !== profile.careerGoal);
  const newGoal = selectedGoal && goalOptions.includes(selectedGoal) ? selectedGoal : goalOptions[0];

  function selectScenario(id: ScenarioId) {
    const prevScenario = scenarioId;
    setScenarioId(id);
    setErrors((prev) => ({ ...prev, scenario: undefined }));
    const autoLessTime = String(Math.min(LESS_TIME_HOURS, profile.weeklyHours));
    if (id === "less-time") {
      setHoursInput(autoLessTime);
      setErrors((prev) => ({ ...prev, hours: undefined }));
    } else if (prevScenario === "less-time" && hoursInput === autoLessTime) {
      // Restore the student's current hours if they clicked "Less study time" and then switched scenarios.
      setHoursInput(String(profile.weeklyHours));
      setErrors((prev) => ({ ...prev, hours: undefined }));
    }
  }

  function changeHours(value: string) {
    setHoursInput(value);
    setErrors((prev) => ({ ...prev, hours: undefined }));
  }

  function stepHours(delta: number) {
    const current = Number(hoursInput);
    const base = Number.isFinite(current) && hoursInput.trim() !== "" ? Math.round(current) : profile.weeklyHours;
    changeHours(String(Math.min(MAX_HOURS, Math.max(MIN_HOURS, base + delta))));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUpdating) return;

    const nextErrors: FormErrors = {
      scenario: scenarioId ? undefined : "Choose what changed in your life.",
      note: scenarioId === "custom" && note.trim() === "" ? "Please describe your update before submitting." : undefined,
      hours: validateHours(hoursInput),
    };
    setErrors(nextErrors);
    if (!scenarioId || nextErrors.note || nextErrors.hours) return;

    onSubmit({
      scenarioId,
      weeklyHours: Number(hoursInput),
      newGoal: scenarioId === "career-change" ? newGoal : undefined,
      note: scenarioId === "custom" ? note.trim() : undefined,
    });
  }

  return (
    <section aria-labelledby="update-heading" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 id="update-heading" className="text-lg font-bold text-slate-900">
          Life update
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Something changed? Pick a scenario or write a note, adjust your weekly hours, and recalculate your plan.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        <fieldset disabled={isUpdating}>
          <legend className="mb-2.5 text-sm font-semibold text-slate-900">1. What changed?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {SCENARIOS.map((scenario) => {
              const Icon = SCENARIO_ICONS[scenario.id];
              const isSelected = scenarioId === scenario.id;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => selectScenario(scenario.id)}
                  aria-pressed={isSelected}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? "border-violet-600 bg-violet-50 shadow-xs ring-1 ring-violet-600"
                      : "border-slate-200 bg-slate-50/60 hover:border-violet-300 hover:bg-white"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isSelected ? "bg-violet-600 text-white" : "border border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-900">{scenario.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-700">{scenario.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {errors.scenario && <ErrorText message={errors.scenario} />}
        </fieldset>

        {scenarioId === "career-change" && (
          <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4">
            <label htmlFor="new-goal" className="mb-1.5 block text-sm font-semibold text-slate-900">
              Choose your new career goal
            </label>
            <select
              id="new-goal"
              value={newGoal}
              disabled={isUpdating}
              onChange={(event) => setSelectedGoal(CAREER_GOALS.find((goal) => goal === event.target.value) ?? null)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20"
            >
              {goalOptions.map((goal) => (
                <option key={goal} value={goal}>
                  {goal}
                </option>
              ))}
            </select>
          </div>
        )}

        {scenarioId === "custom" && (
          <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4">
            <label htmlFor="custom-note" className="mb-1.5 block text-sm font-semibold text-slate-900">
              Describe your personal update
            </label>
            <textarea
              id="custom-note"
              rows={3}
              value={note}
              maxLength={MAX_NOTE_LENGTH}
              disabled={isUpdating}
              onChange={(event) => {
                setNote(event.target.value);
                setErrors((prev) => ({ ...prev, note: undefined }));
              }}
              placeholder="e.g. I joined the data science club and want to learn Python and AI."
              aria-invalid={Boolean(errors.note)}
              aria-describedby={errors.note ? "custom-note-error" : undefined}
              className={`w-full resize-none rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                errors.note
                  ? "border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-violet-600 focus:ring-violet-600/20"
              }`}
            />
            <div className="mt-1 flex justify-between gap-2">
              {errors.note ? <ErrorText id="custom-note-error" message={errors.note} /> : <span />}
              <span className="text-xs font-medium text-slate-600">
                {note.length}/{MAX_NOTE_LENGTH}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <label htmlFor="weekly-hours" className="mb-1.5 block text-sm font-semibold text-slate-900">
              2. Weekly study hours
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepHours(-1)}
                disabled={isUpdating}
                aria-label="Decrease hours"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 shadow-2xs transition hover:border-slate-400 hover:bg-slate-100 disabled:opacity-50"
              >
                <Minus className="h-4 w-4" aria-hidden />
              </button>
              <input
                id="weekly-hours"
                type="number"
                inputMode="numeric"
                min={MIN_HOURS}
                max={MAX_HOURS}
                value={hoursInput}
                disabled={isUpdating}
                onChange={(event) => changeHours(event.target.value)}
                aria-invalid={Boolean(errors.hours)}
                aria-describedby={errors.hours ? "weekly-hours-error" : undefined}
                className={`h-11 w-full min-w-0 rounded-lg border bg-white px-3 text-center text-base font-bold text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.hours
                    ? "border-rose-500 focus:ring-rose-500/20"
                    : "border-slate-300 focus:border-violet-600 focus:ring-violet-600/20"
                }`}
              />
              <button
                type="button"
                onClick={() => stepHours(1)}
                disabled={isUpdating}
                aria-label="Increase hours"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 shadow-2xs transition hover:border-slate-400 hover:bg-slate-100 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {errors.hours ? (
              <ErrorText id="weekly-hours-error" message={errors.hours} />
            ) : (
              <p className="mt-1.5 text-xs font-medium text-slate-600">
                Between {MIN_HOURS} and {MAX_HOURS} hrs/week (currently {profile.weeklyHours} hrs).
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-violet-400 sm:w-auto"
          >
            {isUpdating ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                Updating your plan…
              </>
            ) : (
              <>
                Update plan
                <ArrowRight className="h-4 w-4" aria-hidden />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

function ErrorText({ id, message }: { id?: string; message: string }) {
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-700">
      <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}
