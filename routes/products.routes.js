const express = require("express");
const productRepo = require("../repos/productRepo");

const router = express.Router();
router.get("/", async (req, res) => {
  const productos = await productRepo.findAll();
  res.json(productos);
});

router.get("/:id", async (req, res) => {
  const producto = await productRepo.findById(req.params.id);
  if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado." });
  res.json(producto);
});

router.post("/", async (req, res) => {
  try {
    const { nombre, marca, descripcion, imagen, precioDesde34, precioDesde35, stock } = req.body;
    if (!nombre) return res.status(400).json({ mensaje: "El nombre es obligatorio." });

    const nuevo = await productRepo.create({
      nombre,
      marca: marca || "Otros",
      descripcion: descripcion || "",
      imagen: imagen || "",
      precioDesde34: Number(precioDesde34) || 18,
      precioDesde35: Number(precioDesde35) || 20,
      stock: Number(stock) || 0
    });
    res.status(201).json(nuevo);
  } catch (err) {
    res.status(500).json({ mensaje: "Error al crear producto.", error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const actualizado = await productRepo.update(req.params.id, req.body);
  if (!actualizado) return res.status(404).json({ mensaje: "Producto no encontrado." });
  res.json(actualizado);
});

router.delete("/:id", async (req, res) => {
  const ok = await productRepo.remove(req.params.id);
  if (!ok) return res.status(404).json({ mensaje: "Producto no encontrado." });
  res.json({ mensaje: "Producto eliminado." });
});

module.exports = router;
