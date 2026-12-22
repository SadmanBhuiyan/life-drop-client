import { MongoClient } from "mongodb";

// Reuse one client when Next.js hot-reloads in development.
const globalForMongo = globalThis;

// The placeholder URI keeps builds working before real .env values are added.
// Nothing connects until a database query actually runs.
const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";

const client =
  globalForMongo.__lifeDropMongoClient || new MongoClient(uri);

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__lifeDropMongoClient = client;
}

export const db = client.db("life_drop");
export { client };
