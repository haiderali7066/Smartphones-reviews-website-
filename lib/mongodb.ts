import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __nexarenaMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__nexarenaMongoose ?? {
  conn: null,
  promise: null,
};

globalThis.__nexarenaMongoose = cached;

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export interface DbAttemptResult {
  ok: boolean;
  code?: 'NOT_CONFIGURED' | 'CONNECTION_FAILED';
  error?: string;
}

export async function tryConnectDB(): Promise<DbAttemptResult> {
  if (!isMongoConfigured()) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      error:
        'MONGODB_URI is not configured. Set MONGODB_URI in environment secrets to enable persistent storage.',
    };
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return { ok: true };
  }

  // Clear stale disconnected state before attempting a fresh connection
  if (
    cached.conn &&
    mongoose.connection.readyState !== 1 &&
    mongoose.connection.readyState !== 2
  ) {
    cached.conn = null;
    cached.promise = null;
  }

  try {
    if (!cached.promise) {
      cached.promise = mongoose.connect(process.env.MONGODB_URI!.trim(), {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      });
    }
    cached.conn = await cached.promise;
    return { ok: true };
  } catch (err) {
    cached.promise = null;
    cached.conn = null;
    const message = err instanceof Error ? err.message : 'Unable to connect to MongoDB.';
    return {
      ok: false,
      code: 'CONNECTION_FAILED',
      error: `MongoDB connection failed: ${message}`,
    };
  }
}

export class DatabaseUnavailableError extends Error {
  status: number;
  code: 'NOT_CONFIGURED' | 'CONNECTION_FAILED';

  constructor(message: string, code: 'NOT_CONFIGURED' | 'CONNECTION_FAILED') {
    super(message);
    this.name = 'DatabaseUnavailableError';
    this.status = 503;
    this.code = code;
  }
}

export async function requireDB(): Promise<typeof mongoose> {
  const attempt = await tryConnectDB();
  if (!attempt.ok || !cached.conn) {
    throw new DatabaseUnavailableError(
      attempt.error || 'Database unavailable.',
      attempt.code || 'CONNECTION_FAILED'
    );
  }
  return cached.conn;
}
