import type { Scenario } from "../types";

export const LESS_TIME_HOURS = 8;

export const SCENARIOS: Scenario[] = [
  {
    id: "robotics",
    title: "New interest: Robotics",
    description: "You tried a robotics workshop and want to learn more.",
  },
  {
    id: "less-time",
    title: "Less study time",
    description: `A part-time job means only ${LESS_TIME_HOURS} hours a week to study.`,
  },
  {
    id: "career-change",
    title: "New career goal",
    description: "You want to aim for a different career path.",
  },
  {
    id: "custom",
    title: "Something else",
    description: "Describe your own update in a short note.",
  },
];
