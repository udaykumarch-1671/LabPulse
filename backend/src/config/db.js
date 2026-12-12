import dns from 'dns';
import mongoose from 'mongoose';

dns.setDefaultResultOrder('ipv4first');

/**
 * Connect strictly and exclusively to the configured MONGODB_URI.
 * No local or in-memory database fallback is permitted.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is required');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    family: 4,
  });

  console.log(
    `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`
  );
  return { mode: 'mongodb', uri };
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
