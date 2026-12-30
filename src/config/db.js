const mongoose = require('mongoose');

let connection = null;

// Everyone shares one attempt. A failed attempt is forgotten, so the next call tries again.
const connectDB = () => {
  if (!connection) {
    connection = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
      .then((conn) => {
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        connection = null;
        console.error(`❌ MongoDB connection error: ${error.message}`);
        throw error;
      });
  }
  return connection;
};

module.exports = connectDB;
