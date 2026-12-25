import { Clock, FolderGit2, GraduationCap, Target } from "lucide-react";
import type { StudentProfile as Profile } from "@/types";

interface StudentProfileProps {
  profile: Profile;
}

function Chips({ items, tone }: { items: string[]; tone: "slate" | "violet" }) {
  const style =
    tone === "violet"
      ? "border border-violet-200 bg-violet-50 text-violet-900"
      : "border border-slate-200 bg-slate-100 text-slate-800";
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function StudentProfile({ profile }: StudentProfileProps) {
  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .join("");

  return (
    <section
      aria-labelledby="profile-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-600 text-sm font-bold text-white shadow-xs">
          {initials}
        </div>
        <div className="min-w-0">
          <h2 id="profile-heading" className="text-lg font-bold text-slate-900">
            {profile.name}
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
            <GraduationCap className="h-4 w-4 shrink-0 text-violet-600" aria-hidden />
            <span className="truncate">{profile.headline}</span>
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Target className="h-3.5 w-3.5 text-violet-600" aria-hidden />
            Career goal
          </dt>
          <dd className="mt-1.5 text-sm font-bold text-slate-900">{profile.careerGoal}</dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5 text-violet-600" aria-hidden />
            Study time
          </dt>
          <dd className="mt-1.5 text-sm font-bold text-slate-900">{profile.weeklyHours} hrs / week</dd>
        </div>
      </dl>

      <div className="mt-6 space-y-5">
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-700">Current skills</h3>
          <Chips items={profile.skills} tone="slate" />
        </div>
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-700">Interests</h3>
          <Chips items={profile.interests} tone="violet" />
        </div>
        <div>
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-700">Past projects</h3>
          <ul className="space-y-3">
            {profile.pastProjects.map((project) => (
              <li
                key={project.title}
                className="flex gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
              >
                <FolderGit2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{project.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{project.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
