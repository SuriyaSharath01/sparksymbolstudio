interface SparkLogoProps {
  className?: string;
  lowArousal?: boolean;
}

export default function SparkLogo({
  className = 'h-9 w-9',
  lowArousal = false,
}: SparkLogoProps) {
  const uid = lowArousal ? 'calm' : 'brand';
  return (
    <span className="spark-logo-wrap relative inline-flex items-center justify-center select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1C2538" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient id={`rim-${uid}`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={lowArousal ? '#6EE7B7' : '#FCD34D'} stopOpacity="0.8" />
            <stop offset="55%" stopColor={lowArousal ? '#10B981' : '#E36C2B'} stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id={`spark-${uid}`} x1="18" y1="14" x2="46" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={lowArousal ? '#A7F3D0' : '#FEF08A'} />
            <stop offset="48%" stopColor={lowArousal ? '#34D399' : '#F59E0B'} />
            <stop offset="100%" stopColor={lowArousal ? '#059669' : '#E36C2B'} />
          </linearGradient>
        </defs>

        {/* Outer Vessel */}
        <rect
          x="4"
          y="4"
          width="56"
          height="56"
          rx="16"
          fill={`url(#bg-${uid})`}
          stroke={`url(#rim-${uid})`}
          strokeWidth="1.75"
        />

        {/* Primary 4-Point Spark Star */}
        <path
          d="M32 13C33.4 25.2 35.8 27.6 48 29C35.8 30.4 33.4 32.8 32 45C30.6 32.8 28.2 30.4 16 29C28.2 27.6 30.6 25.2 32 13Z"
          fill={`url(#spark-${uid})`}
        />

        {/* Subtle Speech / Connection Arc */}
        <path
          d="M21 49.5C24.5 51.5 28.2 52.5 32 52.5C35.8 52.5 39.5 51.5 43 49.5"
          stroke={lowArousal ? '#6EE7B7' : '#FBBF24'}
          strokeOpacity="0.75"
          strokeWidth="2.25"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
