import type { SVGProps } from "react";

/** Logo mark, measured from the Figma file on its 32 x 34 grid. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 34"
      width={32}
      height={34}
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="7.5" cy="16.5" r="7.5" />
      <path d="M11 0h7a14 14 0 0 1 14 14h-7A14 14 0 0 1 11 0Z" />
      <path d="M29 14h3v20h-3a10 10 0 0 1 0-20Z" />
    </svg>
  );
}

export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 12 12"
      width="0.62em"
      height="0.62em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <path d="M1 11 11 1M2.5 1H11v8.5" />
    </svg>
  );
}

/** Eight-pointed star that marks each note in About Me. */
export function Star(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 36 36" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.0 0.0L20.5 11.9L30.7 5.3L24.1 15.5L36.0 18.0L24.1 20.5L30.7 30.7L20.5 24.1L18.0 36.0L15.5 24.1L5.3 30.7L11.9 20.5L0.0 18.0L11.9 15.5L5.3 5.3L15.5 11.9Z" />
    </svg>
  );
}
