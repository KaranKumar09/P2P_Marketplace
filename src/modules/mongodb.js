import { MongoClient, ServerApiVersion } from "mongodb";

const MongoDBConfig = {
  serverApi: ServerApiVersion.v1,
  serverSelectionTimeoutMS: 10000, // 10 seconds
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  minPoolSize: 1,
  retryWrites: true,
  retryReads: true,
  family: 4, // Force IPv4 to avoid IPv6 issues
};

let client = null;
let db = null;
let connectionPromise = null;
let lastConnectionAttempt = 0;
const RECONNECT_INTERVAL = 5000; // 5 seconds between reconnection attempts

async function createConnection() {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL is not defined in environment variables");
    }

    console.log("[MongoDB] Initiating connection...");
    const newClient = new MongoClient(process.env.MONGODB_URL, MongoDBConfig);
    await newClient.connect();
    
    const newDb = newClient.db(process.env.MONGODB_NAME || "sellandbuy");
    
    // Test the connection
    await newDb.admin().ping();
    
    console.log("[MongoDB] ✓ Connection successful!");
    
    client = newClient;
    db = newDb;
    connectionPromise = null;
    
    return { client, db, error: null };
  } catch (error) {
    console.error("[MongoDB] ✗ Connection failed:", error.message);
    
    // Clean up on failure
    client = null;
    db = null;
    connectionPromise = null;
    
    return {
      client: null,
      db: null,
      error: `MongoDB connection failed: ${error.message}`
    };
  }
}

export default async function ConnectToDatabase() {
  // If we have a valid connection, return it
  if (client && db) {
    try {
      // Quickly test if connection is alive
      await db.admin().ping();
      return { client, db, error: null };
    } catch (error) {
      console.log("[MongoDB] Connection lost, reconnecting...");
      client = null;
      db = null;
    }
  }

  // Prevent multiple simultaneous connection attempts
  if (connectionPromise) {
    return connectionPromise;
  }

  // Throttle reconnection attempts
  const now = Date.now();
  if (lastConnectionAttempt && (now - lastConnectionAttempt < RECONNECT_INTERVAL)) {
    return {
      client: null,
      db: null,
      error: "Connection throttled. Please try again in a few seconds."
    };
  }

  lastConnectionAttempt = now;
  connectionPromise = createConnection();
  
  return connectionPromise;
}

export function getConnectionStatus() {
  return {
    isConnected: !!(client && db),
    lastAttempt: lastConnectionAttempt
  };
}

export async function testConnection() {
  try {
    const { db, error } = await ConnectToDatabase();
    if (error) return { success: false, message: error };

    if (!db) return { success: false, message: "Database not initialized" };

    await db.admin().ping();
    return { success: true, message: "MongoDB connection healthy" };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// Graceful shutdown
export async function closeConnection() {
  if (client) {
    try {
      await client.close();
      console.log("[MongoDB] Connection closed gracefully");
    } catch (error) {
      console.error("[MongoDB] Error closing connection:", error);
    } finally {
      client = null;
      db = null;
    }
  }
}

// Handle process termination
if (typeof process !== 'undefined') {
  process.on('SIGINT', closeConnection);
  process.on('SIGTERM', closeConnection);
}