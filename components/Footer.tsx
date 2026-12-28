'use client';

import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { Link as LinkIcon } from 'lucide-react';

export default function Footer() {
  const { isSignedIn } = useUser();

  return (
    <footer className="site-footer">
      <div className="site-container footer-main">
        <div className="footer-brand-block">
          <Link href="/" className="brand footer-brand" aria-label="SimpLinks home">
            <span className="brand-mark"><LinkIcon size={18} aria-hidden="true" /></span>
            <span>SimpLinks</span>
          </Link>
          <p className="footer-brand-copy">
            Make long links easier to share. Shorten a URL or create a QR code in one place.
          </p>
        </div>

        <div>
          <h2 className="footer-heading">Product</h2>
          <nav className="footer-links" aria-label="Product links">
            <Link href="/#shortener-form">Shorten a URL</Link>
            <Link href="/#shortener-form">QR codes</Link>
            {isSignedIn && <Link href="/history">Dashboard</Link>}
          </nav>
        </div>

        <div>
          <h2 className="footer-heading">Information</h2>
          <nav className="footer-links" aria-label="Information links">
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="site-container">
          © {new Date().getFullYear()} SimpLinks. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
