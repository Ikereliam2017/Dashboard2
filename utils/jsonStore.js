// ─────────────────────────────────────────────────────────────
// Almacenamiento simple basado en un archivo JSON.
// Sirve como base de datos "de verdad" (persiste en disco) sin
// necesitar instalar ni configurar MongoDB. Si mas adelante se
// define MONGODB_URI en el .env, config/db.js conectara a Mongo
// y este archivo deja de usarse (ver models/ para los schemas).
// ─────────────────────────────────────────────────────────────
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");

const DB_PATH = path.join(__dirname, "..", "data", "db.json");
const USERS_SEED_PATH = path.join(__dirname, "..", "data", "usuarios.seed.json");
const PRODUCTS_SEED_PATH = path.join(__dirname, "..", "data", "productos.seed.json");
const SALES_SEED_PATH = path.join(__dirname, "..", "data", "ventas.seed.json");

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    let usuarios = fs.existsSync(USERS_SEED_PATH)
      ? JSON.parse(fs.readFileSync(USERS_SEED_PATH, "utf8"))
      : [];

    // Convertir password_plain -> password (hash) solo en la primera carga
    usuarios = usuarios.map((u) => {
      const { password_plain, ...rest } = u;
      return {
        ...rest,
        password: bcrypt.hashSync(password_plain || "changeme123", 10)
      };
    });
    const productos = fs.existsSync(PRODUCTS_SEED_PATH)
      ? JSON.parse(fs.readFileSync(PRODUCTS_SEED_PATH, "utf8"))
      : [];
    const ventas = fs.existsSync(SALES_SEED_PATH)
      ? JSON.parse(fs.readFileSync(SALES_SEED_PATH, "utf8"))
      : [];

    const initial = {
      usuarios,
      productos,
      ventas,
      notificaciones: [
        {
          id: "n1",
          tipo: "venta",
          mensaje: "Nueva venta registrada",
          leida: false,
          fecha: new Date().toISOString()
        },
        {
          id: "n2",
          tipo: "stock",
          mensaje: "Hay productos con poco stock",
          leida: false,
          fecha: new Date().toISOString()
        }
      ]
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { readDb, writeDb, ensureDb, DB_PATH };
