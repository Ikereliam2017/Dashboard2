const express = require("express");
const saleRepo = require("../repos/saleRepo");

const router = express.Router();

// Ruta publica para que la tienda (public/index.html) pueda seguir
// registrando compras sin necesitar iniciar sesión, igual que antes.
router.post("/publica", async (req, res) => {
  try {
    const venta = await saleRepo.create(req.body);
    res.json({ mensaje: "Compra registrada correctamente", venta });
  } catch (err) {
    res.status(500).json({ mensaje: "Error al registrar la venta.", error: err.message });
  }
});

router.get("/", async (req, res) => {
  const ventas = await saleRepo.findAll();
  res.json(ventas);
});

router.post("/", async (req, res) => {
  try {
    const { cliente, producto, productoId, talla, cantidad, total, estado } = req.body;
    if (!cliente || !producto || total === undefined) {
      return res.status(400).json({ mensaje: "Cliente, producto y total son obligatorios." });
    }
    const nueva = await saleRepo.create({
      cliente, producto, productoId, talla, cantidad: cantidad || 1, total: Number(total), estado: estado || "pendiente"
    });
    res.status(201).json(nueva);
  } catch (err) {
    res.status(500).json({ mensaje: "Error al crear la venta.", error: err.message });
  }
});

router.patch("/:id/estado", async (req, res) => {
  const { estado } = req.body;
  const actualizada = await saleRepo.update(req.params.id, { estado });
  if (!actualizada) return res.status(404).json({ mensaje: "Venta no encontrada." });
  res.json(actualizada);
});

router.delete("/:id", async (req, res) => {
  const ok = await saleRepo.remove(req.params.id);
  if (!ok) return res.status(404).json({ mensaje: "Venta no encontrada." });
  res.json({ mensaje: "Venta eliminada." });
});

module.exports = router;
