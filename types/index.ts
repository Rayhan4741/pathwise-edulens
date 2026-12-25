// Topics are used by the recommendation engine to match steps
// with the student's career goal and interests.
export type Topic = "frontend" | "data" | "robotics" | "math";

export type CareerGoal = "Frontend Developer" | "Data Analyst" | "Robotics Engineer";

export type StepCategory = "Frontend" | "Data" | "Robotics" | "Math";
export type StepLevel = "Beginner" | "Intermediate" | "Advanced";
export type StepStatus = "In progress" | "Up next" | "Not started";

export interface Project {
  title: string;
  description: string;
}

export interface StudentProfile {
  name: string;
  headline: string;
  skills: string[];
  interests: string[];
  pastProjects: Project[];
  careerGoal: CareerGoal;
  weeklyHours: number;
}

export interface LearningStep {
  id: string;
  title: string;
  description: string;
  category: StepCategory;
  topics: Topic[];
  level: StepLevel;
  hoursPerWeek: number;
  durationWeeks: number;
  status: StepStatus;
  isProject: boolean;
}

export interface LearningPlan {
  version: number;
  steps: LearningStep[];
}

export type ScenarioId = "robotics" | "less-time" | "career-change" | "custom";

export interface Scenario {
  id: ScenarioId;
  title: string;
  description: string;
}

export interface LifeUpdate {
  scenarioId: ScenarioId;
  weeklyHours: number;
  newGoal?: CareerGoal; // only used by "career-change"
  note?: string; // only used by "custom"
}

export type ChangeType = "added" | "replaced" | "removed" | "skipped" | "unchanged";

export interface PlanChange {
  type: ChangeType;
  step: LearningStep;
  reason: string;
  // Only set for "replaced": the old step and why it was taken out.
  previousStep?: LearningStep;
  previousReason?: string;
}

export interface PlanUpdateResult {
  profile: StudentProfile;
  previousPlan: LearningPlan;
  plan: LearningPlan;
  changes: PlanChange[];
  summary: string[];
}
