const mongoose = require("mongoose");

const SaleSchema = new mongoose.Schema({
  cliente: { type: String, required: true },
  productoId: { type: String },
  producto: { type: String, required: true },
  talla: { type: Number },
  cantidad: { type: Number, default: 1 },
  total: { type: Number, required: true },
  fecha: { type: Date, default: Date.now },
  estado: { type: String, enum: ["completado", "pendiente", "cancelado"], default: "pendiente" }
});

module.exports = mongoose.model("Sale", SaleSchema);
