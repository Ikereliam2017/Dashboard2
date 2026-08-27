const express = require("express");
const bcrypt = require("bcryptjs");
const userRepo = require("../repos/userRepo");

const router = express.Router();
router.get("/", async (req, res) => {
  const usuarios = await userRepo.findAll();
  res.json(usuarios.map(({ password, ...u }) => u));
});

router.post("/", async (req, res) => {
  try {
    const { nombre, correo, password, rol, foto } = req.body;
    if (!nombre || !correo || !password) {
      return res.status(400).json({ mensaje: "Nombre, correo y contraseña son obligatorios." });
    }
    const existente = await userRepo.findByEmail(correo);
    if (existente) return res.status(409).json({ mensaje: "Ya existe un usuario con ese correo." });

    const hash = await bcrypt.hash(password, 10);
    const nuevo = await userRepo.create({
      nombre, correo, password: hash, rol: rol || "vendedor", estado: "activo", foto: foto || ""
    });
    const { password: _p, ...safe } = nuevo;
    res.status(201).json(safe);
  } catch (err) {
    res.status(500).json({ mensaje: "Error al crear usuario.", error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    } else {
      delete data.password;
    }
    const actualizado = await userRepo.update(req.params.id, data);
    if (!actualizado) return res.status(404).json({ mensaje: "Usuario no encontrado." });
    const { password: _p, ...safe } = actualizado;
    res.json(safe);
  } catch (err) {
    res.status(500).json({ mensaje: "Error al actualizar usuario.", error: err.message });
  }
});

router.patch("/:id/estado", async (req, res) => {
  const { estado } = req.body;
  const actualizado = await userRepo.update(req.params.id, { estado });
  if (!actualizado) return res.status(404).json({ mensaje: "Usuario no encontrado." });
  const { password: _p, ...safe } = actualizado;
  res.json(safe);
});

router.delete("/:id", async (req, res) => {
  const ok = await userRepo.remove(req.params.id);
  if (!ok) return res.status(404).json({ mensaje: "Usuario no encontrado." });
  res.json({ mensaje: "Usuario eliminado." });
});

module.exports = router;
