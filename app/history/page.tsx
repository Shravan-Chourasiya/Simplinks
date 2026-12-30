'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Link from 'next/link';
import Footer from '@/components/Footer';
import {
  Copy,
  ExternalLink,
  Trash2,
  Download,
  Eye,
  QrCode as QrCodeIcon,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { formatDate, copyToClipboard } from '@/lib/utils';
import QrCodeComponent from '@/components/QrCode';
import QRCode from 'qrcode';

interface UrlRecord {
  _id: string;
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: string;
  lastAccessed?: string;
  isQrCode?: boolean;
}

interface AccountStats {
  totalLinks: number;
  totalClicks: number;
  totalQrCodes: number;
}

type TabType = 'links' | 'qrcodes';

const PAGE_SIZE = 8;

const iconButtonClass =
  'inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted-color)] transition-colors hover:bg-[var(--selected-color)] hover:text-[var(--brand-color)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-color)] disabled:cursor-not-allowed disabled:opacity-40';
const dangerButtonClass =
  'inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted-color)] transition-colors hover:bg-[var(--selected-color)] hover:text-[var(--danger-color)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-color)] disabled:cursor-not-allowed disabled:opacity-40';
const pagerButtonClass =
  'inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors hover:bg-[var(--selected-color)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-color)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent';

export default function HistoryPage() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('links');
  const [urls, setUrls] = useState<UrlRecord[]>([]);
  const [qrCodes, setQrCodes] = useState<UrlRecord[]>([]);
  const [stats, setStats] = useState<AccountStats>({
    totalLinks: 0,
    totalClicks: 0,
    totalQrCodes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState<string | null>(null);
  const [viewingUrl, setViewingUrl] = useState<UrlRecord | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'clicks'>('date');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/');
    }
  }, [isLoaded, isSignedIn, router]);

  const fetchUrls = useCallback(async () => {
    try {
      setLoading(true);
      const allUrls: UrlRecord[] = [];
      let pageNumber = 1;
      let totalPages = 1;

      do {
        const response = await fetch(`/api/urls/history?page=${pageNumber}&limit=100&sortOrder=desc`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load URLs');
        }

        allUrls.push(...(data.urls || []));
        totalPages = Math.min(data.totalPages || 0, 100);
        pageNumber += 1;
      } while (pageNumber <= totalPages);

      // Separate URLs and QR codes
      const regularUrls = allUrls.filter((url) => !url.isQrCode);
      const qrCodesUrls = allUrls.filter((url) => url.isQrCode);

      setUrls(regularUrls);
      setQrCodes(qrCodesUrls);
      setStats({
        totalLinks: regularUrls.length,
        totalClicks: regularUrls.reduce((sum, url) => sum + (url.clickCount || 0), 0),
        totalQrCodes: qrCodesUrls.length,
      });
    } catch (error) {
      toast.error('Failed to load URLs');
      console.error('Error fetching URLs:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isSignedIn) {
      void fetchUrls();
    }
  }, [isSignedIn, fetchUrls]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, search, sortBy]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this?')) return;

    try {
      setDeletingId(id);
      const response = await fetch(`/api/urls/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete');
      }

      setUrls((current) => current.filter((url) => url._id !== id));
      setQrCodes((current) => current.filter((qr) => qr._id !== id));
      await fetchUrls();
      toast.success('Deleted successfully');
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = async (shortCode: string) => {
    const shortUrl = `${window.location.origin}/${shortCode}`;
    const success = await copyToClipboard(shortUrl);
    if (success) {
      toast.success('URL copied to clipboard!');
    } else {
      toast.error('Failed to copy URL');
    }
  };

  const handleDownloadQr = async (shortCode: string) => {
    try {
      const shortUrl = `${window.location.origin}/${shortCode}`;
      const qrDataUrl = await QRCode.toDataURL(shortUrl, {
        width: 512,
        margin: 2,
        color: {
          dark: '#1e3a8a',
          light: '#ffffff',
        },
      });

      const link = document.createElement('a');
      link.href = qrDataUrl;
      link.download = `qr-code-${shortCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('QR code downloaded!');
    } catch {
      toast.error('Failed to download QR code');
    }
  };

  const displayData = useMemo(() => {
    const term = search.trim().toLowerCase();
    const baseData = activeTab === 'links' ? urls : qrCodes;

    return baseData
      .filter((url) =>
        !term ||
        url.shortCode.toLowerCase().includes(term) ||
        url.originalUrl.toLowerCase().includes(term),
      )
      .sort((a, b) =>
        sortBy === 'clicks'
          ? b.clickCount - a.clickCount
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [activeTab, urls, qrCodes, search, sortBy]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  const isQrTab = activeTab === 'qrcodes';
  const totalPages = Math.max(1, Math.ceil(displayData.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = displayData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const startIndex = displayData.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, displayData.length);
  const metricLabel = isQrTab ? 'Scans' : 'Clicks';
  const itemLabel = isQrTab
    ? displayData.length === 1 ? 'QR code' : 'QR codes'
    : displayData.length === 1 ? 'link' : 'links';

  const renderActions = (item: UrlRecord) => (
    <div className="flex shrink-0 items-center justify-end gap-0.5">
      <button
        type="button"
        onClick={() => void handleCopy(item.shortCode)}
        className={iconButtonClass}
        title="Copy short link"
        aria-label={`Copy short link /${item.shortCode}`}
      >
        <Copy size={16} />
      </button>
      {isQrTab ? (
        <>
          <button
            type="button"
            onClick={() => void handleDownloadQr(item.shortCode)}
            className={iconButtonClass}
            title="Download QR code"
            aria-label={`Download QR code for /${item.shortCode}`}
          >
            <Download size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewingUrl(item)}
            className={iconButtonClass}
            title="View details"
            aria-label={`View details for /${item.shortCode}`}
          >
            <Eye size={16} />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setShowQrModal(`${window.location.origin}/${item.shortCode}`)}
            className={iconButtonClass}
            title="Show QR code"
            aria-label={`Show QR code for /${item.shortCode}`}
          >
            <QrCodeIcon size={16} />
          </button>
          <a
            href={item.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={iconButtonClass}
            title="Open destination"
            aria-label={`Open destination for /${item.shortCode}`}
          >
            <ExternalLink size={16} />
          </a>
        </>
      )}
      <button
        type="button"
        onClick={() => void handleDelete(item._id)}
        disabled={deletingId === item._id}
        className={dangerButtonClass}
        title="Delete"
        aria-label={`Delete /${item.shortCode}`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      <main className="site-main site-container py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Dashboard</h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--muted-color)' }}>Manage your shortened links and QR codes</p>
          </div>
          <Link href="/" className="btn-primary">New link</Link>
        </div>

        {/* Stats Cards */}
        <div className="mb-6 grid border-y sm:grid-cols-3" style={{ borderColor: 'var(--border-color)' }}>
          <div className="py-4 sm:border-r sm:px-4" style={{ borderColor: 'var(--border-color)' }}>
            <p className="text-sm" style={{ color: 'var(--muted-color)' }}>Shortened links</p>
            <p className="mt-1 text-2xl font-semibold">{stats.totalLinks}</p>
          </div>
          <div className="border-t py-4 sm:border-r sm:border-t-0 sm:px-4" style={{ borderColor: 'var(--border-color)' }}>
            <p className="text-sm" style={{ color: 'var(--muted-color)' }}>Total clicks</p>
            <p className="mt-1 text-2xl font-semibold">{stats.totalClicks}</p>
          </div>
          <div className="border-t py-4 sm:border-t-0 sm:px-4" style={{ borderColor: 'var(--border-color)' }}>
            <p className="text-sm" style={{ color: 'var(--muted-color)' }}>QR codes</p>
            <p className="mt-1 text-2xl font-semibold">{stats.totalQrCodes}</p>
          </div>
        </div>

        {/* Links and QR codes table */}
        <div className="card overflow-hidden" style={{ padding: 0 }}>
          <div
            className="flex flex-col gap-3 border-b px-4 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex gap-6" role="tablist" aria-label="Saved items">
              <button
                type="button"
                role="tab"
                id="tab-links"
                aria-selected={activeTab === 'links'}
                onClick={() => setActiveTab('links')}
                className={`-mb-px border-b-2 pt-2 pb-3 text-sm font-semibold transition-colors ${activeTab === 'links'
                  ? 'border-[var(--brand-color)] text-[var(--foreground-color)]'
                  : 'border-transparent text-[var(--muted-color)] hover:text-[var(--foreground-color)]'
                }`}
              >
                Links <span className="ml-1 font-normal tabular-nums">{stats.totalLinks}</span>
              </button>
              <button
                type="button"
                role="tab"
                id="tab-qrcodes"
                aria-selected={activeTab === 'qrcodes'}
                onClick={() => setActiveTab('qrcodes')}
                className={`-mb-px border-b-2 pt-2 pb-3 text-sm font-semibold transition-colors ${activeTab === 'qrcodes'
                  ? 'border-[var(--brand-color)] text-[var(--foreground-color)]'
                  : 'border-transparent text-[var(--muted-color)] hover:text-[var(--foreground-color)]'
                }`}
              >
                QR codes <span className="ml-1 font-normal tabular-nums">{stats.totalQrCodes}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2 pb-3 sm:flex-row sm:items-center">
              <div className="relative sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--muted-color)' }}
                  aria-hidden="true"
                />
                <input
                  id="dashboard-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search alias or destination"
                  aria-label="Search alias or destination"
                  className="input-field min-h-10 py-2 pl-9 text-sm" style={{ padding: '8px 12px 8px 36px', minHeight: 40 }}
                />
              </div>
              <div className="relative sm:w-40">
                <ArrowUpDown
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--muted-color)' }}
                  aria-hidden="true"
                />
                <select
                  id="dashboard-sort"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as 'date' | 'clicks')}
                  aria-label="Sort items"
                  className="input-field min-h-10 py-2 pl-9 text-sm" style={{ padding: '8px 12px 8px 36px', minHeight: 40 }}
                >
                  <option value="date">Newest first</option>
                  <option value="clicks">{isQrTab ? 'Most scans' : 'Most clicks'}</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : displayData.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-medium">
                {activeTab === 'links' ? 'No shortened links yet' : 'No QR codes yet'}
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--muted-color)' }}>
                {search.trim()
                  ? 'Try a different search.'
                  : activeTab === 'links'
                    ? 'Create your first shortened link on the home page.'
                    : 'Generate your first QR code on the home page.'}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <table className="w-full table-fixed text-sm">
                  <colgroup>
                    <col className="w-[22%]" />
                    <col />
                    <col className="w-24" />
                    <col className="w-52" />
                    <col className="w-44" />
                  </colgroup>
                  <thead>
                    <tr style={{ color: 'var(--muted-color)' }}>
                      <th scope="col" className="px-5 py-3 text-left text-xs font-semibold">Short link</th>
                      <th scope="col" className="px-5 py-3 text-left text-xs font-semibold">Destination</th>
                      <th scope="col" className="px-5 py-3 text-right text-xs font-semibold">{metricLabel}</th>
                      <th scope="col" className="px-5 py-3 text-left text-xs font-semibold">Created</th>
                      <th scope="col" className="px-3 py-3 text-right text-xs font-semibold">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((item) => (
                      <tr
                        key={item._id}
                        className="border-t transition-colors hover:bg-[var(--selected-color)]/50"
                        style={{ borderColor: 'var(--border-color)' }}
                      >
                        <td className="h-14 overflow-hidden px-5">
                          <a
                            href={`/${item.shortCode}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Open /${item.shortCode}`}
                            className="block truncate font-mono text-[13px] font-medium hover:underline"
                            style={{ color: 'var(--brand-color)' }}
                          >
                            /{item.shortCode}
                          </a>
                        </td>
                        <td className="h-14 overflow-hidden px-5">
                          <a
                            href={item.originalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={item.originalUrl}
                            className="flex items-center gap-1.5 hover:underline"
                            style={{ color: 'var(--muted-color)' }}
                          >
                            <span className="min-w-0 flex-1 truncate">{item.originalUrl}</span>
                            <ExternalLink size={13} className="shrink-0" aria-hidden="true" />
                          </a>
                        </td>
                        <td className="h-14 px-5 text-right tabular-nums">{item.clickCount}</td>
                        <td className="h-14 overflow-hidden px-5 text-[13px] whitespace-nowrap" style={{ color: 'var(--muted-color)' }}>
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="h-14 px-3">
                          {renderActions(item)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile list */}
              <ul className="divide-y md:hidden" style={{ borderColor: 'var(--border-color)' }}>
                {pageItems.map((item) => (
                  <li key={item._id} className="px-4 py-3.5" style={{ borderColor: 'var(--border-color)' }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <a
                          href={`/${item.shortCode}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-sm font-medium hover:underline"
                          style={{ color: 'var(--brand-color)' }}
                        >
                          /{item.shortCode}
                        </a>
                        <p className="mt-1 truncate text-xs" style={{ color: 'var(--muted-color)' }} title={item.originalUrl}>
                          {item.originalUrl}
                        </p>
                      </div>
                      {renderActions(item)}
                    </div>
                    <p className="mt-2 text-xs" style={{ color: 'var(--muted-color)' }}>
                      {item.clickCount} {isQrTab
                        ? item.clickCount === 1 ? 'scan' : 'scans'
                        : item.clickCount === 1 ? 'click' : 'clicks'} · {formatDate(item.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>

              {/* Pagination */}
              <div
                className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <p className="text-xs tabular-nums" style={{ color: 'var(--muted-color)' }}>
                  Showing {startIndex}–{endIndex} of {displayData.length} {itemLabel}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className={pagerButtonClass}
                    style={{ borderColor: 'var(--control-border-color)', color: 'var(--foreground-color)' }}
                  >
                    <ChevronLeft size={14} aria-hidden="true" />
                    Previous
                  </button>
                  <span className="px-1 text-xs tabular-nums" style={{ color: 'var(--muted-color)' }}>
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className={pagerButtonClass}
                    style={{ borderColor: 'var(--control-border-color)', color: 'var(--foreground-color)' }}
                  >
                    Next
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />

      {/* QR Code Modal */}
      {showQrModal && (
        <QrCodeComponent
          value={showQrModal}
          onClose={() => setShowQrModal(null)}
        />
      )}

      {/* View URL Modal */}
      {viewingUrl && (
        <div
          className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-4"
          onClick={() => setViewingUrl(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="view-url-title"
            className="card p-6 max-w-md w-full shadow-2xl" style={{ padding: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="view-url-title" className="text-lg font-semibold mb-4">
              {viewingUrl.isQrCode ? 'QR code details' : 'Original URL'}
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-color)' }}>
                  Short link
                </p>
                <p className="text-sm font-mono" style={{ color: 'var(--brand-color)' }}>
                  /{viewingUrl.shortCode}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-color)' }}>
                  Destination
                </p>
                <p className="text-sm break-all">{viewingUrl.originalUrl}</p>
              </div>
              <div>
                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-color)' }}>
                  Details
                </p>
                <p className="text-sm" style={{ color: 'var(--muted-color)' }}>
                  {viewingUrl.clickCount} {viewingUrl.clickCount === 1 ? 'scan' : 'scans'} · Created {formatDate(viewingUrl.createdAt)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setViewingUrl(null)}
              className="mt-5 w-full btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
