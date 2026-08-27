const mongoose = require("mongoose");

// Si hay MONGODB_URI en el .env, nos conectamos a MongoDB.
// Si no, la app sigue funcionando perfectamente usando el
// almacenamiento en archivo JSON (backend/utils/jsonStore.js).
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log("ℹ️  MONGODB_URI no definido: usando almacenamiento en archivo JSON (backend/data/db.json).");
    return { usingMongo: false };
  }

  try {
    await mongoose.connect(uri);
    console.log("✅ Conectado a MongoDB");
    return { usingMongo: true };
  } catch (err) {
    console.error("❌ No se pudo conectar a MongoDB, se usara el archivo JSON local en su lugar:", err.message);
    return { usingMongo: false };
  }
}

module.exports = connectDB;
