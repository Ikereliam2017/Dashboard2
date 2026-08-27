const state = require("../config/state");
const { readDb, writeDb } = require("../utils/jsonStore");
const Sale = require("../models/Sale");

function genId() {
  return "v" + Date.now() + Math.floor(Math.random() * 1000);
}

async function findAll() {
  if (state.usingMongo) {
    const docs = await Sale.find().sort({ fecha: -1 }).lean();
    return docs.map((d) => ({ ...d, id: d._id.toString() }));
  }
  const db = readDb();
  return [...db.ventas].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

async function create(data) {
  const payload = { fecha: new Date().toISOString(), estado: "pendiente", ...data };
  if (state.usingMongo) {
    const d = await Sale.create(payload);
    return { ...d.toObject(), id: d._id.toString() };
  }
  const db = readDb();
  const nueva = { id: genId(), ...payload };
  db.ventas.push(nueva);
  writeDb(db);
  return nueva;
}

async function update(id, data) {
  if (state.usingMongo) {
    const d = await Sale.findByIdAndUpdate(id, data, { new: true }).lean();
    return d ? { ...d, id: d._id.toString() } : null;
  }
  const db = readDb();
  const idx = db.ventas.findIndex((v) => v.id === id);
  if (idx === -1) return null;
  db.ventas[idx] = { ...db.ventas[idx], ...data };
  writeDb(db);
  return db.ventas[idx];
}

async function remove(id) {
  if (state.usingMongo) {
    await Sale.findByIdAndDelete(id);
    return true;
  }
  const db = readDb();
  const before = db.ventas.length;
  db.ventas = db.ventas.filter((v) => v.id !== id);
  writeDb(db);
  return db.ventas.length < before;
}

module.exports = { findAll, create, update, remove };
