import mongoose from 'mongoose';

/**
 * Get MongoDB connection URI from environment.
 * Supports MONGO_URI (Atlas) or MONGODB_URI.
 * For local MongoDB, uses 127.0.0.1 to avoid IPv6 (::1) connection issues.
 */
const getConnectionUri = () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri || typeof uri !== 'string') {
    console.error('[DB] No connection string found. Set MONGO_URI or MONGODB_URI in .env');
    process.exit(1);
  }
  // Force IPv4 for local connections to avoid ECONNREFUSED on ::1
  const normalized = uri.replace(/\blocalhost\b/g, '127.0.0.1');
  return normalized;
};

/**
 * Connect to MongoDB. Exits process on failure.
 * Server should only start after this resolves successfully.
 */
const connectDB = async () => {
  const uri = getConnectionUri();
  const isLocal = uri.includes('127.0.0.1') || uri.includes('localhost');

  try {
    const conn = await mongoose.connect(uri, {
      // Recommended options for both local and Atlas
      maxPoolSize: 10,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('[DB] MongoDB connection failed:', error.message);
    if (isLocal) {
      console.error('[DB] For local MongoDB: ensure the service is running (e.g. run "mongod" or start MongoDB from Services).');
    } else {
      console.error('[DB] For Atlas: check MONGO_URI, network, and IP whitelist.');
    }
    process.exit(1);
  }
};

export default connectDB;
