import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/database";
import Url from "@/models/Url";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ shortCode: string }> },
) {
	try {
		const { shortCode } = await params;

		if (!shortCode) {
			return NextResponse.json(
				{ message: "Short code is required" },
				{ status: 400 },
			);
		}

		// Connect to database
		await connectDB();

		// Find URL by short code
		const url = await Url.findOne({
			shortCode,
			isActive: true,
		});

		if (!url) {
			console.error(
				JSON.stringify({
					event: "redirect_not_found",
					shortCode,
					cause: "routing",
					message: "Short code not found in database",
				}),
			);
			return NextResponse.json({ message: "URL not found" }, { status: 404 });
		}

		// Get country from headers (Vercel, Cloudflare, or other proxies)
		const country =
			request.headers.get("x-vercel-ip-country") ||
			request.headers.get("cf-ipcountry") ||
			request.headers.get("x-country-code") ||
			"Unknown";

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

		// Check if this is an API request or direct page visit
		const acceptHeader = request.headers.get("accept");
		const isApiRequest = acceptHeader?.includes("application/json");

		if (isApiRequest) {
			// Return JSON response for API calls
			return NextResponse.json({
				originalUrl: url.originalUrl,
				shortCode: url.shortCode,
				redirectUrl: url.originalUrl,
			});
		} else {
			// Redirect directly for browser requests
			return NextResponse.redirect(url.originalUrl);
		}
	} catch (error) {
		// Determine error cause
		const cause =
			error instanceof Error &&
			(error.message.includes("connection") ||
				error.message.includes("ECONNREFUSED") ||
				error.message.includes("timed out"))
				? "database_connection"
				: "unknown";

		console.error(
			JSON.stringify({
				event: "redirect_failed",
				shortCode: (await params).shortCode,
				cause,
				message: error instanceof Error ? error.message : "Unknown error",
				stack: error instanceof Error ? error.stack : undefined,
			}),
		);

		return NextResponse.json(
			{ message: "Internal server error" },
			{ status: 500 },
		);
	}
}
