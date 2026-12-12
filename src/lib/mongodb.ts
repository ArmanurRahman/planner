import { MongoClient } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let productionClientPromise: Promise<MongoClient> | undefined;

async function getMongoClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (process.env.NODE_ENV === "development") {
    global._mongoClientPromise ??= new MongoClient(uri).connect().catch((error: unknown) => {
      global._mongoClientPromise = undefined;
      throw error;
    });
    return global._mongoClientPromise;
  }

  productionClientPromise ??= new MongoClient(uri).connect().catch((error: unknown) => {
    productionClientPromise = undefined;
    throw error;
  });
  return productionClientPromise;
}

export async function getMongoDb() {
  const client = await getMongoClient();
  return client.db(process.env.MONGODB_DB || "ai-study-tracker");
}
