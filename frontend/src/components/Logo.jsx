export default function Logo({ size = 22, showWordmark = true, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="1" y="1" width="22" height="22" rx="5" fill="#0B0D12" />
        <path
          d="M8 8.5L6 12L8 15.5M16 8.5L18 12L16 15.5M13.5 7L10.5 17"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className="font-semibold tracking-tight text-[15px] text-ink">
          CodePilot<span className="text-accent"> AI</span>
        </span>
      )}
    </div>
  );
}
