import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Answers about SimpLinks short links, aliases, QR codes, and accounts.',
};

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return children;
}
