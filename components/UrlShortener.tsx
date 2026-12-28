'use client';

import { useEffect, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Link as LinkIcon, Copy, ExternalLink, Check, QrCode } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { copyToClipboard, urlSchema } from '@/lib/utils';
import QrCodeComponent from './QrCode';

interface ShortenedUrl {
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
}

export default function UrlShortener() {
  const { isSignedIn, isLoaded } = useUser();
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [origin, setOrigin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [shortenedUrl, setShortenedUrl] = useState<ShortenedUrl | null>(null);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [formError, setFormError] = useState('');
  const submissionInProgress = useRef(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const createUrl = async (asQrCode: boolean) => {
    if (submissionInProgress.current) return;
    setFormError('');

    if (!asQrCode && !customCode.trim()) {
      setFormError('Enter an alias to create a short link.');
      document.getElementById('customCode')?.focus();
      return;
    }

    const parsedUrl = urlSchema.safeParse({ url });
    if (!parsedUrl.success) {
      const message = parsedUrl.error.issues[0]?.message ?? 'Enter a valid http or https URL.';
      setFormError(message);
      document.getElementById('url')?.focus();
      return;
    }

    const setPending = asQrCode ? setIsGeneratingQr : setIsLoading;
    submissionInProgress.current = true;
    setPending(true);
    try {
      const response = await fetch('/api/urls/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalUrl: parsedUrl.data.url,
          shortCode: customCode.trim() || undefined,
          isQrCode: asQrCode,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || (asQrCode ? 'Could not create the QR code.' : 'Could not shorten this URL.'));
      }

      const result = {
        originalUrl: parsedUrl.data.url,
        shortCode: data.shortCode,
        shortUrl: data.shortUrl,
      };
      setShortenedUrl(result);
      setUrl('');
      setCustomCode('');
      setCopied(false);
      if (asQrCode) setShowQr(true);
      toast.success(asQrCode ? 'QR code created.' : 'Short link created.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
      setFormError(message);
      toast.error(message);
    } finally {
      submissionInProgress.current = false;
      setPending(false);
    }
  };

  const handleCopy = async () => {
    if (!shortenedUrl) return;
    const success = await copyToClipboard(shortenedUrl.shortUrl);
    if (success) {
      setCopied(true);
      toast.success('Short link copied.');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Could not copy the link. Select and copy it instead.');
    }
  };

  const busy = isLoading || isGeneratingQr;

  return (
    <section id="shortener-form" className="shortener-panel" aria-label="Create a short link or QR code">
      <div className="shortener-heading">
        <h2>Make a link</h2>
        <p>Paste a destination to get started.</p>
      </div>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void createUrl(false);
        }}
        aria-busy={busy}
      >
        <div className="form-field">
          <label htmlFor="url" className="field-label">Destination URL</label>
          <input
            type="url"
            id="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://your-site.com/a-long-page"
            className="input-field"
            autoComplete="url"
            required
            disabled={busy}
            aria-describedby="url-hint"
          />
          <p id="url-hint" className="field-hint">Use a complete http:// or https:// address.</p>
        </div>

        <div className="form-field">
          <label htmlFor="customCode" className="field-label">
            Custom alias <span className="field-required">Required for short links</span>
          </label>
          <div className="alias-input-wrap">
            {origin && <span className="alias-prefix" aria-hidden="true">{origin}/</span>}
            <input
              type="text"
              id="customCode"
              value={customCode}
              onChange={(event) => setCustomCode(event.target.value)}
              placeholder="your-alias"
              className="input-field alias-input"
              autoComplete="off"
              disabled={busy}
              aria-describedby="alias-hint"
            />
          </div>
          <p id="alias-hint" className="field-hint">
            Letters, numbers, underscores, and hyphens. Leave blank for QR-only creation.
          </p>
          {customCode.trim() && origin && (
            <p id="alias-preview" className="alias-preview">
              Preview: <span>{origin}/{customCode.trim()}</span>
            </p>
          )}
        </div>

        {formError && <p className="form-error" role="alert">{formError}</p>}

        <div className="shortener-actions">
          <button type="submit" disabled={busy || !url.trim()} className="btn-primary">
            <LinkIcon size={17} aria-hidden="true" />
            {isLoading ? 'Shortening…' : 'Shorten URL'}
          </button>
          <button
            type="button"
            onClick={() => void createUrl(true)}
            disabled={busy || !url.trim()}
            className="btn-secondary"
          >
            <QrCode size={17} aria-hidden="true" />
            {isGeneratingQr ? 'Creating QR…' : 'Generate QR code'}
          </button>
        </div>
      </form>

      {isLoaded && !isSignedIn && (
        <p className="guest-note">
          Links can be created without an account. Sign in to save and manage your link history.
        </p>
      )}

      {shortenedUrl && (
        <section className="result-panel" aria-labelledby="result-heading" aria-live="polite">
          <h3 id="result-heading">Your link is ready</h3>
          <p className="result-destination" title={shortenedUrl.originalUrl}>
            Destination: {shortenedUrl.originalUrl}
          </p>
          <div className="result-url-row">
            <a href={shortenedUrl.shortUrl} target="_blank" rel="noopener noreferrer">
              {shortenedUrl.shortUrl}
            </a>
            <button type="button" className="icon-button" onClick={() => void handleCopy()} aria-label="Copy short link">
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            </button>
          </div>
          <div className="result-actions">
            <a href={shortenedUrl.shortUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              <ExternalLink size={16} aria-hidden="true" /> Open link
            </a>
            <button type="button" className="btn-secondary" onClick={() => setShowQr(true)}>
              <QrCode size={16} aria-hidden="true" /> View QR code
            </button>
            <button type="button" className="btn-primary" onClick={() => void handleCopy()}>
              <Copy size={16} aria-hidden="true" /> {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
        </section>
      )}

      {showQr && shortenedUrl && (
        <QrCodeComponent value={shortenedUrl.shortUrl} onClose={() => setShowQr(false)} />
      )}
    </section>
  );
}
