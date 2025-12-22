const mongoose = require('mongoose');

// Cache koneksi agar tidak reconnect terus di Vercel
let cached = global.mongoose;
if (!cached) { cached = global.mongoose = { conn: null, promise: null }; }

const connectDB = async () => {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4 // Gunakan IPv4
    };

    // Pastikan URI MongoDB benar
    const MONGO_URI = 'mongodb+srv://maverickuniverse405:1m8MIgmKfK2QwBNe@cluster0.il8d4jx.mongodb.net/Rd?appName=Cluster0';
    
    cached.promise = mongoose.connect(MONGO_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }
  
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
};

module.exports = connectDB;
