import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Manage your SimpLinks short links, QR codes, and click counts.',
};

export default function HistoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
