'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Search, Copy, ExternalLink, Trash2, Calendar, BarChart3, ArrowUpDown, ChevronLeft, ChevronRight, QrCode, Eye, X, Activity } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { formatDate, copyToClipboard } from '@/lib/utils';
import QrCodeComponent from '@/components/QrCode';

interface UrlRecord {
  _id: string;
  originalUrl: string;
  shortCode: string;
  clickCount: number;
  createdAt: string;
  lastAccessed?: string;
  clicks?: Array<{
    country: string;
    clickedAt: string;
  }>;
  healthStatus?: 'unknown' | 'up' | 'down';
  lastHealthCheckAt?: string;
  lastHttpStatus?: number;
  healthChecksTotal?: number;
  healthChecksPassed?: number;
}

interface AccountStats {
  totalLinks: number;
  totalClicks: number;
  topLink: {
    originalUrl: string;
    shortCode: string;
    clickCount: number;
  } | null;
}

export default function HistoryPage() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [urls, setUrls] = useState<UrlRecord[]>([]);
  const [stats, setStats] = useState<AccountStats>({
    totalLinks: 0,
    totalClicks: 0,
    topLink: null,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'clickCount'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [clickLogUrl, setClickLogUrl] = useState<UrlRecord | null>(null);
  const [checkingHealthId, setCheckingHealthId] = useState<string | null>(null);

  const itemsPerPage = 10;

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/');
    }
  }, [isLoaded, isSignedIn, router]);

  const fetchUrls = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        sortBy,
        sortOrder,
        search: searchTerm,
      });

      const response = await fetch(`/api/urls/history?${params}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setUrls(data.urls);
      setStats(data.stats);
      setTotalPages(Math.ceil(data.total / itemsPerPage));
    } catch (error) {
      toast.error('Failed to load URLs');
      console.error('Error fetching URLs:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, searchTerm, sortBy, sortOrder]);

  useEffect(() => {
    if (isSignedIn) {
      void fetchUrls();
    }
  }, [isSignedIn, fetchUrls]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this URL?')) return;

    try {
      setDeletingId(id);
      const response = await fetch(`/api/urls/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete URL');
      }

      setUrls(urls.filter(url => url._id !== id));
      await fetchUrls();
      toast.success('URL deleted successfully');
    } catch {
      toast.error('Failed to delete URL');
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

  const handleSort = (field: 'createdAt' | 'clickCount') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleHealthCheck = async (id: string) => {
    try {
      setCheckingHealthId(id);
      const response = await fetch(`/api/urls/${id}/health`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Health check failed');
      }

      const data = await response.json();

      // Update the URL in the list with new health data
      setUrls(urls.map(url =>
        url._id === id
          ? {
            ...url,
            healthStatus: data.healthStatus,
            lastHealthCheckAt: data.lastHealthCheckAt,
            lastHttpStatus: data.lastHttpStatus,
            healthChecksTotal: data.healthChecksTotal,
            healthChecksPassed: data.healthChecksPassed,
          }
          : url
      ));

      toast.success(`Health check complete: ${data.healthStatus.toUpperCase()}`);
    } catch {
      toast.error('Failed to check health');
    } finally {
      setCheckingHealthId(null);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen gradient-bg">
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

  return (
    <div className="min-h-screen gradient-bg">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white mb-2">URL History</h1>
          <p className="text-secondary-600 dark:text-gray-300">Manage and track your shortened URLs</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 mb-6">
          <div className="card stat-card">
            <p className="text-sm text-secondary-600 dark:text-gray-300">Active links</p>
            <p className="mt-2 text-2xl font-bold text-secondary-900 dark:text-white">{stats.totalLinks}</p>
          </div>
          <div className="card stat-card">
            <p className="text-sm text-secondary-600 dark:text-gray-300">Total clicks</p>
            <p className="mt-2 text-2xl font-bold text-secondary-900 dark:text-white">{stats.totalClicks}</p>
          </div>
          <div className="card stat-card">
            <p className="text-sm text-secondary-600 dark:text-gray-300">Top link</p>
            {stats.topLink ? (
              <p className="mt-2 text-sm font-medium text-accent-400">
                /{stats.topLink.shortCode} · {stats.topLink.clickCount} clicks
              </p>
            ) : (
              <p className="mt-2 text-sm text-secondary-500 dark:text-gray-400">No links yet</p>
            )}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="card mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400 dark:text-gray-500" size={20} />
              <input
                type="text"
                placeholder="Search URLs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleSort('createdAt')}
                className={`btn-secondary flex items-center space-x-2 ${sortBy === 'createdAt' ? '!bg-accent-100 !text-accent-700 dark:!bg-accent-50/20 dark:!text-accent-300' : ''
                  }`}
              >
                <Calendar size={16} />
                <span>Date</span>
                <ArrowUpDown size={14} />
              </button>
              <button
                onClick={() => handleSort('clickCount')}
                className={`btn-secondary flex items-center space-x-2 ${sortBy === 'clickCount' ? '!bg-accent-100 !text-accent-700 dark:!bg-accent-50/20 dark:!text-accent-300' : ''
                  }`}
              >
                <BarChart3 size={16} />
                <span>Clicks</span>
                <ArrowUpDown size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* URLs Table */}
        <div className="card">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : urls.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-secondary-600 dark:text-gray-300 mb-4">No URLs found</p>
              <p className="text-sm text-secondary-500 dark:text-gray-400">
                {searchTerm ? 'Try adjusting your search terms' : 'Start by creating your first shortened URL'}
              </p>
            </div>
          ) : (
            <>
              <div className="relative overflow-x-auto">
                <table className="w-full" style={{ minWidth: '900px' }}>
                  <thead>
                    <tr className="border-b border-secondary-200 dark:border-gray-600 bg-secondary-50 dark:bg-gray-800">
                      <th className="text-left py-3 px-4 font-semibold text-secondary-700 dark:text-gray-300" style={{ width: '35%' }}>Original URL</th>
                      <th className="text-left py-3 px-4 font-semibold text-secondary-700 dark:text-gray-300 whitespace-nowrap" style={{ width: '20%' }}>Short Code</th>
                      <th className="text-left py-3 px-4 font-semibold text-secondary-700 dark:text-gray-300 whitespace-nowrap" style={{ width: '10%' }}>Clicks</th>
                      <th className="text-left py-3 px-4 font-semibold text-secondary-700 dark:text-gray-300 whitespace-nowrap" style={{ width: '10%' }}>Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-secondary-700 dark:text-gray-300 whitespace-nowrap" style={{ width: '12%' }}>Created</th>
                      <th className="text-left py-3 px-4 font-semibold text-secondary-700 dark:text-gray-300 whitespace-nowrap" style={{ width: '13%' }}>Last Clicked</th>
                      <th className="text-left py-3 px-4 font-semibold text-secondary-700 dark:text-gray-300 whitespace-nowrap" style={{ width: '10%' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {urls.map((url) => (
                      <tr key={url._id} className="border-b border-secondary-100 dark:border-gray-700 hover:bg-secondary-50 dark:hover:bg-gray-700">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <a
                              href={url.originalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary-600 dark:text-primary-400 hover:underline flex-shrink-0"
                              title={url.originalUrl}
                              aria-label={`Open original URL for ${url.shortCode}`}
                            >
                              <ExternalLink size={16} />
                            </a>
                            <p
                              className="text-secondary-900 dark:text-white font-medium truncate"
                              title={url.originalUrl}
                            >
                              {url.originalUrl}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2 whitespace-nowrap">
                            <span
                              className="text-secondary-900 dark:text-white font-mono text-sm truncate"
                              title={`${window.location.origin}/${url.shortCode}`}
                            >
                              {url.shortCode}
                            </span>
                            <button
                              onClick={() => handleCopy(url.shortCode)}
                              aria-label={`Copy short link ${url.shortCode}`}
                              className="text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors flex-shrink-0"
                            >
                              <Copy size={16} />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="text-secondary-900 dark:text-white font-medium">
                            {url.clickCount}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {url.healthStatus && url.healthStatus !== 'unknown' ? (
                              <div className="flex flex-col">
                                <div className="flex items-center gap-1">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${url.healthStatus === 'up'
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                      }`}
                                  >
                                    {url.healthStatus === 'up' ? '✓ Up' : '✗ Down'}
                                  </span>
                                  <button
                                    onClick={() => handleHealthCheck(url._id)}
                                    disabled={checkingHealthId === url._id}
                                    className="text-secondary-400 hover:text-secondary-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
                                    title="Check health"
                                    aria-label="Check health"
                                  >
                                    <Activity size={14} />
                                  </button>
                                </div>
                                {url.healthChecksTotal !== undefined && url.healthChecksTotal > 0 && (
                                  <span className="text-xs text-secondary-500 dark:text-gray-400 mt-0.5">
                                    {Math.round((url.healthChecksPassed! / url.healthChecksTotal) * 1000) / 10}% uptime
                                  </span>
                                )}
                              </div>
                            ) : (
                              <button
                                onClick={() => handleHealthCheck(url._id)}
                                disabled={checkingHealthId === url._id}
                                className="btn-secondary text-xs py-1 px-2 disabled:opacity-50"
                              >
                                {checkingHealthId === url._id ? 'Checking...' : 'Check'}
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="text-secondary-600 dark:text-gray-300 text-sm" title={new Date(url.createdAt).toLocaleString()}>
                            {formatDate(url.createdAt)}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="text-secondary-600 dark:text-gray-300 text-sm" title={url.lastAccessed ? new Date(url.lastAccessed).toLocaleString() : 'Never'}>
                            {url.lastAccessed ? formatDate(url.lastAccessed) : 'Never'}
                          </span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setClickLogUrl(url)}
                              aria-label={`View clicks for ${url.shortCode}`}
                              className="text-secondary-600 hover:text-secondary-800 dark:text-gray-400 dark:hover:text-gray-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 rounded"
                              title="View clicks"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => setQrCodeUrl(`${window.location.origin}/${url.shortCode}`)}
                              aria-label={`Show QR code for ${url.shortCode}`}
                              className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded"
                              title="Show QR code"
                            >
                              <QrCode size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(url._id)}
                              disabled={deletingId === url._id}
                              aria-label={`Delete ${url.shortCode}`}
                              className="text-accent-600 hover:text-accent-800 dark:text-accent-400 dark:hover:text-accent-300 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 rounded"
                              title="Delete URL"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-6 pt-6 border-t border-secondary-200 dark:border-gray-600">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    Previous
                  </button>
                  <span className="text-secondary-600 dark:text-gray-300">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>`n      `n      <Footer />

      {/* QR Code Modal */}
      {qrCodeUrl && (
        <QrCodeComponent
          value={qrCodeUrl}
          onClose={() => setQrCodeUrl(null)}
        />
      )}

      {/* Click Log Modal */}
      {clickLogUrl && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setClickLogUrl(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 max-w-2xl w-full max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-secondary-200 dark:border-gray-700">
              <div>
                <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">Click Analytics</h3>
                <p className="text-sm text-secondary-600 dark:text-gray-300 mt-1">/{clickLogUrl.shortCode}</p>
              </div>
              <button onClick={() => setClickLogUrl(null)} className="text-secondary-400 hover:text-secondary-600 dark:hover:text-gray-300 transition-colors" aria-label="Close click log modal"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {!clickLogUrl.clicks || clickLogUrl.clicks.length === 0 ? (
                <div className="text-center py-12"><Eye size={48} className="mx-auto text-secondary-300 dark:text-gray-600 mb-3" /><p className="text-secondary-600 dark:text-gray-300">No clicks yet</p><p className="text-sm text-secondary-500 dark:text-gray-400 mt-1">Share your link to start tracking clicks</p></div>
              ) : (
                <div className="space-y-2">
                  {clickLogUrl.clicks.map((click, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-secondary-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center"><span className="text-sm font-semibold text-primary-700 dark:text-primary-300">{click.country}</span></div>
                        <div><p className="text-sm font-medium text-secondary-900 dark:text-white">{click.country === "Unknown" ? "Unknown Location" : click.country}</p><p className="text-xs text-secondary-500 dark:text-gray-400">{new Date(click.clickedAt).toLocaleString()}</p></div>
                      </div>
                      <div className="text-xs text-secondary-500 dark:text-gray-400">#{clickLogUrl.clicks!.length - index}</div>
                    </div>
                  )).reverse()}
                </div>
              )}
            </div>
            {clickLogUrl.clicks && clickLogUrl.clicks.length > 0 && (
              <div className="mt-4 pt-4 border-t border-secondary-200 dark:border-gray-700"><p className="text-sm text-secondary-600 dark:text-gray-300 text-center">Showing {clickLogUrl.clicks.length} most recent {clickLogUrl.clicks.length === 1 ? "click" : "clicks"}{clickLogUrl.clicks.length === 50 && " (max 50)"}</p></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

