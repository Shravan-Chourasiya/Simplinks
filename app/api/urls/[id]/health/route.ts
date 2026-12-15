import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/database';
import Url from '@/models/Url';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { message: 'Authentication required' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Connect to database
    await connectDB();

    // Find the URL and verify ownership
    const url = await Url.findOne({
      _id: id,
      userId,
      isActive: true,
    });

    if (!url) {
      return NextResponse.json(
        { message: 'URL not found' },
        { status: 404 }
      );
    }

    // Perform health check with timeout
    let healthStatus: 'up' | 'down' = 'down';
    let httpStatus: number | null = null;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(url.originalUrl, {
        method: 'HEAD',
        signal: controller.signal,
        redirect: 'follow',
      });

      clearTimeout(timeoutId);
      
      httpStatus = response.status;
      healthStatus = response.ok ? 'up' : 'down';
    } catch (error) {
      // Timeout or connection error
      healthStatus = 'down';
      console.error('Health check error:', error instanceof Error ? error.message : 'Unknown error');
    }

    const now = new Date();

    // Update health check fields
    const updatedUrl = await Url.findByIdAndUpdate(
      id,
      {
        $set: {
          healthStatus,
          lastHealthCheckAt: now,
          lastHttpStatus: httpStatus,
        },
        $inc: {
          healthChecksTotal: 1,
          ...(healthStatus === 'up' && { healthChecksPassed: 1 }),
        },
      },
      { new: true }
    );

    // Calculate uptime percentage
    const uptime = updatedUrl.healthChecksTotal > 0
      ? (updatedUrl.healthChecksPassed / updatedUrl.healthChecksTotal) * 100
      : 0;

    return NextResponse.json({
      message: 'Health check completed',
      healthStatus: updatedUrl.healthStatus,
      lastHealthCheckAt: updatedUrl.lastHealthCheckAt,
      lastHttpStatus: updatedUrl.lastHttpStatus,
      healthChecksTotal: updatedUrl.healthChecksTotal,
      healthChecksPassed: updatedUrl.healthChecksPassed,
      uptime: Math.round(uptime * 10) / 10, // Round to 1 decimal place
    });

  } catch (error) {
    console.error('Health check endpoint error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
