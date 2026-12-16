// Context
import { useRecord } from "../../../contexts/MemoryContext";

// Its five themes: steps 50 to 600 and 900 of these Tailwind colours.
export const THEMES: Record<string, string[]> = {
  red: "#FEF2F2 #FEE2E2 #FECACA #FCA5A5 #F87171 #EF4444 #DC2626 #7F1D1D".split(
    " "
  ),
  blue: "#EFF6FF #DBEAFE #BFDBFE #93C5FD #60A5FA #3B82F6 #2563EB #1E3A8A".split(
    " "
  ),
  yellow:
    "#FFFBEB #FEF3C7 #FDE68A #FCD34D #FBBF24 #F59E0B #D97706 #78350F".split(
      " "
    ),
  green:
    "#ECFDF5 #D1FAE5 #A7F3D0 #6EE7B7 #34D399 #10B981 #059669 #064E3B".split(
      " "
    ),
  gray: "#F9FAFB #F3F4F6 #E5E7EB #D1D5DB #9CA3AF #6B7280 #4B5563 #111827".split(
    " "
  ),
};
const STEPS = [50, 100, 200, 300, 400, 500, 600, 900];
export const MAIN_STEP = STEPS.indexOf(500);

// Sets the "tracker" colours of tailwind.config.js.
export const themeStyle = (theme: string) =>
  Object.fromEntries(
    STEPS.map((step, index) => [`--tracker-${step}`, THEMES[theme][index]])
  ) as React.CSSProperties;

// What a task can be, with the colour of its dot.
export const STATUSES = [
  { name: "TO DO", dot: "text-blue-600" },
  { name: "IN PROGRESS", dot: "text-amber-600" },
  { name: "DONE", dot: "text-emerald-600" },
];

export interface Task {
  id: number;
  name: string;
  about: string;
  status: number;
}

export interface TrackedProject {
  name: string;
  about: string;
  tags: string[];
}

const START = {
  page: 0,
  theme: "red",
  showTime: true,
  dialog: "" as "" | "Add Todo" | "Search",
  // The task whose menu is open.
  menu: 0,
  search: "",
  newTask: { name: "", about: "" },
  newProject: { name: "", about: "", tags: [] as string[], tag: "" },
  settingsTab: 0,
  // By the name of the field.
  details: {} as Record<string, string>,
  tasks: [
    { id: 1, name: "C++ library", about: "Look into SFML", status: 0 },
  ] as Task[],
  projects: [
    {
      name: "Portfolio",
      about: "Update Portfolio and add new projects",
      tags: ["portfolio", "update"],
    },
  ] as TrackedProject[],
};

export const useTracker = () => useRecord("tracker", START);

export const MISSING = "Fill in required fields";
