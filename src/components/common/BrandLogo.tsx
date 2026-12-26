interface BrandLogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export function BrandLogo({ className = '', size = 28 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="1.5" y="1.5" width="33" height="33" rx="9" stroke="currentColor" strokeOpacity="0.16" />
      <path
        d="M8.5 17.5L18 9.5L27.5 17.5V26C27.5 26.8284 26.8284 27.5 26 27.5H10C9.17157 27.5 8.5 26.8284 8.5 26V17.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 27.5V20.5C14.5 19.6716 15.1716 19 16 19H20C20.8284 19 21.5 19.6716 21.5 20.5V27.5"
        stroke="#2563EB"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="18" cy="14.5" r="1.4" fill="#10B981" />
    </svg>
  );
}
