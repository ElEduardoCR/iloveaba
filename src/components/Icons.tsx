type P = { className?: string; strokeWidth?: number };

const base = "none";

export function IconSearch({ className = "size-5", strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.6-3.6" />
    </svg>
  );
}

export function IconUser({ className = "size-5", strokeWidth = 1.7 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-6.2 8-6.2s8 2.2 8 6.2" />
    </svg>
  );
}

export function IconCart({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2.5 3.5h2.3l2.4 10.9a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20.5 7H6.2" />
      <circle cx="9.6" cy="20" r="1.5" />
      <circle cx="17" cy="20" r="1.5" />
    </svg>
  );
}

export function IconPlus({ className = "size-4", strokeWidth = 2.4 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconMinus({ className = "size-4", strokeWidth = 2.4 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function IconClose({ className = "size-5", strokeWidth = 2.2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function IconChevron({ className = "size-4", strokeWidth = 2.2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function IconArrowRight({ className = "size-4", strokeWidth = 2.2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconArrowLeft({ className = "size-4", strokeWidth = 2.2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function IconCheck({ className = "size-4", strokeWidth = 2.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

export function IconTruck({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M2 6h11v10H2z" />
      <path d="M13 9h4.5l3.5 3.5V16H13z" />
      <circle cx="6.5" cy="18.5" r="1.8" />
      <circle cx="17" cy="18.5" r="1.8" />
    </svg>
  );
}

export function IconStore({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 10.5L12 4l8 6.5V20H4z" />
      <path d="M9.5 20v-6h5v6" />
    </svg>
  );
}

export function IconCard({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 9.5h19" />
    </svg>
  );
}

export function IconBank({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 9.5L12 4l8 5.5" />
      <path d="M5.5 9.5v9M11 9.5v9M18.5 9.5v9M3 20h18" />
    </svg>
  );
}

export function IconCash({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  );
}

export function IconReceipt({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z" />
      <path d="M9 9h6M9 13h6" />
    </svg>
  );
}

export function IconPhone({ className = "size-5", strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="7" y="3" width="10" height="18" rx="2.4" />
      <path d="M10.5 18h3" />
    </svg>
  );
}

export function IconLock({ className = "size-5", strokeWidth = 1.9 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" />
    </svg>
  );
}

export function IconDrop({ className = "size-5", strokeWidth = 1.9 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 3c4 4.5 6 7.7 6 10.5A6 6 0 0 1 6 13.5C6 10.7 8 7.5 12 3z" />
    </svg>
  );
}

export function IconBars({ className = "size-5", strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={className}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

export function IconChart({ className = "size-5", strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill={base} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 20V9m5 11V4m5 16v-7m5 7V11" />
    </svg>
  );
}

export function IconWhatsapp({ className = "size-5" }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.83c0 1.94.53 3.75 1.45 5.3L2 22l5-1.6a9.8 9.8 0 0 0 5.03 1.37h.01c5.43 0 9.84-4.4 9.84-9.83C21.88 6.4 17.47 2 12.04 2zm5.75 14c-.24.68-1.4 1.3-1.93 1.35-.5.05-.95.23-3.2-.67-2.7-1.07-4.4-3.83-4.53-4.01-.13-.18-1.08-1.44-1.08-2.75 0-1.3.68-1.95.93-2.21.24-.27.53-.34.7-.34l.5.01c.16.01.38-.6.6.46.22.5.75 1.8.82 1.93.07.13.11.29.02.47-.09.18-.13.29-.26.44l-.4.46c-.13.13-.26.28-.11.54.15.27.66 1.09 1.42 1.77.98.87 1.8 1.14 2.06 1.27.26.13.4.11.55-.07.15-.18.63-.74.8-.99.17-.25.35-.2.58-.12.24.09 1.5.71 1.76.84.26.13.43.2.5.31.06.11.06.64-.18 1.32z" />
    </svg>
  );
}
