import Link from 'next/link';
import type { CSSProperties } from 'react';

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect x="2" y="2" width="60" height="60" rx="17" style={{ fill: 'var(--logo-tile, var(--brand-color))' }} />
      <path
        d="M42 20.5C38 14.5 21.5 15 21.5 24.2C21.5 32.4 42 29.6 42 39.4C42 48.8 25 49 19.5 42.5"
        fill="none"
        strokeWidth="6.8"
        strokeLinecap="round"
        style={{ stroke: 'var(--logo-ink, #fffdfa)' }}
      />
      <circle
        cx="50.5"
        cy="13.5"
        r="5.2"
        strokeWidth="2.4"
        style={{ fill: 'var(--logo-dot, #8cc5c6)', stroke: 'var(--logo-ink, #fffdfa)' }}
      />
    </svg>
  );
}

const footerStyle = {
  '--logo-tile': '#fffdfa',
  '--logo-ink': '#28565c',
  '--logo-dot': '#8cc5c6',
  color: '#fffdfa',
} as CSSProperties;

export default function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="SimpLinks home" style={footer ? footerStyle : undefined}>
      <LogoMark className="h-9 w-9 shrink-0" />
      <span
        className="text-xl font-bold tracking-tight"
        style={{ color: footer ? '#fffdfa' : 'var(--foreground-color)' }}
      >
        <span className="font-medium">Simp</span>Links
      </span>
    </Link>
  );
}
