import Navigation from '@/components/Navigation';
import UrlShortener from '@/components/UrlShortener';
import Footer from '@/components/Footer';
import { AlertCircle, BarChart3, Link as LinkIcon, QrCode } from 'lucide-react';
import Link from 'next/link';

interface PageProps {
  searchParams: Promise<{ error?: string }>;
}

function getErrorMessage(errorType: string) {
  switch (errorType) {
    case 'url-not-found':
      return 'That short link does not exist or is no longer available.';
    case 'redirect-failed':
      return 'We could not open that destination. Please try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export default async function HomePage({ searchParams }: PageProps) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      {error && (
        <div className="site-container pt-5">
          <div className="card flex items-start gap-3" role="alert">
            <AlertCircle className="error-text mt-1 shrink-0" size={19} aria-hidden="true" />
            <div>
              <h2 className="font-semibold">Link unavailable</h2>
              <p className="page-intro m-0">{getErrorMessage(error)}</p>
            </div>
          </div>
        </div>
      )}

      <main id="main-content" className="site-main">
        <section className="home-hero site-container">
          <div className="hero-copy">
            <p className="hero-kicker">A small utility for sharing</p>
            <h1 className="hero-title">Short links.<br />Simple sharing.</h1>
            <p className="hero-description">
              Turn a long destination into a link that is easier to share. Add your own alias,
              or make a QR code for a screen, label, or printout.
            </p>
            <ul className="hero-benefits" aria-label="What you can do">
              <li><LinkIcon size={17} aria-hidden="true" /><span>Choose an alias that makes sense to you</span></li>
              <li><QrCode size={17} aria-hidden="true" /><span>Create a QR code with the same destination</span></li>
              <li><BarChart3 size={17} aria-hidden="true" /><span>Keep track of your links when signed in</span></li>
            </ul>
            <p className="hero-note">
              No account needed to get started. Sign in to manage your saved links.
            </p>
          </div>
          <div className="hero-form">
            <UrlShortener />
          </div>
        </section>

        <section className="feature-section" aria-labelledby="features-heading">
          <div className="site-container">
            <div className="feature-section-heading">
              <h2 id="features-heading">The essentials, in one place</h2>
              <p>Make a link, share a QR code, and return to what you have created.</p>
            </div>
            <div className="feature-list">
              <article className="feature-item">
                <LinkIcon size={21} aria-hidden="true" />
                <div>
                  <h3>Custom short links</h3>
                  <p>Use an alias that helps people recognize where a link leads.</p>
                </div>
              </article>
              <article className="feature-item">
                <QrCode size={21} aria-hidden="true" />
                <div>
                  <h3>QR codes</h3>
                  <p>Download or share a scannable code for your destination.</p>
                </div>
              </article>
              <article className="feature-item">
                <BarChart3 size={21} aria-hidden="true" />
                <div>
                  <h3>Link activity</h3>
                  <p>Signed-in users can review their links and recorded click counts.</p>
                </div>
              </article>
            </div>
            <div className="feature-cta">
              <p>Need details about aliases, QR codes, or account access?</p>
              <Link href="/faq" className="text-link">Read the FAQ</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
