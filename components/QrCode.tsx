'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Download, Copy, Share2, X } from 'lucide-react';
import QRCode from 'qrcode';
import { toast } from 'react-hot-toast';
import { copyToClipboard } from '@/lib/utils';

interface QrCodeProps {
  value: string;
  onClose: () => void;
}

export default function QrCodeComponent({ value, onClose }: QrCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const dialog = document.getElementById('qr-dialog');
    document.body.style.overflow = 'hidden';
    dialog?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const generateQr = async () => {
      try {
        setLoading(true);
        const dataUrl = await QRCode.toDataURL(value, {
          width: 256,
          margin: 2,
          color: {
            dark: '#142829',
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
    const success = await copyToClipboard(value);
    if (success) toast.success('URL copied to clipboard.');
    else toast.error('Could not copy the URL.');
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
      className="dialog-backdrop"
      onClick={onClose}
    >
      <div
        id="qr-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-dialog-title"
        tabIndex={-1}
        className="dialog-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 id="qr-dialog-title" className="dialog-title">
            QR Code
          </h2>
          <button
            onClick={onClose}
            className="icon-button"
            aria-label="Close QR code modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* QR Code */}
        <div className="qr-image-wrap">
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
              className="qr-image"
            />
          ) : (
            <div className="qr-error">
              Failed to generate QR code
            </div>
          )}
        </div>

        {/* URL Display */}
        <div className="qr-url">
          <p>
            {value}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="qr-actions">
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
