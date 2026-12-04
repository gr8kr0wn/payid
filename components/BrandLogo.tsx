import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  const iconSizes = {
    sm: "h-6 w-6",
    md: "h-7 w-7",
    lg: "h-9 w-9",
  };
  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSizes[size]}
        aria-hidden="true"
      >
        <path
          d="M10 5H21.5C26.7467 5 31 9.25329 31 14.5C31 19.7467 26.7467 24 21.5 24H15.5V31H10V5Z"
          fill="#00D997"
        />
        <path
          d="M15.5 10.5H20.8C22.8435 10.5 24.5 12.1565 24.5 14.2C24.5 16.2435 22.8435 17.9 20.8 17.9H15.5V10.5Z"
          fill="#050807"
        />
        <path d="M4 9.5H8.5V12H4V9.5ZM3 14.5H7.5V17H3V14.5Z" fill="#20E6A0" />
      </svg>
      {showWordmark && (
        <span
          className={`font-heading font-bold tracking-tight text-[#F5F7F6] ${textSizes[size]}`}
        >
          PAYEID
        </span>
      )}
    </span>
  );
}
