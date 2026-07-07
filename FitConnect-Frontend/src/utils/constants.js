import {
  Flame, Dumbbell, PersonStanding, Zap, Sprout, Leaf, Trees,
  Sunrise, Sun, Moon, Bike, Waves, Activity, Navigation, Goal
} from "../components/common/Icons";

export const BASE_URL = "http://localhost:8080";

export const FITNESS_GOALS = [
  { value: "WEIGHT_LOSS",     label: "Weight Loss",     icon: Flame },
  { value: "MUSCLE_GAIN",     label: "Muscle Gain",     icon: Dumbbell },
  { value: "ENDURANCE",       label: "Endurance",       icon: PersonStanding },
  { value: "FLEXIBILITY",     label: "Flexibility",     icon: Activity },
  { value: "GENERAL_FITNESS", label: "General Fitness", icon: Zap },
];

export const FITNESS_LEVELS = [
  {
    value: "BEGINNER",
    label: "Beginner",
    description: "Just starting out, building healthy habits",
    icon: Sprout,
  },
  {
    value: "INTERMEDIATE",
    label: "Intermediate",
    description: "Consistent training, looking to push further",
    icon: Leaf,
  },
  {
    value: "ADVANCED",
    label: "Advanced",
    description: "Seasoned athlete, high-intensity focus",
    icon: Trees,
  },
];

export const WORKOUT_DAYS = [
  { value: "MON", label: "Mon" },
  { value: "TUE", label: "Tue" },
  { value: "WED", label: "Wed" },
  { value: "THU", label: "Thu" },
  { value: "FRI", label: "Fri" },
  { value: "SAT", label: "Sat" },
  { value: "SUN", label: "Sun" },
];

export const PREFERRED_TIMES = [
  { value: "MORNING",   label: "Morning",   range: "5 AM – 12 PM",  icon: Sunrise },
  { value: "AFTERNOON", label: "Afternoon", range: "12 PM – 5 PM",  icon: Sun },
  { value: "EVENING",   label: "Evening",   range: "5 PM – 10 PM",  icon: Moon },
];

export const WORKOUT_TYPES = [
  { value: "GYM",       label: "Gym",       icon: Dumbbell },
  { value: "YOGA",      label: "Yoga",      icon: Activity },
  { value: "RUNNING",   label: "Running",   icon: PersonStanding },
  { value: "CYCLING",   label: "Cycling",   icon: Bike },
  { value: "SWIMMING",  label: "Swimming",  icon: Waves },
  { value: "HIIT",      label: "HIIT",      icon: Zap },
  { value: "CROSSFIT",  label: "CrossFit",  icon: Flame },
  { value: "PILATES",   label: "Pilates",   icon: Navigation },
];

export const GENDERS = [
  { value: "MALE",             label: "Male" },
  { value: "FEMALE",           label: "Female" },
  { value: "OTHER",            label: "Other" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
];
