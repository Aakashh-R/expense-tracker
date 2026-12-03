import mongoose from "mongoose";

// Throws on failure so server.js can refuse to start Express.
const connectDb = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGO_URL; // MONGO_URL = old name, fallback only
  if (!uri) {
    throw new Error("MONGO_URI is not defined in .env");
  }
  const conn = await mongoose.connect(uri);
  console.log(`DB connected: ${conn.connection.host}`);
  return conn;
};

export default connectDb;