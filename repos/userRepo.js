const state = require("../config/state");
const { readDb, writeDb } = require("../utils/jsonStore");
const User = require("../models/User");

function genId() {
  return "u" + Date.now() + Math.floor(Math.random() * 1000);
}

async function findAll() {
  if (state.usingMongo) {
    const docs = await User.find().sort({ creado: -1 }).lean();
    return docs.map((d) => ({ ...d, id: d._id.toString() }));
  }
  const db = readDb();
  return db.usuarios;
}

async function findByEmail(correo) {
  if (state.usingMongo) {
    const d = await User.findOne({ correo }).lean();
    return d ? { ...d, id: d._id.toString() } : null;
  }
  const db = readDb();
  return db.usuarios.find((u) => u.correo === correo) || null;
}

async function findById(id) {
  if (state.usingMongo) {
    const d = await User.findById(id).lean();
    return d ? { ...d, id: d._id.toString() } : null;
  }
  const db = readDb();
  return db.usuarios.find((u) => u.id === id) || null;
}

async function create(data) {
  if (state.usingMongo) {
    const d = await User.create(data);
    return { ...d.toObject(), id: d._id.toString() };
  }
  const db = readDb();
  const nuevo = { id: genId(), creado: new Date().toISOString(), ultimoAcceso: null, ...data };
  db.usuarios.push(nuevo);
  writeDb(db);
  return nuevo;
}

async function update(id, data) {
  if (state.usingMongo) {
    const d = await User.findByIdAndUpdate(id, data, { new: true }).lean();
    return d ? { ...d, id: d._id.toString() } : null;
  }
  const db = readDb();
  const idx = db.usuarios.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  db.usuarios[idx] = { ...db.usuarios[idx], ...data };
  writeDb(db);
  return db.usuarios[idx];
}

async function remove(id) {
  if (state.usingMongo) {
    await User.findByIdAndDelete(id);
    return true;
  }
  const db = readDb();
  const before = db.usuarios.length;
  db.usuarios = db.usuarios.filter((u) => u.id !== id);
  writeDb(db);
  return db.usuarios.length < before;
}

module.exports = { findAll, findByEmail, findById, create, update, remove };
