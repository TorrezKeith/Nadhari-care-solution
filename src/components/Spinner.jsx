// Cartoon pill mascot: bounces, squashes, wobbles and blinks.
// Small sizes (buttons) show just the bouncing pill; big sizes also get a face.
export default function Spinner({ size = 16, className = "" }) {
  const showFace = size >= 28;
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`pill-loader inline-block shrink-0 ${className}`}
      style={{ width: size, height: size * 1.25 }}
    >
      <svg viewBox="0 0 48 60" width="100%" height="100%" overflow="visible" aria-hidden="true">
        <ellipse className="pill-shadow" cx="24" cy="56" rx="13" ry="3" fill="currentColor" />
        <g className="pill-body">
          <rect x="14" y="6" width="20" height="42" rx="10" fill="#1C5AA7" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M14 27V16a10 10 0 0 1 20 0v11z" fill="#8CC538" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="18" y="10" width="3" height="12" rx="1.5" fill="#FFFFFF" opacity="0.55" />
          {showFace && (
            <g>
              <g className="pill-eyes">
                <circle cx="20" cy="35" r="3" fill="#FFFFFF" />
                <circle cx="28" cy="35" r="3" fill="#FFFFFF" />
                <circle cx="20.6" cy="35.4" r="1.4" fill="#0B2545" />
                <circle cx="28.6" cy="35.4" r="1.4" fill="#0B2545" />
              </g>
              <path d="M21 41q3 3 6 0" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            </g>
          )}
        </g>
      </svg>
    </span>
  );
}