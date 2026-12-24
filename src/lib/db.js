import { MongoClient } from "mongodb";

// Reuse one client when Next.js hot-reloads in development.
const globalForMongo = globalThis;

// The placeholder URI keeps builds working before real .env values are added.
// Nothing connects until a real MONGODB_URI exists.
const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";

const client =
  globalForMongo.__lifeDropMongoClient ||
  new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    maxPoolSize: 10,
    family: 4,
  });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__lifeDropMongoClient = client;
}

export const db = client.db("life_drop");
export { client };

// Connect during server startup (not during the build step) so Vercel
// functions have an established connection before Better Auth runs queries.
const shouldConnect =
  Boolean(process.env.MONGODB_URI) &&
  process.env.NEXT_PHASE !== "phase-production-build";

if (shouldConnect) {
  try {
    await client.connect();
  } catch (error) {
    console.error("Life Drop MongoDB connection failed:", error.message);
  }
}
