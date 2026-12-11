const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  let uri = process.env.MONGO_URI;

  try {
    if (!uri || uri === 'your_mongodb_cluster_uri_here') {
      console.log('No MONGO_URI provided. Starting in-memory MongoDB...');
      mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`Primary MongoDB Atlas Connection Warning: ${error.message}`);
    console.log('Falling back to local in-memory MongoDB instance to ensure 100% server uptime...');
    
    try {
      if (!mongoServer) {
        mongoServer = await MongoMemoryServer.create();
      }
      const fallbackUri = mongoServer.getUri();
      const fallbackConn = await mongoose.connect(fallbackUri);
      console.log(`Fallback in-memory MongoDB connected: ${fallbackConn.connection.host}`);
      return fallbackConn;
    } catch (fallbackError) {
      console.error(`Fatal DB error: ${fallbackError.message}`);
      throw error;
    }
  }
};

module.exports = connectDB;
