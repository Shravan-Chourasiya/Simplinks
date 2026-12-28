'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { ChevronDown, MessageCircle } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: React.ReactNode;
}

const faqData: FAQItem[] = [
  {
    question: 'What does SimpLinks do?',
    answer: 'SimpLinks creates short links that redirect to a destination URL. You can also create QR codes for links.',
  },
  {
    question: 'Do I need an account?',
    answer: 'No. You can create a link without signing in. Sign in if you want to keep and manage your link history.',
  },
  {
    question: 'Do short links need a custom alias?',
    answer: 'Yes. Enter an alias to create a short link. Aliases can contain letters, numbers, underscores, and hyphens, and must be available.',
  },
  {
    question: 'Can I create a QR code without an alias?',
    answer: 'Yes. An alias is optional when creating a QR code. If you leave it blank, SimpLinks creates a short code for its destination.',
  },
  {
    question: 'How often can I create links?',
    answer: 'Requests from signed-out visitors are limited to one creation per minute. Signed-in requests are not subject to that application limit.',
  },
  {
    question: 'Do links expire?',
    answer: 'SimpLinks does not currently set an automatic expiration date. A link stops working if it is deleted or becomes inactive.',
  },
  {
    question: 'Can I see link activity?',
    answer: 'When signed in, the dashboard shows links you own and their recorded click counts. QR codes and short links are listed separately.',
  },
  {
    question: 'Can I change or delete an alias?',
    answer: 'Aliases cannot currently be edited after a link is created. Signed-in users can delete their own links from the dashboard.',
  },
  {
    question: 'What URLs are supported?',
    answer: 'Only complete http:// and https:// URLs are accepted as destinations.',
  },
];

export default function FAQPage() {
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setOpenItems((previous) =>
      previous.includes(index) ? previous.filter((item) => item !== index) : [...previous, index],
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main id="main-content" className="site-main site-container faq-page">
        <header className="editorial-heading">
          <h1 className="page-heading">Frequently asked questions</h1>
          <p className="page-intro">How short links, aliases, QR codes, and accounts work.</p>
        </header>

        <div className="faq-list">
          {faqData.map((item, index) => {
            const isOpen = openItems.includes(index);
            const panelId = `faq-answer-${index}`;
            return (
              <section className="faq-item" key={item.question}>
                <h2 className="faq-question">
                  <button
                    type="button"
                    id={`faq-question-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(index)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown className={isOpen ? 'faq-chevron is-open' : 'faq-chevron'} size={19} aria-hidden="true" />
                  </button>
                </h2>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                  hidden={!isOpen}
                  className="faq-answer"
                >
                  <p>{item.answer}</p>
                </div>
              </section>
            );
          })}
        </div>

        <section className="faq-contact">
          <div>
            <h2>Need more help?</h2>
            <p className="page-intro">Reach out by email. There is no contact form or ticket account.</p>
          </div>
          <Link href="/contact" className="btn-primary">
            <MessageCircle size={16} aria-hidden="true" /> Contact support
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
