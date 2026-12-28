import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact SimpLinks support by email.',
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
