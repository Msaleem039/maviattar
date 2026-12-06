import mongoose from "mongoose";

const cache = globalThis;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const error = new Error("MONGODB_URI is not set");
    error.code = "db_unconfigured";
    throw error;
  }
  if (cache.__maviattarConn && mongoose.connection.readyState === 1) return cache.__maviattarConn;
  if (!cache.__maviattarPromise) {
    mongoose.set("bufferCommands", false);
    cache.__maviattarPromise = mongoose
      .connect(uri, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 20000,
      })
      .then((connection) => {
        cache.__maviattarConn = connection;
        return connection;
      })
      .catch((error) => {
        cache.__maviattarPromise = null;
        throw error;
      });
  }
  return cache.__maviattarPromise;
}

export async function ensureDb() {
  await connectDB();
  if (cache.__maviattarBootstrapped) return;
  if (!cache.__maviattarBootstrap) {
    cache.__maviattarBootstrap = import("../services/store.js")
      .then(({ bootstrap }) => bootstrap())
      .then(() => {
        cache.__maviattarBootstrapped = true;
      })
      .catch((error) => {
        cache.__maviattarBootstrap = null;
        throw error;
      });
  }
  await cache.__maviattarBootstrap;
}
