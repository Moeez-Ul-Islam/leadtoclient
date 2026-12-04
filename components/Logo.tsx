export default function Logo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="LeadToClient logo">
      <defs>
        <linearGradient id="leadtoclient-gradient" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0891B2" />
          <stop offset="1" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="28" fill="url(#leadtoclient-gradient)" />
      <path d="M18 17v25c0 3.3 2.7 6 6 6h22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M39 12l3.2 8.3L50.5 23l-8.3 3.2L39 34.5l-3.2-8.3L27.5 23l8.3-2.7L39 12z" fill="#ECFEFF" />
      <circle cx="48" cy="45" r="3" fill="#BBF7D0" />
    </svg>
  );
}
