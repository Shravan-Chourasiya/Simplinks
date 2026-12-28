import Link from 'next/link';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main id="main-content" className="site-main not-found-page">
        <p>404</p>
        <h1 className="page-heading">Page not found</h1>
        <p className="page-intro">The page may have moved, or the address may be incorrect.</p>
        <Link href="/" className="btn-primary">Back to home</Link>
      </main>
      <Footer />
    </div>
  );
}
