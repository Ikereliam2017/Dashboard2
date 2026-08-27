const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  correo: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  rol: { type: String, enum: ["administrador", "vendedor"], default: "vendedor" },
  estado: { type: String, enum: ["activo", "inactivo"], default: "activo" },
  foto: { type: String, default: "" },
  ultimoAcceso: { type: Date, default: null }
}, { timestamps: { createdAt: "creado", updatedAt: "actualizado" } });

module.exports = mongoose.model("User", UserSchema);
