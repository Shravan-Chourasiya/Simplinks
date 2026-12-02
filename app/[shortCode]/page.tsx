import { redirect } from 'next/navigation';
import connectDB from '@/lib/database';
import Url from '@/models/Url';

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
      // If the URL doesn't exist, redirect to home with error
      redirect('/?error=url-not-found');
    }

    // Update click count and last accessed time
    await Url.findByIdAndUpdate(url._id, {
      $inc: { clickCount: 1 },
      lastAccessed: new Date(),
    });

    // Redirect to original URL
    redirect(url.originalUrl);

  } catch (error) {
    console.error('Error redirecting:', error);
    
    // Don't throw the redirect error as it's expected
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
      throw error; // Re-throw redirect errors
    }
    
    redirect('/?error=redirect-failed');
  }
} 