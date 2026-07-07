import React from "react";

const createIcon = (name, paths, viewBox = "0 0 24 24") => {
  const Icon = ({ className = "w-5 h-5", strokeWidth = 2, ...props }) => {
    // Add default transition and hover effects for all icons
    const baseClass = "transition-all duration-300 ease-in-out group-hover:scale-110";
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${baseClass} ${className}`}
        {...props}
      >
        {paths}
      </svg>
    );
  };
  Icon.displayName = name;
  return Icon;
};

// Fitness Goals & Constants
export const Flame = createIcon("Flame", (
  <path className="animate-draw" d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
));

export const Dumbbell = createIcon("Dumbbell", (
  <>
    <path className="animate-draw" d="M14.4 14.4 9.6 9.6" />
    <path className="animate-draw-delayed-1" d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z" />
    <path className="animate-draw-delayed-2" d="m21.5 21.5-1.4-1.4" />
    <path className="animate-draw-delayed-1" d="M3.9 3.9 2.5 2.5" />
    <path className="animate-draw" d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z" />
  </>
));

export const PersonStanding = createIcon("PersonStanding", (
  <>
    <circle cx="12" cy="5" r="1" className="animate-pulse-slow" />
    <path className="animate-draw" d="m9 20 3-6 3 6" />
    <path className="animate-draw" d="m6 8 6 2 6-2" />
    <path className="animate-draw" d="M12 10v4" />
  </>
));

export const Zap = createIcon("Zap", (
  <path className="animate-draw" d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
));

export const Sprout = createIcon("Sprout", (
  <>
    <path className="animate-draw" d="M7 20h10" />
    <path className="animate-draw-delayed-1" d="M10 20c5.5-2.5.8-6.4 3-10" />
    <path className="animate-draw-delayed-2" d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
    <path className="animate-draw-delayed-2" d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
  </>
));

export const Leaf = createIcon("Leaf", (
  <>
    <path className="animate-draw" d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path className="animate-draw" d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </>
));

export const Trees = createIcon("Trees", (
  <>
    <path className="animate-draw" d="M10 10v.2A3 3 0 0 1 8.9 16v0H5v0h0a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z" />
    <path className="animate-draw-delayed-1" d="M7 16v6" />
    <path className="animate-draw" d="M13 19v3" />
    <path className="animate-draw-delayed-1" d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />
  </>
));

export const Sunrise = createIcon("Sunrise", (
  <>
    <path className="animate-draw" d="M12 2v8" />
    <path className="animate-draw" d="m4.93 10.93 1.41 1.41" />
    <path className="animate-draw" d="M2 18h2" />
    <path className="animate-draw" d="M20 18h2" />
    <path className="animate-draw" d="m19.07 10.93-1.41 1.41" />
    <path className="animate-draw" d="M22 22H2" />
    <path className="animate-draw" d="m8 6 4-4 4 4" />
    <path className="animate-draw" d="M16 18a4 4 0 0 0-8 0" />
  </>
));

export const Sun = createIcon("Sun", (
  <>
    <circle cx="12" cy="12" r="4" className="animate-pulse-slow" />
    <path className="animate-draw" d="M12 2v2" />
    <path className="animate-draw" d="M12 20v2" />
    <path className="animate-draw" d="m4.93 4.93 1.41 1.41" />
    <path className="animate-draw" d="m17.66 17.66 1.41 1.41" />
    <path className="animate-draw" d="M2 12h2" />
    <path className="animate-draw" d="M20 12h2" />
    <path className="animate-draw" d="m6.34 17.66-1.41 1.41" />
    <path className="animate-draw" d="m19.07 4.93-1.41 1.41" />
  </>
));

export const Moon = createIcon("Moon", (
  <path className="animate-draw" d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
));

export const Bike = createIcon("Bike", (
  <>
    <circle cx="5.5" cy="17.5" r="3.5" className="animate-spin-slow" style={{ transformOrigin: "5.5px 17.5px" }} />
    <circle cx="18.5" cy="17.5" r="3.5" className="animate-spin-slow" style={{ transformOrigin: "18.5px 17.5px" }} />
    <path className="animate-draw" d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
  </>
));

export const Waves = createIcon("Waves", (
  <>
    <path className="animate-draw" d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
    <path className="animate-draw-delayed-1" d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
    <path className="animate-draw-delayed-2" d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
  </>
));

export const Activity = createIcon("Activity", (
  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" className="animate-draw" />
));

export const Navigation = createIcon("Navigation", (
  <polygon points="3 11 22 2 13 21 11 13 3 11" className="animate-draw" />
));

export const Goal = createIcon("Goal", (
  <>
    <path className="animate-draw" d="M12 13V2l8 4-8 4" />
    <path className="animate-draw" d="M20.55 10.23A9 9 0 1 1 8 4.94" />
    <path className="animate-draw" d="M8 10a5 5 0 1 0 8.9 2.02" />
  </>
));

// Auth & Setup
export const Eye = createIcon("Eye", (
  <>
    <path className="animate-draw" d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" className="animate-draw-delayed-1" />
  </>
));

export const EyeOff = createIcon("EyeOff", (
  <>
    <path className="animate-draw" d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path className="animate-draw" d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path className="animate-draw" d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" x2="22" y1="2" y2="22" className="animate-draw-delayed-1" />
  </>
));

export const Rocket = createIcon("Rocket", (
  <>
    <path className="animate-draw" d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path className="animate-draw-delayed-1" d="m12 15-3-3a22 22 0 0 1 3.82-13 1.5 1.5 0 0 0-2.18 2.06c-1.07 1.3-1.64 2.85-1.64 4.44" />
    <path className="animate-draw-delayed-2" d="m9 12 3 3a22 22 0 0 0 13-3.82 1.5 1.5 0 0 0-2.06-2.18C21.65 10.07 20.1 10.64 18.51 10.64" />
  </>
));

export const ArrowRight = createIcon("ArrowRight", (
  <>
    <path className="animate-draw" d="M5 12h14" />
    <path className="animate-draw-delayed-1" d="m12 5 7 7-7 7" />
  </>
));

export const CheckCircle2 = createIcon("CheckCircle2", (
  <>
    <circle cx="12" cy="12" r="10" className="animate-draw" />
    <path className="animate-draw-delayed-1" d="m9 12 2 2 4-4" />
  </>
));

export const XCircle = createIcon("XCircle", (
  <>
    <circle cx="12" cy="12" r="10" className="animate-draw" />
    <path className="animate-draw-delayed-1" d="m15 9-6 6" />
    <path className="animate-draw-delayed-1" d="m9 9 6 6" />
  </>
));

export const Hand = createIcon("Hand", (
  <>
    <path className="animate-draw" d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
    <path className="animate-draw-delayed-1" d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
    <path className="animate-draw-delayed-2" d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
    <path className="animate-draw" d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
  </>
));

export const Check = createIcon("Check", (
  <path className="animate-draw" d="M20 6 9 17l-5-5" />
));

export const MapPin = createIcon("MapPin", (
  <>
    <path className="animate-draw" d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" className="animate-draw-delayed-1" />
  </>
));

export const Lightbulb = createIcon("Lightbulb", (
  <>
    <path className="animate-draw" d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1.3.5 2.6 1.5 3.5.8.8 1.3 1.5 1.5 2.5" />
    <path className="animate-draw" d="M9 18h6" />
    <path className="animate-draw" d="M10 22h4" />
  </>
));

// Navbar
export const Home = createIcon("Home", (
  <>
    <path className="animate-draw" d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" className="animate-draw-delayed-1" />
  </>
));

export const Search = createIcon("Search", (
  <>
    <circle cx="11" cy="11" r="8" className="animate-draw" />
    <path className="animate-draw-delayed-1" d="m21 21-4.3-4.3" />
  </>
));

export const Users = createIcon("Users", (
  <>
    <path className="animate-draw" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" className="animate-draw" />
    <path className="animate-draw-delayed-1" d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path className="animate-draw-delayed-1" d="M16 3.13a4 4 0 0 1 0 7.75" />
  </>
));

export const Bell = createIcon("Bell", (
  <>
    <path className="animate-draw" d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path className="animate-draw" d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </>
));

export const LogOut = createIcon("LogOut", (
  <>
    <path className="animate-draw" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" className="animate-draw-delayed-1" />
    <line x1="21" x2="9" y1="12" y2="12" className="animate-draw" />
  </>
));

export const Menu = createIcon("Menu", (
  <>
    <line x1="4" x2="20" y1="12" y2="12" className="animate-draw" />
    <line x1="4" x2="20" y1="6" y2="6" className="animate-draw-delayed-1" />
    <line x1="4" x2="20" y1="18" y2="18" className="animate-draw-delayed-2" />
  </>
));

export const X = createIcon("X", (
  <>
    <path className="animate-draw" d="M18 6 6 18" />
    <path className="animate-draw-delayed-1" d="m6 6 12 12" />
  </>
));

// Dashboard
export const ClipboardList = createIcon("ClipboardList", (
  <>
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" className="animate-draw" />
    <path className="animate-draw-delayed-1" d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path className="animate-draw-delayed-2" d="M12 11h4" />
    <path className="animate-draw-delayed-2" d="M12 16h4" />
    <path className="animate-draw" d="M8 11h.01" />
    <path className="animate-draw" d="M8 16h.01" />
  </>
));

export const Target = createIcon("Target", (
  <>
    <circle cx="12" cy="12" r="10" className="animate-draw" />
    <circle cx="12" cy="12" r="6" className="animate-draw-delayed-1" />
    <circle cx="12" cy="12" r="2" className="animate-draw-delayed-2" />
  </>
));

export const Star = createIcon("Star", (
  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" className="animate-draw" />
));

// Error
export const AlertTriangle = createIcon("AlertTriangle", (
  <>
    <path className="animate-draw" d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" x2="12" y1="9" y2="13" className="animate-draw-delayed-1" />
    <line x1="12" x2="12.01" y1="17" y2="17" className="animate-draw-delayed-2" />
  </>
));
