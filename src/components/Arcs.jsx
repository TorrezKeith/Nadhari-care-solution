// The two sweeping arcs from the Nadhari logo, gently drifting like a slow breeze.
// Each shape animates on its own (see .arc-* in index.css), so the parent's
// positioning classes are never affected.
export default function Arcs({ className = "" }) {
  return (
    <svg viewBox="0 0 400 400" fill="none" aria-hidden="true" className={className}>
      <path
        className="arc-green"
        d="M60 330C20 230 60 110 150 50C110 130 110 240 170 330Z"
        fill="#8CC538"
        opacity="0.9"
      />
      <path
        className="arc-blue"
        d="M340 330C380 230 340 110 250 50C290 130 290 240 230 330Z"
        fill="#0FABDB"
        opacity="0.9"
      />
      <path
        className="arc-line"
        d="M20 360C0 250 60 120 150 70"
        stroke="#2C92D0"
        strokeWidth="14"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}