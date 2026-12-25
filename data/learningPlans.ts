import type { CareerGoal, LearningPlan, LearningStep, Topic } from "../types";

// Each career goal points to the topic that matters most for it.
export const GOAL_TOPICS: Record<CareerGoal, Topic> = {
  "Frontend Developer": "frontend",
  "Data Analyst": "data",
  "Robotics Engineer": "robotics",
};

export const CAREER_GOALS: CareerGoal[] = ["Frontend Developer", "Data Analyst", "Robotics Engineer"];

// Interests the engine understands. Keywords are used to read custom notes.
export const KNOWN_INTERESTS: { label: string; topic: Topic; keywords: string[] }[] = [
  {
    label: "Web design",
    topic: "frontend",
    keywords: ["web", "website", "frontend", "react", "css", "typescript", "next.js", "ui", "ux"],
  },
  { label: "Mathematics", topic: "math", keywords: ["math", "statistic", "calculus", "algebra"] },
  { label: "Robotics", topic: "robotics", keywords: ["robot", "arduino", "drone", "electronics", "hardware", "embedded"] },
  {
    label: "Data & AI",
    topic: "data",
    keywords: ["data", "python", "sql", "machine learning", "artificial intelligence", "analytics", "ai", "ml"],
  },
];

// All steps the engine can choose from.
export const STEP_CATALOG: LearningStep[] = [
  {
    id: "react-portfolio",
    title: "Build a responsive portfolio with React",
    description: "Turn your past projects into a portfolio site using React and Tailwind CSS, then deploy it.",
    category: "Frontend",
    topics: ["frontend"],
    level: "Intermediate",
    hoursPerWeek: 4,
    durationWeeks: 3,
    status: "Not started",
    isProject: true,
  },
  {
    id: "typescript-basics",
    title: "TypeScript fundamentals",
    description: "Learn types, interfaces and generics, then convert your weather app to TypeScript.",
    category: "Frontend",
    topics: ["frontend"],
    level: "Beginner",
    hoursPerWeek: 3,
    durationWeeks: 2,
    status: "Not started",
    isProject: false,
  },
  {
    id: "advanced-react",
    title: "Advanced React: state & performance",
    description: "Go deeper into context, reducers, memoization and data-fetching patterns.",
    category: "Frontend",
    topics: ["frontend"],
    level: "Advanced",
    hoursPerWeek: 6,
    durationWeeks: 4,
    status: "Not started",
    isProject: false,
  },
  {
    id: "accessibility-basics",
    title: "Accessibility quick wins",
    description: "Short weekly exercises on semantic HTML, keyboard navigation and colour contrast.",
    category: "Frontend",
    topics: ["frontend"],
    level: "Beginner",
    hoursPerWeek: 1,
    durationWeeks: 2,
    status: "Not started",
    isProject: false,
  },
  {
    id: "nextjs-project",
    title: "Ship a Next.js side project",
    description: "Build a small multi-page app with the App Router and deploy it for real users.",
    category: "Frontend",
    topics: ["frontend"],
    level: "Intermediate",
    hoursPerWeek: 5,
    durationWeeks: 4,
    status: "Not started",
    isProject: true,
  },
  {
    id: "python-data",
    title: "Python for data analysis",
    description: "Learn Python basics, then clean and explore real datasets with pandas.",
    category: "Data",
    topics: ["data"],
    level: "Beginner",
    hoursPerWeek: 4,
    durationWeeks: 3,
    status: "Not started",
    isProject: false,
  },
  {
    id: "sql-basics",
    title: "SQL fundamentals",
    description: "Write SELECT, JOIN and GROUP BY queries against a sample student database.",
    category: "Data",
    topics: ["data"],
    level: "Beginner",
    hoursPerWeek: 3,
    durationWeeks: 2,
    status: "Not started",
    isProject: false,
  },
  {
    id: "statistics",
    title: "Statistics for data analysis",
    description: "Cover averages, distributions and hypothesis testing with practical examples.",
    category: "Math",
    topics: ["data", "math"],
    level: "Intermediate",
    hoursPerWeek: 3,
    durationWeeks: 3,
    status: "Not started",
    isProject: false,
  },
  {
    id: "data-dashboard",
    title: "Build a data dashboard project",
    description: "Analyse a public dataset and present your findings in an interactive dashboard.",
    category: "Data",
    topics: ["data"],
    level: "Intermediate",
    hoursPerWeek: 5,
    durationWeeks: 3,
    status: "Not started",
    isProject: true,
  },
  {
    id: "robotics-fundamentals",
    title: "Robotics fundamentals with Arduino",
    description: "Learn circuits, sensors and motors through simple hands-on Arduino experiments.",
    category: "Robotics",
    topics: ["robotics"],
    level: "Beginner",
    hoursPerWeek: 4,
    durationWeeks: 3,
    status: "Not started",
    isProject: false,
  },
  {
    id: "line-follower",
    title: "Build a line-following robot",
    description: "Combine sensors and motor control to build a small robot that follows a track.",
    category: "Robotics",
    topics: ["robotics"],
    level: "Intermediate",
    hoursPerWeek: 4,
    durationWeeks: 4,
    status: "Not started",
    isProject: true,
  },
  {
    id: "ros-intro",
    title: "Introduction to ROS 2",
    description: "Learn the Robot Operating System: nodes, topics and robot simulation.",
    category: "Robotics",
    topics: ["robotics"],
    level: "Advanced",
    hoursPerWeek: 6,
    durationWeeks: 5,
    status: "Not started",
    isProject: false,
  },
];

export function getStepById(id: string): LearningStep | undefined {
  return STEP_CATALOG.find((step) => step.id === id);
}

function startingStep(id: string, status: LearningStep["status"]): LearningStep {
  const step = getStepById(id);
  if (!step) throw new Error(`Unknown step: ${id}`);
  return { ...step, status };
}

// The student's starting plan (13 of 15 hours per week).
export const initialPlan: LearningPlan = {
  version: 1,
  steps: [
    startingStep("react-portfolio", "In progress"),
    startingStep("typescript-basics", "Up next"),
    startingStep("advanced-react", "Not started"),
  ],
};
