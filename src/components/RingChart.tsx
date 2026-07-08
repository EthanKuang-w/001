interface RingChartProps {
  mastery: number;
  color: string;
  size?: number;
}

// Hand-built SVG ring (stroke-dasharray/stroke-dashoffset), matching the
// design handoff — intentionally not an image/icon-library chart.
export function RingChart({ mastery, color, size = 88 }: RingChartProps) {
  const circumference = 264;
  const dashoffset = circumference - (circumference * mastery) / 100;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#eaeef5" strokeWidth="10" />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashoffset}
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
    </svg>
  );
}
