import type { Metadata } from 'next';
import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Link as LinkIcon, QrCode } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About',
  description: 'What SimpLinks does and how to use it.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main id="main-content" className="site-main site-container editorial-page">
        <header className="editorial-heading">
          <h1 className="page-heading">About SimpLinks</h1>
          <p className="page-intro">
            SimpLinks is a straightforward tool for creating short links and QR codes.
          </p>
        </header>

        <section className="editorial-section">
          <h2>Make a link easier to share</h2>
          <p>
            Add a destination URL and choose an alias to create a short link. You can also create a QR
            code for a destination and download or share it. There is no need to create an account to
            get started; signing in lets you manage your saved links and see their recorded clicks.
          </p>
        </section>

        <section className="editorial-section editorial-feature-list" aria-label="SimpLinks features">
          <div className="editorial-feature">
            <LinkIcon size={20} aria-hidden="true" />
            <div>
              <h2>Short links</h2>
              <p>Choose an alias using letters, numbers, underscores, and hyphens.</p>
            </div>
          </div>
          <div className="editorial-feature">
            <QrCode size={20} aria-hidden="true" />
            <div>
              <h2>QR codes</h2>
              <p>Create a code for a link and save it as an image for sharing or printing.</p>
            </div>
          </div>
        </section>

        <section className="editorial-section">
          <h2>Questions?</h2>
          <p>For details about aliases, accounts, and link behavior, visit the FAQ or contact support.</p>
          <div className="editorial-actions">
            <Link href="/faq" className="btn-secondary">Read the FAQ</Link>
            <Link href="/contact" className="btn-primary">Contact</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
