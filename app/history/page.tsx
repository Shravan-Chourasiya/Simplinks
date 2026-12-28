'use client';

import { useState, useEffect, useCallback, type KeyboardEvent } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import {
  Copy,
  ExternalLink,
  Trash2,
  Download,
  QrCode as QrCodeIcon,
  Search,
  ArrowUpDown,
  MoreHorizontal,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { formatDate, copyToClipboard } from '@/lib/utils';
import QrCodeComponent from '@/components/QrCode';
import QRCode from 'qrcode';
import Link from 'next/link';

interface UrlRecord {
  _id: string;
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: string;
  isQrCode?: boolean;
}

interface AccountStats {
  totalLinks: number;
  totalClicks: number;
  totalQrCodes: number;
}

type TabType = 'links' | 'qrcodes';

export default function HistoryPage() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('links');
  const [rows, setRows] = useState<UrlRecord[]>([]);
  const [stats, setStats] = useState<AccountStats>({ totalLinks: 0, totalClicks: 0, totalQrCodes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState<'createdAt' | 'clickCount'>('createdAt');

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace('/');
  }, [isLoaded, isSignedIn, router]);

  const fetchUrls = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
        sortBy,
        sortOrder: 'desc',
        search: search.trim(),
        isQrCode: String(activeTab === 'qrcodes'),
      });
      const response = await fetch(`/api/urls/history?${params}`, { signal });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Could not load your links.');

      const nextTotalPages = Math.max(data.totalPages ?? 1, 1);
      if (page > nextTotalPages) {
        setTotal(data.total ?? 0);
        setTotalPages(nextTotalPages);
        setPage(nextTotalPages);
        return;
      }

      setRows(data.urls ?? []);
      setStats({
        totalLinks: data.stats?.totalLinks ?? 0,
        totalClicks: data.stats?.totalClicks ?? 0,
        totalQrCodes: data.stats?.totalQrCodes ?? 0,
      });
      setTotal(data.total ?? 0);
      setTotalPages(nextTotalPages);
    } catch (fetchError) {
      if (signal?.aborted) return;
      const message = fetchError instanceof Error ? fetchError.message : 'Could not load your links.';
      setError(message);
      console.error('Error fetching URLs:', fetchError);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [activeTab, page, search, sortBy]);

  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => void fetchUrls(controller.signal), 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isSignedIn, fetchUrls]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;

    try {
      setDeletingId(id);
      const response = await fetch(`/api/urls/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Could not delete this item.');
      }
      toast.success('Deleted.');
      await fetchUrls();
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : 'Could not delete this item.';
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  const getShortUrl = (shortCode: string) => new URL(`/${shortCode}`, window.location.origin).toString();

  const handleCopy = async (shortCode: string) => {
    const success = await copyToClipboard(getShortUrl(shortCode));
    if (success) toast.success('Short link copied.');
    else toast.error('Could not copy the link.');
  };

  const handleDownloadQr = async (shortCode: string) => {
    try {
      const qrDataUrl = await QRCode.toDataURL(getShortUrl(shortCode), {
        width: 512,
        margin: 2,
        color: { dark: '#142829', light: '#ffffff' },
      });
      const link = document.createElement('a');
      link.href = qrDataUrl;
      link.download = `qr-code-${shortCode}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('QR code downloaded.');
    } catch (downloadError) {
      console.error('Error downloading QR code:', downloadError);
      toast.error('Could not download the QR code.');
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const nextTab = activeTab === 'links' ? 'qrcodes' : 'links';
    setActiveTab(nextTab);
    setPage(1);
    document.getElementById(`dashboard-tab-${nextTab}`)?.focus();
  };

  if (!isLoaded || (isSignedIn && loading && rows.length === 0 && !error)) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main id="main-content" className="site-main site-container dashboard-page" aria-busy="true">
          <div className="dashboard-loading" role="status">Loading your dashboard…</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isSignedIn) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main id="main-content" className="site-main site-container dashboard-page">
        <header className="dashboard-heading">
          <div>
            <h1 className="page-heading">Dashboard</h1>
            <p className="page-intro">Manage the short links and QR codes you have created.</p>
          </div>
          <Link href="/#shortener-form" className="btn-primary">New link</Link>
        </header>

        <section className="dashboard-stats" aria-label="Your totals">
          <div><span>Short links</span><strong>{stats.totalLinks}</strong></div>
          <div><span>Total clicks</span><strong>{stats.totalClicks}</strong></div>
          <div><span>QR codes</span><strong>{stats.totalQrCodes}</strong></div>
        </section>

        <div className="dashboard-tools">
          <div className="dashboard-tabs" role="tablist" aria-label="Dashboard content">
            <button
              id="dashboard-tab-links"
              type="button"
              role="tab"
              aria-selected={activeTab === 'links'}
              aria-controls="dashboard-panel"
              tabIndex={activeTab === 'links' ? 0 : -1}
              onClick={() => { setActiveTab('links'); setPage(1); }}
              onKeyDown={handleTabKeyDown}
            >
              Links <span>{stats.totalLinks}</span>
            </button>
            <button
              id="dashboard-tab-qrcodes"
              type="button"
              role="tab"
              aria-selected={activeTab === 'qrcodes'}
              aria-controls="dashboard-panel"
              tabIndex={activeTab === 'qrcodes' ? 0 : -1}
              onClick={() => { setActiveTab('qrcodes'); setPage(1); }}
              onKeyDown={handleTabKeyDown}
            >
              QR codes <span>{stats.totalQrCodes}</span>
            </button>
          </div>
          <div className="dashboard-filters">
            <label className="search-control">
              <span className="sr-only">Search by alias or destination</span>
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder="Search links"
              />
            </label>
            <label className="sort-control">
              <ArrowUpDown size={16} aria-hidden="true" />
              <span className="sr-only">Sort links by</span>
              <select value={sortBy} onChange={(event) => {
                const value = event.currentTarget.value;
                if (value === 'createdAt' || value === 'clickCount') {
                  setSortBy(value);
                  setPage(1);
                }
              }}>
                <option value="createdAt">Newest first</option>
                <option value="clickCount">Most clicks</option>
              </select>
            </label>
          </div>
        </div>

        <section id="dashboard-panel" className="dashboard-panel" role="tabpanel" aria-labelledby={`dashboard-tab-${activeTab}`} aria-busy={loading}>
          {error ? (
            <div className="dashboard-message" role="alert">
              <p>{error}</p>
              <button type="button" className="btn-secondary" onClick={() => void fetchUrls()}>Try again</button>
            </div>
          ) : loading ? (
            <div className="dashboard-loading" role="status">Loading results…</div>
          ) : rows.length === 0 ? (
            <div className="dashboard-message">
              <h2>{search.trim() ? 'No matching results' : `No ${activeTab === 'links' ? 'links' : 'QR codes'} yet`}</h2>
              <p>{search.trim() ? 'Try another alias or destination URL.' : 'Create one from the home page to see it here.'}</p>
              {!search.trim() && <Link href="/#shortener-form" className="btn-secondary">Create a link</Link>}
            </div>
          ) : (
            <>
              <div className="dashboard-table-wrap">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th scope="col">{activeTab === 'links' ? 'Short link' : 'QR code link'}</th>
                      <th scope="col">Destination</th>
                      <th scope="col" className="numeric-cell">{activeTab === 'links' ? 'Clicks' : 'Scans'}</th>
                      <th scope="col">Created</th>
                      <th scope="col"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row._id}>
                        <td>
                          <a className="short-code" href={getShortUrl(row.shortCode)} target="_blank" rel="noopener noreferrer">
                            {row.shortCode}
                          </a>
                        </td>
                        <td className="destination-cell">
                          <details className="destination-disclosure">
                            <summary>{row.originalUrl}</summary>
                            <p><a href={row.originalUrl} target="_blank" rel="noopener noreferrer">{row.originalUrl}</a></p>
                          </details>
                        </td>
                        <td className="numeric-cell">{row.clickCount}</td>
                        <td className="date-cell"><time dateTime={row.createdAt}>{formatDate(row.createdAt)}</time></td>
                        <td>
                          <div className="row-actions">
                            <button type="button" className="icon-button" onClick={() => void handleCopy(row.shortCode)} aria-label={`Copy ${row.shortCode}`}>
                              <Copy size={17} aria-hidden="true" />
                            </button>
                            <button type="button" className="icon-button" onClick={() => setShowQrModal(getShortUrl(row.shortCode))} aria-label={`Show QR code for ${row.shortCode}`}>
                              <QrCodeIcon size={17} aria-hidden="true" />
                            </button>
                            {activeTab === 'qrcodes' && (
                              <button type="button" className="icon-button" onClick={() => void handleDownloadQr(row.shortCode)} aria-label={`Download QR code for ${row.shortCode}`}>
                                <Download size={17} aria-hidden="true" />
                              </button>
                            )}
                            <button type="button" className="icon-button destructive-action" onClick={() => void handleDelete(row._id)} disabled={deletingId === row._id} aria-label={`Delete ${row.shortCode}`}>
                              <Trash2 size={17} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mobile-link-list">
                {rows.map((row) => (
                  <article className="mobile-link-row" key={row._id}>
                    <div className="mobile-link-copy">
                      <a className="short-code" href={getShortUrl(row.shortCode)} target="_blank" rel="noopener noreferrer">{row.shortCode}</a>
                      <details className="destination-disclosure mobile-destination">
                        <summary>{row.originalUrl}</summary>
                        <p><a href={row.originalUrl} target="_blank" rel="noopener noreferrer">{row.originalUrl}</a></p>
                      </details>
                      <p>{row.clickCount} {activeTab === 'links' ? 'clicks' : 'scans'} · Created {formatDate(row.createdAt)}</p>
                    </div>
                    <div className="row-actions">
                      <button type="button" className="icon-button" onClick={() => void handleCopy(row.shortCode)} aria-label={`Copy ${row.shortCode}`}><Copy size={17} aria-hidden="true" /></button>
                      <button type="button" className="icon-button" onClick={() => setShowQrModal(getShortUrl(row.shortCode))} aria-label={`Show QR code for ${row.shortCode}`}><QrCodeIcon size={17} aria-hidden="true" /></button>
                      <details className="mobile-overflow">
                        <summary aria-label={`More actions for ${row.shortCode}`} title="More actions">
                          <MoreHorizontal size={19} aria-hidden="true" />
                        </summary>
                        <div className="mobile-overflow-menu">
                          <a href={row.originalUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink size={16} aria-hidden="true" /> Open destination
                          </a>
                          {activeTab === 'qrcodes' && (
                            <button type="button" onClick={() => void handleDownloadQr(row.shortCode)}>
                              <Download size={16} aria-hidden="true" /> Download QR
                            </button>
                          )}
                          <button type="button" onClick={() => void handleDelete(row._id)} disabled={deletingId === row._id}>
                            <Trash2 size={16} aria-hidden="true" /> Delete
                          </button>
                        </div>
                      </details>
                    </div>
                  </article>
                ))}
              </div>
              <div className="dashboard-pagination" aria-label="Pagination">
                <span>{total === 0 ? '0 items' : `${(page - 1) * 20 + 1}–${Math.min(page * 20, total)} of ${total}`}</span>
                <div>
                  <button type="button" className="btn-secondary" onClick={() => setPage((current) => Math.max(current - 1, 1))} disabled={page <= 1 || loading}>Previous</button>
                  <span aria-live="polite">Page {page} of {totalPages}</span>
                  <button type="button" className="btn-secondary" onClick={() => setPage((current) => Math.min(current + 1, totalPages))} disabled={page >= totalPages || loading}>Next</button>
                </div>
              </div>
            </>
          )}
        </section>
      </main>
      <Footer />
      {showQrModal && <QrCodeComponent value={showQrModal} onClose={() => setShowQrModal(null)} />}
    </div>
  );
}
