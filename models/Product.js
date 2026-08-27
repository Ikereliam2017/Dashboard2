const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  marca: { type: String, default: "Otros" },
  descripcion: { type: String, default: "" },
  imagen: { type: String, default: "" },
  precioDesde34: { type: Number, default: 18 },
  precioDesde35: { type: Number, default: 20 },
  stock: { type: Number, default: 0 },
  vendidos: { type: Number, default: 0 },
  estado: { type: String, enum: ["activo", "bajo-stock", "agotado"], default: "activo" }
}, { timestamps: { createdAt: "creado", updatedAt: "actualizado" } });

module.exports = mongoose.model("Product", ProductSchema);
