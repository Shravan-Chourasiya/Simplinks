'use client';

import { UserButton, SignInButton, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { Menu, X, Sun, Moon, Link as LinkIcon, LogIn } from 'lucide-react';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';
import GoogleSignInButton from './GoogleSignInButton';

export default function Navigation() {
  const { isSignedIn } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme, palette, setPalette } = useTheme();
  const pathname = usePathname();

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const getLinkClassName = (href: string, mobile = false) => {
    const active = pathname === href;
    const base = mobile ? 'block px-3 py-2' : '';
    return `${base} ${
      active
        ? 'text-primary-700 dark:text-primary-300'
        : 'text-secondary-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400'
    } transition-colors`;
  };

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-gray-800 shadow-sm border-b border-secondary-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <LinkIcon className="text-white" size={20} />
            </div>
            <span className="text-xl font-bold text-secondary-900 dark:text-white">SimpLinks</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} className={getLinkClassName('/')}>
              Home
            </Link>
            <Link href="/about" aria-current={pathname === '/about' ? 'page' : undefined} className={getLinkClassName('/about')}>
              About
            </Link>
            <Link href="/faq" aria-current={pathname === '/faq' ? 'page' : undefined} className={getLinkClassName('/faq')}>
              FAQ
            </Link>
            {isSignedIn && (
              <Link href="/history" aria-current={pathname === '/history' ? 'page' : undefined} className={getLinkClassName('/history')}>
                History
              </Link>
            )}
          </div>

          {/* Desktop Auth and Theme Toggle */}
          <div className="hidden lg:flex items-center space-x-4">
            <div className="flex items-center gap-1" role="group" aria-label="Color palette">
              <button
                onClick={() => setPalette('teal')}
                aria-pressed={palette === 'teal'}
                className={`rounded-md px-2 py-1 text-sm transition-colors ${
                  palette === 'teal'
                    ? 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100'
                    : 'text-secondary-600 hover:bg-secondary-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                Teal
              </button>
              <button
                onClick={() => setPalette('sky')}
                aria-pressed={palette === 'sky'}
                className={`rounded-md px-2 py-1 text-sm transition-colors ${
                  palette === 'sky'
                    ? 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100'
                    : 'text-secondary-600 hover:bg-secondary-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
              >
                Sky Surge
              </button>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 text-secondary-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            {isSignedIn ? (
              <UserButton />
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="btn-primary inline-flex items-center gap-2">
                    <LogIn size={16} aria-hidden="true" />
                    Sign In
                  </button>
                </SignInButton>
                <GoogleSignInButton />
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              onClick={toggleMenu}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              className="text-secondary-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-secondary-200 dark:border-gray-700">
              <Link
                href="/"
                aria-current={pathname === '/' ? 'page' : undefined}
                className={getLinkClassName('/', true)}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                href="/about"
                aria-current={pathname === '/about' ? 'page' : undefined}
                className={getLinkClassName('/about', true)}
                onClick={() => setIsMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/faq"
                aria-current={pathname === '/faq' ? 'page' : undefined}
                className={getLinkClassName('/faq', true)}
                onClick={() => setIsMenuOpen(false)}
              >
                FAQ
              </Link>
              {isSignedIn && (
                <Link
                  href="/history"
                  aria-current={pathname === '/history' ? 'page' : undefined}
                  className={getLinkClassName('/history', true)}
                  onClick={() => setIsMenuOpen(false)}
                >
                  History
                </Link>
              )}
              <div className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-1" role="group" aria-label="Color palette">
                  <button
                    onClick={() => setPalette('teal')}
                    aria-pressed={palette === 'teal'}
                    className={`rounded-md px-2 py-1 text-sm transition-colors ${
                      palette === 'teal'
                        ? 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100'
                        : 'text-secondary-600 hover:bg-secondary-100 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                  >
                    Teal
                  </button>
                  <button
                    onClick={() => setPalette('sky')}
                    aria-pressed={palette === 'sky'}
                    className={`rounded-md px-2 py-1 text-sm transition-colors ${
                      palette === 'sky'
                        ? 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100'
                        : 'text-secondary-600 hover:bg-secondary-100 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                  >
                    Sky Surge
                  </button>
                </div>
                <button
                  onClick={toggleTheme}
                  className="flex items-center text-secondary-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                  aria-label="Toggle theme"
                >
                  {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                  <span className="ml-2">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                </button>
              </div>
              <div className="px-3 py-2">
                {isSignedIn ? (
                  <UserButton />
                ) : (
                  <div className="space-y-2">
                    <SignInButton mode="modal">
                      <button className="btn-primary inline-flex w-full items-center justify-center gap-2">
                        <LogIn size={16} aria-hidden="true" />
                        Sign In
                      </button>
                    </SignInButton>
                    <GoogleSignInButton />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
} 