import { useEffect, useRef } from "react";

// Score colour based on percentage range — light theme adjusted
const scoreColor = (score) => {
  if (score >= 80) return "#6B9080"; // fcaccent (sage)
  if (score >= 60) return "#E8715A"; // fcprimary (coral)
  return "#D4924A"; // amber
};

// Size lookup: radius, stroke width, viewbox side length
const SIZE_CONFIG = {
  sm: { r: 30, sw: 4, dim: 76 },
  md: { r: 40, sw: 5, dim: 98 },
  lg: { r: 50, sw: 6, dim: 120 },
};

const ScoreRing = ({ score = 0, size = "md" }) => {
  const { r, sw, dim } = SIZE_CONFIG[size] ?? SIZE_CONFIG.md;
  const center = dim / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const color = scoreColor(score);

  const circleRef = useRef(null);

  // Animate dash offset from circumference → target on mount / score change
  useEffect(() => {
    const el = circleRef.current;
    if (!el) return;
    el.style.strokeDashoffset = circumference;
    // Trigger reflow so transition fires
    void el.getBoundingClientRect();
    el.style.strokeDashoffset = offset;
  }, [score, circumference, offset]);

  return (
    <svg
      width={dim}
      height={dim}
      viewBox={`0 0 ${dim} ${dim}`}
      aria-label={`Compatibility score: ${score}%`}
      role="img"
      className="flex-shrink-0"
    >
      {/* Background track — light */}
      <circle
        cx={center}
        cy={center}
        r={r}
        fill="none"
        stroke="rgba(0,0,0,0.06)"
        strokeWidth={sw}
      />

      {/* Foreground arc */}
      <circle
        ref={circleRef}
        cx={center}
        cy={center}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
        transform={`rotate(-90 ${center} ${center})`}
        style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}
      />

      {/* Center label */}
      <text
        x={center}
        y={center - (size === "lg" ? 8 : 2)}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#1A1A1A" // dark text
        fontWeight="900"
        fontSize={size === "sm" ? 14 : size === "md" ? 18 : 24}
        fontFamily="Inter, system-ui, sans-serif"
      >
        {score}
        <tspan fontSize={size === "sm" ? 8 : size === "md" ? 10 : 12} fontWeight="700">
          %
        </tspan>
      </text>

      {/* "Match" label — only for lg size */}
      {size === "lg" && (
        <text
          x={center}
          y={center + 16}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#8A8A8A"
          fontSize="10"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
          letterSpacing="1"
        >
          MATCH
        </text>
      )}
    </svg>
  );
};

export default ScoreRing;
