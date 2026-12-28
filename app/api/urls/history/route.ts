import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import connectDB from "@/lib/database";
import Url from "@/models/Url";

export async function GET(request: NextRequest) {
	try {
		const { userId } = await auth();

		if (!userId) {
			return NextResponse.json(
				{ message: "Authentication required" },
				{ status: 401 },
			);
		}

		const { searchParams } = new URL(request.url);
		const page = parseInt(searchParams.get("page") || "1");
		const limit = parseInt(searchParams.get("limit") || "10");
		const requestedSortBy = searchParams.get("sortBy");
		const sortBy =
			requestedSortBy === "clickCount" ? "clickCount" : "createdAt";
		const sortOrder = searchParams.get("sortOrder") || "desc";
		const search = searchParams.get("search") || "";
		const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		const isQrCode = searchParams.get("isQrCode");

		// Validate parameters
		if (page < 1 || limit < 1 || limit > 100) {
			return NextResponse.json(
				{ message: "Invalid pagination parameters" },
				{ status: 400 },
			);
		}

		// Connect to database
		await connectDB();

		// Build query
		const query = {
			userId,
			isActive: true,
			...(isQrCode === "true"
				? { isQrCode: true }
				: isQrCode === "false"
					? { isQrCode: { $ne: true } }
					: {}),
			...(search
				? {
						$or: [
							{ originalUrl: { $regex: escapedSearch, $options: "i" } },
							{ shortCode: { $regex: escapedSearch, $options: "i" } },
						],
					}
				: {}),
		};

		// Build sort object
		const sort: Record<string, 1 | -1> = {};
		sort[sortBy] = sortOrder === "asc" ? 1 : -1;

		// Calculate skip value for pagination
		const skip = (page - 1) * limit;

		// Execute queries
		const [urls, total, [analytics]] = await Promise.all([
			Url.find(query)
				.sort(sort)
				.skip(skip)
				.limit(limit)
				.select("originalUrl shortCode clickCount createdAt lastAccessed isQrCode clicks healthStatus lastHealthCheckAt lastHttpStatus healthChecksTotal healthChecksPassed")
				.lean(),
			Url.countDocuments(query),
			Url.aggregate<{
				summary: {
					totalLinks: number;
					totalQrCodes: number;
					totalClicks: number;
				}[];
				topLink: {
					originalUrl: string;
					shortCode: string;
					clickCount: number;
				}[];
			}>([
				{ $match: { userId, isActive: true } },
				{
					$facet: {
						summary: [
							{
								$group: {
									_id: null,
									totalLinks: {
										$sum: {
											$cond: [{ $ne: ["$isQrCode", true] }, 1, 0],
										},
									},
									totalQrCodes: {
										$sum: {
											$cond: [{ $eq: ["$isQrCode", true] }, 1, 0],
										},
									},
									totalClicks: { $sum: { $ifNull: ["$clickCount", 0] } },
								},
							},
						],
						topLink: [
							{ $sort: { clickCount: -1, createdAt: -1 } },
							{ $limit: 1 },
							{
								$project: {
									_id: 0,
									originalUrl: 1,
									shortCode: 1,
									clickCount: 1,
								},
							},
						],
					},
				},
			]),
		]);

		return NextResponse.json({
			urls,
			stats: {
				totalLinks: analytics?.summary[0]?.totalLinks ?? 0,
				totalQrCodes: analytics?.summary[0]?.totalQrCodes ?? 0,
				totalClicks: analytics?.summary[0]?.totalClicks ?? 0,
				topLink: analytics?.topLink[0] ?? null,
			},
			total,
			page,
			limit,
			totalPages: Math.ceil(total / limit),
		});
	} catch (error) {
		console.error("Error fetching URL history:", error);
		return NextResponse.json(
			{ message: "Internal server error" },
			{ status: 500 },
		);
	}
}

