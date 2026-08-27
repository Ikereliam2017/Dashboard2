const express = require("express");
const { readDb, writeDb } = require("../utils/jsonStore");

const router = express.Router();
// Las notificaciones siempre viven en el archivo JSON (son efímeras / de UI),
// independientemente de si usuarios/productos/ventas están en Mongo.
router.get("/", (req, res) => {
  const db = readDb();
  res.json(db.notificaciones || []);
});

router.patch("/:id/leida", (req, res) => {
  const db = readDb();
  const noti = (db.notificaciones || []).find((n) => n.id === req.params.id);
  if (!noti) return res.status(404).json({ mensaje: "Notificación no encontrada." });
  noti.leida = true;
  writeDb(db);
  res.json(noti);
});

router.post("/leer-todas", (req, res) => {
  const db = readDb();
  (db.notificaciones || []).forEach((n) => (n.leida = true));
  writeDb(db);
  res.json({ mensaje: "Todas las notificaciones marcadas como leídas." });
});

module.exports = router;
