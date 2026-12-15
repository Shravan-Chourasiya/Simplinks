'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Download, Copy, Share2, X } from 'lucide-react';
import QRCode from 'qrcode';
import { toast } from 'react-hot-toast';

interface QrCodeProps {
  value: string;
  onClose: () => void;
}

export default function QrCodeComponent({ value, onClose }: QrCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const generateQr = async () => {
      try {
        setLoading(true);
        const dataUrl = await QRCode.toDataURL(value, {
          width: 256,
          margin: 2,
          color: {
            dark: '#1e3a8a', // Royal blue
            light: '#ffffff',
          },
        });
        setQrDataUrl(dataUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
        toast.error('Failed to generate QR code');
      } finally {
        setLoading(false);
      }
    };

    if (value) {
      void generateQr();
    }
  }, [value]);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qr-code-${value.split('/').pop()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('QR code downloaded!');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success('URL copied to clipboard!');
    } catch {
      toast.error('Failed to copy URL');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Share Short URL',
          text: 'Check out this link:',
          url: value,
        });
      } catch (error) {
        // User cancelled share or error occurred
        if (error instanceof Error && error.name !== 'AbortError') {
          // Fallback to copy
          await handleCopy();
        }
      }
    } else {
      // Fallback to copy on devices without Web Share API
      await handleCopy();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 max-w-sm w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
            QR Code
          </h3>
          <button
            onClick={onClose}
            className="text-secondary-400 hover:text-secondary-600 dark:hover:text-gray-300 transition-colors"
            aria-label="Close QR code modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* QR Code */}
        <div className="flex justify-center mb-4 bg-white p-4 rounded-lg">
          {loading ? (
            <div className="w-64 h-64 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : qrDataUrl ? (
            <Image
              src={qrDataUrl}
              alt="QR Code"
              width={256}
              height={256}
              unoptimized
              className="rounded"
            />
          ) : (
            <div className="w-64 h-64 flex items-center justify-center text-secondary-500">
              Failed to generate QR code
            </div>
          )}
        </div>

        {/* URL Display */}
        <div className="mb-4 p-3 bg-secondary-50 dark:bg-gray-700 rounded-lg">
          <p className="text-sm text-secondary-600 dark:text-gray-300 break-all text-center">
            {value}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            disabled={!qrDataUrl}
            className="flex-1 btn-secondary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={16} />
            Download
          </button>
          <button
            onClick={handleCopy}
            className="flex-1 btn-secondary flex items-center justify-center gap-2"
          >
            <Copy size={16} />
            Copy URL
          </button>
          <button
            onClick={handleShare}
            className="flex-1 btn-secondary flex items-center justify-center gap-2"
          >
            <Share2 size={16} />
            Share
          </button>
        </div>
      </div>
    </div>
  );
}
