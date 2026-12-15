import mongoose, { Schema, Document } from "mongoose";

export interface IUrl extends Document {
	originalUrl: string;
	shortCode: string;
	userId?: string;
	clickCount: number;
	createdAt: Date;
	lastAccessed?: Date;
	isActive: boolean;
	isQrCode?: boolean;
	clicks: Array<{
		country: string;
		clickedAt: Date;
	}>;
	healthStatus: "unknown" | "up" | "down";
	lastHealthCheckAt?: Date;
	lastHttpStatus?: number;
	healthChecksTotal: number;
	healthChecksPassed: number;
}

const UrlSchema: Schema = new Schema({
	originalUrl: {
		type: String,
		required: true,
		trim: true,
	},
	shortCode: {
		type: String,
		required: true,
		unique: true,
		trim: true,
		minlength: 1,
	},
	userId: {
		type: String,
		required: false,
		index: true,
	},
	clickCount: {
		type: Number,
		default: 0,
	},
	createdAt: {
		type: Date,
		default: Date.now,
	},
	lastAccessed: {
		type: Date,
		default: null,
	},
	isActive: {
		type: Boolean,
		default: true,
	},
	isQrCode: {
		type: Boolean,
		default: false,
	},
	clicks: {
		type: [
			{
				country: {
					type: String,
					default: "Unknown",
				},
				clickedAt: {
					type: Date,
					required: true,
				},
			},
		],
		default: [],
	},
	healthStatus: {
		type: String,
		enum: ["unknown", "up", "down"],
		default: "unknown",
	},
	lastHealthCheckAt: {
		type: Date,
		default: null,
	},
	lastHttpStatus: {
		type: Number,
		default: null,
	},
	healthChecksTotal: {
		type: Number,
		default: 0,
	},
	healthChecksPassed: {
		type: Number,
		default: 0,
	},
});

// Create indexes for better performance (removed duplicate shortCode index)
UrlSchema.index({ userId: 1, createdAt: -1 });
UrlSchema.index({ createdAt: -1 });

export default mongoose.models.Url || mongoose.model<IUrl>("Url", UrlSchema);
