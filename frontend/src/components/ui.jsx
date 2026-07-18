export function Badge({ tone = 'neutral', children }) {
  const tones = {
    neutral: 'bg-surface-secondary text-text-secondary border-border',
    accent: 'bg-accent-dim text-accent border-border',
    success: 'bg-success-dim text-success border-border',
    warning: 'bg-warning-dim text-warning border-border',
    danger: 'bg-danger-dim text-danger border-border',
    critical: 'bg-critical-dim text-critical border-border',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tones[tone] || tones.neutral}`}
    >
      {children}
    </span>
  );
}

export function severityTone(severity) {
  switch (severity) {
    case 'Critical':
      return 'critical';
    case 'High':
      return 'danger';
    case 'Medium':
      return 'warning';
    default:
      return 'success';
  }
}

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-[20px] border border-border bg-card p-6 shadow-[0_12px_30px_-18px_rgba(15,23,42,0.18)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-accent/20 focus:ring-offset-2';
  const sizes = { sm: 'text-[13px] px-3 py-1.5', md: 'text-sm px-4 py-2', lg: 'text-[15px] px-5 py-2.5' };
  const variants = {
    primary: 'bg-gradient-to-r from-primary to-secondary text-accent-ink hover:brightness-105 shadow-sm',
    accent: 'bg-gradient-to-r from-primary to-secondary text-accent-ink hover:brightness-105 shadow-sm',
    secondary: 'border border-border bg-surface text-text-primary hover:bg-surface-secondary',
    ghost: 'text-text-secondary hover:bg-surface-secondary hover:text-text-primary',
    danger: 'bg-danger text-accent-ink hover:brightness-110',
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-border ${className}`} />;
}

export function ScoreRing({ score = 0, size = 88, stroke = 8, label }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;
  const color = score >= 80 ? '#12894F' : score >= 60 ? '#B54708' : '#C21E56';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--color-line)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-xl font-semibold text-ink">{Math.round(score)}</span>
        {label && <span className="text-[10px] text-muted">{label}</span>}
      </div>
    </div>
  );
}
