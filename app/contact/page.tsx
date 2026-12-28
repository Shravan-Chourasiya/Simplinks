'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Check, Copy, Mail } from 'lucide-react';
import { copyToClipboard } from '@/lib/utils';
import { toast } from 'react-hot-toast';

const contactEmail = 'support@simplinks.app';

export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(contactEmail);
    if (success) {
      setCopied(true);
      toast.success('Email address copied.');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Could not copy the email address.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main id="main-content" className="site-main site-container contact-page">
        <div className="contact-content">
          <p className="contact-label">Contact</p>
          <h1 className="page-heading">Get in touch</h1>
          <p className="page-intro">
            For help with SimpLinks, email our support address. We do not collect contact requests through a form.
          </p>
          <div className="contact-email-row">
            <Mail size={20} aria-hidden="true" />
            <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            <button type="button" className="icon-button" onClick={() => void handleCopy()} aria-label="Copy support email">
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            </button>
          </div>
          <p className="contact-note" aria-live="polite">
            {copied ? 'Email address copied.' : 'Select the address to open your email app.'}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
