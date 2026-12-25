import type { StudentProfile } from "../types";

export const initialStudent: StudentProfile = {
  name: "Nadia Rahman",
  headline: "2nd-year Computer Science student",
  skills: ["HTML & CSS", "JavaScript", "React basics", "Git & GitHub", "Figma"],
  interests: ["Web design", "Mathematics", "Photography"],
  pastProjects: [
    {
      title: "Personal blog",
      description: "Static blog built with HTML, CSS and vanilla JavaScript.",
    },
    {
      title: "Weather app",
      description: "React app that shows a 5-day forecast with city search.",
    },
    {
      title: "Photography club website",
      description: "Designed in Figma, then built and hosted on GitHub Pages.",
    },
  ],
  careerGoal: "Frontend Developer",
  weeklyHours: 15,
};
