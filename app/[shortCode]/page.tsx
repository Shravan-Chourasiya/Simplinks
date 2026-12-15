import { redirect } from 'next/navigation';
import connectDB from '@/lib/database';
import Url from '@/models/Url';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PageProps {
  params: Promise<{
    shortCode: string;
  }>;
}

export default async function ShortCodePage({ params }: PageProps) {
  const { shortCode } = await params;

  try {
    // Connect to database
    await connectDB();

    // Find URL by short code
    const url = await Url.findOne({
      shortCode,
      isActive: true
    });

    if (!url) {
      // Log the not-found event
      console.error(JSON.stringify({
        event: 'redirect_not_found',
        shortCode,
        cause: 'routing',
        message: 'Short code not found in database',
      }));
      redirect('/?error=url-not-found');
    }

    // Update click count and last accessed time
    // Get country from headers (Vercel, Cloudflare, or other proxies)
    const headers = await (async () => {
      const { headers: reqHeaders } = await import('next/headers');
      return reqHeaders();
    })();

    const country = headers.get('x-vercel-ip-country') ||
      headers.get('cf-ipcountry') ||
      headers.get('x-country-code') ||
      'Unknown';

    const now = new Date();

    // Update click count, last accessed, and push click entry (keep only last 50)
    await Url.findByIdAndUpdate(url._id, {
      $inc: { clickCount: 1 },
      $set: { lastAccessed: now },
      $push: {
        clicks: {
          $each: [{ country, clickedAt: now }],
          $slice: -50,
        },
      },
    });

    // Redirect to original URL
    redirect(url.originalUrl);

  } catch (error) {
    // Don't log redirect errors as they're expected Next.js behavior
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
      throw error; // Re-throw redirect errors
    }

    // Determine error cause
    const cause = error instanceof Error &&
      (error.message.includes('connection') ||
        error.message.includes('ECONNREFUSED') ||
        error.message.includes('timed out'))
      ? 'database_connection'
      : 'unknown';

    // Log the error with structured data
    console.error(JSON.stringify({
      event: 'redirect_failed',
      shortCode,
      cause,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    }));

    redirect('/?error=redirect-failed');
  }
}
