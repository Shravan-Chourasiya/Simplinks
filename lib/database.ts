import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

type MongooseCache = {
	conn: typeof mongoose | null;
	promise: Promise<typeof mongoose> | null;
};

declare global {
	var mongoose: MongooseCache | undefined;
}

if (!global.mongoose) {
	global.mongoose = { conn: null, promise: null };
}
const cached = global.mongoose;

async function connectDB() {
	// Check if MONGODB_URI is defined at runtime
	if (!MONGODB_URI) {
		throw new Error(
			"Please define the MONGODB_URI environment variable inside .env.local",
		);
	}

	// Check if the existing connection is still alive
	if (cached.conn && mongoose.connection.readyState === 1) {
		return cached.conn;
	}

	// Reset cached connection if it's dead
	if (cached.conn && mongoose.connection.readyState !== 1) {
		cached.conn = null;
		cached.promise = null;
	}

	if (!cached.promise) {
		const opts = {
			bufferCommands: false,
			dbName: "SimpLinks",
			maxPoolSize: 10,
			serverSelectionTimeoutMS: 5000,
			socketTimeoutMS: 45000,
		};

		cached.promise = mongoose
			.connect(MONGODB_URI, opts)
			.then((mongoose) => {
				console.log("Connected to MongoDB successfully");
				return mongoose;
			})
			.catch((error) => {
				console.error("MongoDB connection error:", error);
				throw error;
			});
	}

	try {
		cached.conn = await cached.promise;
	} catch (e) {
		cached.promise = null;
		throw e;
	}

	return cached.conn;
}

export default connectDB;
