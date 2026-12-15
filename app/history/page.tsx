'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { Copy, ExternalLink, Trash2, Download, Eye, QrCode as QrCodeIcon } from 'lucide-react';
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

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/');
    }
  }, [isLoaded, isSignedIn, router]);

  const fetchUrls = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/urls/history');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      // Separate URLs and QR codes
      const allUrls = data.urls || [];
      const regularUrls = allUrls.filter((url: UrlRecord) => !url.isQrCode);
      const qrCodesUrls = allUrls.filter((url: UrlRecord) => url.isQrCode);

      setUrls(regularUrls);
      setQrCodes(qrCodesUrls);
      setStats({
        totalLinks: regularUrls.length,
        totalClicks: data.stats?.totalClicks || 0,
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

      setUrls(urls.filter(url => url._id !== id));
      setQrCodes(qrCodes.filter(qr => qr._id !== id));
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

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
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

  const displayData = activeTab === 'links' ? urls : qrCodes;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your shortened links and QR codes</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-3 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">Shortened Links</p>
            <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stats.totalLinks}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Clicks</p>
            <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stats.totalClicks}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">QR Codes</p>
            <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stats.totalQrCodes}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex">
              <button
                onClick={() => setActiveTab('links')}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${activeTab === 'links'
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
              >
                Shortened Links ({stats.totalLinks})
              </button>
              <button
                onClick={() => setActiveTab('qrcodes')}
                className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${activeTab === 'qrcodes'
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
              >
                QR Codes ({stats.totalQrCodes})
              </button>
            </div>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : displayData.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  {activeTab === 'links' ? 'No shortened links yet' : 'No QR codes yet'}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  {activeTab === 'links'
                    ? 'Create your first shortened link on the home page'
                    : 'Generate your first QR code on the home page'}
                </p>
              </div>
            ) : activeTab === 'links' ? (
              /* Shortened Links List */
              <div className="space-y-3">
                {displayData.map((url) => (
                  <div
                    key={url._id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
                  >
                    <div className="flex-1 min-w-0 mr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-medium text-primary-600 dark:text-primary-400">
                          /{url.shortCode}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {url.clickCount} {url.clickCount === 1 ? 'click' : 'clicks'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 truncate" title={url.originalUrl}>
                        {url.originalUrl}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        Created {formatDate(url.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(url.shortCode)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors rounded"
                        title="Copy link"
                      >
                        <Copy size={18} />
                      </button>
                      <a
                        href={url.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors rounded"
                        title="Open original URL"
                      >
                        <ExternalLink size={18} />
                      </a>
                      <button
                        onClick={() => setShowQrModal(`${window.location.origin}/${url.shortCode}`)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors rounded"
                        title="Show QR code"
                      >
                        <QrCodeIcon size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(url._id)}
                        disabled={deletingId === url._id}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors rounded disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* QR Codes Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayData.map((qr) => (
                  <div
                    key={qr._id}
                    className="bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 p-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
                  >
                    <div className="aspect-square bg-white rounded-lg mb-3 flex items-center justify-center">
                      <QRCodePreview shortCode={qr.shortCode} />
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="font-mono text-sm font-medium text-primary-600 dark:text-primary-400 truncate">
                          /{qr.shortCode}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          {qr.clickCount} {qr.clickCount === 1 ? 'scan' : 'scans'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCopy(qr.shortCode)}
                          className="flex-1 btn-secondary text-xs py-2 flex items-center justify-center gap-1"
                          title="Copy link"
                        >
                          <Copy size={14} />
                          Copy
                        </button>
                        <button
                          onClick={() => handleDownloadQr(qr.shortCode)}
                          className="flex-1 btn-secondary text-xs py-2 flex items-center justify-center gap-1"
                          title="Download QR"
                        >
                          <Download size={14} />
                          Download
                        </button>
                        <button
                          onClick={() => setViewingUrl(qr)}
                          className="btn-secondary text-xs py-2 px-3 flex items-center justify-center"
                          title="View URL"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(qr._id)}
                          disabled={deletingId === qr._id}
                          className="btn-secondary text-xs py-2 px-3 flex items-center justify-center hover:!text-red-600 dark:hover:!text-red-400 disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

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
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setViewingUrl(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Original URL
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Short Code
                </label>
                <p className="text-sm font-mono text-primary-600 dark:text-primary-400">
                  /{viewingUrl.shortCode}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Original URL
                </label>
                <p className="text-sm text-gray-900 dark:text-white break-all">
                  {viewingUrl.originalUrl}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  Stats
                </label>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {viewingUrl.clickCount} {viewingUrl.clickCount === 1 ? 'scan' : 'scans'} · Created {formatDate(viewingUrl.createdAt)}
                </p>
              </div>
            </div>
            <button
              onClick={() => setViewingUrl(null)}
              className="mt-4 w-full btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// QR Code Preview Component
function QRCodePreview({ shortCode }: { shortCode: string }) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const generateQr = async () => {
      try {
        const shortUrl = `${window.location.origin}/${shortCode}`;
        const dataUrl = await QRCode.toDataURL(shortUrl, {
          width: 200,
          margin: 1,
          color: {
            dark: '#1e3a8a',
            light: '#ffffff',
          },
        });
        setQrDataUrl(dataUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    };

    void generateQr();
  }, [shortCode]);

  if (!qrDataUrl) {
    return (
      <div className="w-32 h-32 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <img
      src={qrDataUrl}
      alt={`QR Code for ${shortCode}`}
      className="w-full h-full object-contain p-2"
    />
  );
}
