require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const connectDB = require("./config/db");
const state = require("./config/state");
const { ensureDb } = require("./utils/jsonStore");

const usersRoutes = require("./routes/users.routes");
const productsRoutes = require("./routes/products.routes");
const salesRoutes = require("./routes/sales.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const notificationsRoutes = require("./routes/notifications.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Carpeta donde queda el frontend ya compilado (npm run build en /frontend
// lo genera automaticamente aqui, ver frontend/vite.config.js -> outDir).
const FRONTEND_DIST = path.join(__dirname, "public", "app");
const frontendExists = fs.existsSync(path.join(FRONTEND_DIST, "index.html"));

app.use(cors());
app.use(express.json());

// Imagenes reales del catalogo (410 productos de Calzados Burche)
app.use("/img", express.static(path.join(__dirname, "public", "img")));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, modo: state.usingMongo ? "MongoDB" : "Archivo JSON local" });
});

app.use("/api/usuarios", usersRoutes);
app.use("/api/productos", productsRoutes);
app.use("/api/ventas", salesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notificaciones", notificationsRoutes);

app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ mensaje: "Ruta no encontrada." });
  }
  next();
});

if (frontendExists) {
  // Sirve el panel (React ya compilado) desde el mismo servidor Node.
  app.use(express.static(FRONTEND_DIST));

  // Cualquier otra ruta (ej. /productos, /ventas al refrescar la pagina)
  // devuelve index.html para que React Router la resuelva del lado del cliente.
  app.get("*", (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.status(200).send(
      "El frontend aun no esta compilado. Ejecuta:\n\n" +
      "  cd frontend && npm install && npm run build\n\n" +
      "y reinicia este servidor (npm start) para ver el panel completo en esta misma URL."
    );
  });
}

async function start() {
  ensureDb(); // crea backend/data/db.json con el catálogo real si no existe
  const { usingMongo } = await connectDB();
  state.usingMongo = usingMongo;

  app.listen(PORT, () => {
    console.log(`🚀 Burche Admin corriendo en http://localhost:${PORT}`);
    console.log(`🗄️  Modo de datos: ${usingMongo ? "MongoDB" : "Archivo JSON (backend/data/db.json)"}`);
    console.log(`🔓 Acceso sin login: todas las rutas son públicas.`);
    console.log(frontendExists
      ? `🖥️  Panel disponible en http://localhost:${PORT}`
      : `⚠️  Frontend no compilado todavia (ver instrucciones en el README).`);
  });
}

start();
