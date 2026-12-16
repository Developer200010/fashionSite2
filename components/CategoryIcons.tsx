import React from "react";

interface IconProps {
  className?: string;
}

export function DressLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 5l1.5 5L16 11l2.5-1L20 5" />
      <path d="M12 5c-1 2.5-1.2 4.5-.5 6.5L8 26c2.5 1 5.2 1.4 8 1.4s5.5-.4 8-1.4l-3.5-14.5c.7-2 .5-4-.5-6.5" />
      <path d="M11.5 13.5h9" />
    </svg>
  );
}

export function TopLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M11.5 6.5c1.2 1.8 2.8 2.5 4.5 2.5s3.3-.7 4.5-2.5L26 9.5l-2 5-3-1v12H11V13.5l-3 1-2-5 5.5-3z" />
      <path d="M16 9v6" />
    </svg>
  );
}

export function BottomsLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M10 6h12l1.5 20h-5l-2.5-12-2.5 12h-5L10 6z" />
      <path d="M10 9.5h12" />
      <path d="M16 6v3.5" />
    </svg>
  );
}

export function BagLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M11.5 11V9a4.5 4.5 0 019 0v2" />
      <path d="M7.5 11h17l1.5 14.5a1 1 0 01-1 1.1H7a1 1 0 01-1-1.1L7.5 11z" />
      <path d="M14 15.5h4" />
    </svg>
  );
}

export function ShoeLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M6 19.5c2 0 4.5-.8 6.5-3.2l4-5.3c.6.8 1.5 2.5 1.5 4.5 0 3 2.5 4 5.5 4H26c.8 0 1.2.6 1 1.3-.3 1-1.2 1.2-2.5 1.2H18c-3 0-5.5-1.5-8.5-1.5H6v-1z" />
      <path d="M8.5 20.5V26" />
    </svg>
  );
}

export function AccessoriesLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="10.5" cy="17" r="4.5" />
      <circle cx="21.5" cy="17" r="4.5" />
      <path d="M15 16.5c.7-.6 1.3-.6 2 0" />
      <path d="M6 15.5l2-5.5" />
      <path d="M26 15.5l-2-5.5" />
    </svg>
  );
}

export function NewInLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 6l2.8 6.2 6.7.8-4.9 4.6 1.3 6.6L16 20.9l-5.9 3.3 1.3-6.6L6.5 13l6.7-.8L16 6z" />
    </svg>
  );
}

export function SaleLineIcon({ className = "w-7 h-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M16 5.5l2.1 1.6 2.6-.3 1.2 2.4 2.5.8-.1 2.6 1.8 1.9-1.2 2.3.7 2.5-2 1.6-.4 2.6-2.5.4-1.6 2-2.5-.7-2.3 1.2-1.9-1.8-2.6.1-.8-2.5-2.4-1.2.3-2.6L5.5 16l1.6-2.1-.3-2.6 2.4-1.2.8-2.5 2.6.1 1.9-1.8 1.5-.4z" />
      <path d="M13 19l6-6" />
      <circle cx="13" cy="13.2" r="1" />
      <circle cx="19" cy="18.8" r="1" />
    </svg>
  );
}

export function BotanicalSprig({ className = "w-24 h-24" }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1" className={className}>
      <path d="M10 110C30 85 50 55 85 20" strokeLinecap="round" />
      <path d="M35 80c-12-2-18-10-20-20 10 2 18 10 20 20z" />
      <path d="M45 68c2-12 10-18 20-20-2 10-10 18-20 20z" />
      <path d="M58 52c-10-4-14-12-14-20 8 4 12 12 14 20z" />
      <path d="M68 40c4-10 12-14 20-14-4 8-12 12-20 14z" />
    </svg>
  );
}
