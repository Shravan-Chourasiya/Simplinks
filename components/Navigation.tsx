'use client';

import { UserButton, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from './ThemeProvider';

const publicLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export default function Navigation() {
  const { isSignedIn, isLoaded } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  const links = isSignedIn
    ? [...publicLinks.slice(0, 1), { href: '/history', label: 'Dashboard' }, ...publicLinks.slice(1)]
    : publicLinks;
  const themeLabel = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';

  const renderLinks = (mobile = false) => links.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? 'page' : undefined}
      className="nav-link"
      onClick={mobile ? () => setIsMenuOpen(false) : undefined}
    >
      {label}
    </Link>
  ));

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link href="/" className="brand" aria-label="SimpLinks home">
          <span className="brand-mark">
            <Image src="/logo.svg" alt="" width={24} height={24} aria-hidden="true" priority />
          </span>
          <span>SimpLinks</span>
        </Link>

        <nav className="nav-links desktop-links" aria-label="Main navigation">
          {renderLinks()}
        </nav>

        <div className="nav-actions desktop-actions">
          <button type="button" onClick={toggleTheme} className="icon-button" aria-label={themeLabel}>
            {theme === 'light' ? <Moon size={19} aria-hidden="true" /> : <Sun size={19} aria-hidden="true" />}
          </button>
          {!isLoaded ? (
            <span aria-hidden="true" style={{ width: 84, height: 40 }} />
          ) : isSignedIn ? (
            <UserButton />
          ) : (
            <Link href="/sign-in" className="btn-primary">Sign in</Link>
          )}
        </div>

        <div className="mobile-actions">
          <button type="button" onClick={toggleTheme} className="icon-button" aria-label={themeLabel}>
            {theme === 'light' ? <Moon size={19} aria-hidden="true" /> : <Sun size={19} aria-hidden="true" />}
          </button>
          {!isLoaded ? (
            <span aria-hidden="true" style={{ width: 64, height: 40 }} />
          ) : isSignedIn ? (
            <UserButton />
          ) : (
            <Link href="/sign-in" className="btn-primary">Sign in</Link>
          )}
          <button
            ref={menuButtonRef}
            type="button"
            className="menu-toggle"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        className="mobile-menu site-nav-inner"
        aria-label="Mobile navigation"
        hidden={!isMenuOpen}
      >
        {renderLinks(true)}
      </nav>
    </header>
  );
}
