import type { Metadata } from 'next';
import { SignIn } from '@clerk/nextjs';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import GoogleSignInButton from '@/components/GoogleSignInButton';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to manage your SimpLinks links and QR codes.',
};

export default function SignInPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main id="main-content" className="site-main sign-in-page">
        <section className="sign-in-content" aria-labelledby="sign-in-heading">
          <h1 id="sign-in-heading">Sign in to SimpLinks</h1>
          <p>Access the links and QR codes you have saved.</p>
          <SignIn />
          <div className="sign-in-divider"><span>or</span></div>
          <GoogleSignInButton />
        </section>
      </main>
      <Footer />
    </div>
  );
}
