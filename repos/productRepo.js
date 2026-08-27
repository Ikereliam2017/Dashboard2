const state = require("../config/state");
const { readDb, writeDb } = require("../utils/jsonStore");
const Product = require("../models/Product");

function genId() {
  return "p" + Date.now() + Math.floor(Math.random() * 1000);
}

function calcEstado(stock) {
  if (stock <= 0) return "agotado";
  if (stock < 6) return "bajo-stock";
  return "activo";
}

async function findAll() {
  if (state.usingMongo) {
    const docs = await Product.find().sort({ creado: -1 }).lean();
    return docs.map((d) => ({ ...d, id: d._id.toString() }));
  }
  const db = readDb();
  return db.productos;
}

async function findById(id) {
  if (state.usingMongo) {
    const d = await Product.findById(id).lean();
    return d ? { ...d, id: d._id.toString() } : null;
  }
  const db = readDb();
  return db.productos.find((p) => p.id === id) || null;
}

async function create(data) {
  const payload = { ...data, estado: calcEstado(Number(data.stock) || 0) };
  if (state.usingMongo) {
    const d = await Product.create(payload);
    return { ...d.toObject(), id: d._id.toString() };
  }
  const db = readDb();
  const nuevo = { id: genId(), vendidos: 0, creado: new Date().toISOString(), ...payload };
  db.productos.push(nuevo);
  writeDb(db);
  return nuevo;
}

async function update(id, data) {
  const payload = { ...data };
  if (payload.stock !== undefined) payload.estado = calcEstado(Number(payload.stock));
  if (state.usingMongo) {
    const d = await Product.findByIdAndUpdate(id, payload, { new: true }).lean();
    return d ? { ...d, id: d._id.toString() } : null;
  }
  const db = readDb();
  const idx = db.productos.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.productos[idx] = { ...db.productos[idx], ...payload };
  writeDb(db);
  return db.productos[idx];
}

async function remove(id) {
  if (state.usingMongo) {
    await Product.findByIdAndDelete(id);
    return true;
  }
  const db = readDb();
  const before = db.productos.length;
  db.productos = db.productos.filter((p) => p.id !== id);
  writeDb(db);
  return db.productos.length < before;
}

module.exports = { findAll, findById, create, update, remove, calcEstado };
