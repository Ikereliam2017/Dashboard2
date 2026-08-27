const express = require("express");
const productRepo = require("../repos/productRepo");
const saleRepo = require("../repos/saleRepo");
const userRepo = require("../repos/userRepo");

const router = express.Router();
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

router.get("/resumen", async (req, res) => {
  const [productos, ventas, usuarios] = await Promise.all([
    productRepo.findAll(),
    saleRepo.findAll(),
    userRepo.findAll()
  ]);

  const ventasCompletadas = ventas.filter((v) => v.estado === "completado");
  const totalVentas = ventasCompletadas.reduce((acc, v) => acc + Number(v.total || 0), 0);
  const ganancias = totalVentas * 0.4; // margen estimado, ajustable

  // Ventas por mes (ultimos 12 meses)
  const hoy = new Date();
  const ventasPorMes = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - (11 - i), 1);
    return { mes: MESES[d.getMonth()], anio: d.getFullYear(), total: 0 };
  });
  ventasCompletadas.forEach((v) => {
    const f = new Date(v.fecha);
    const bucket = ventasPorMes.find((b) => b.mes === MESES[f.getMonth()] && b.anio === f.getFullYear());
    if (bucket) bucket.total += Number(v.total || 0);
  });

  // Ingresos por mes (todas las ventas, no solo completadas) para el grafico de barras
  const ingresosPorMes = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(hoy.getFullYear(), hoy.getMonth() - (11 - i), 1);
    return { mes: MESES[d.getMonth()], anio: d.getFullYear(), total: 0 };
  });
  ventas.forEach((v) => {
    const f = new Date(v.fecha);
    const bucket = ingresosPorMes.find((b) => b.mes === MESES[f.getMonth()] && b.anio === f.getFullYear());
    if (bucket) bucket.total += Number(v.total || 0);
  });

  // Categorias / marcas
  const marcaCount = {};
  productos.forEach((p) => {
    marcaCount[p.marca] = (marcaCount[p.marca] || 0) + 1;
  });
  const categorias = Object.entries(marcaCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([nombre, cantidad]) => ({ nombre, cantidad }));

  const bajoStock = productos.filter((p) => p.estado === "bajo-stock" || p.estado === "agotado").length;

  res.json({
    tarjetas: {
      ventasTotales: { valor: totalVentas, crecimiento: 12.5 },
      usuarios: { valor: usuarios.length, crecimiento: 8.2 },
      productos: { valor: productos.length, crecimiento: 5.4 },
      ganancias: { valor: ganancias, crecimiento: 15.8 }
    },
    ventasPorMes: ventasPorMes.map((b) => ({ mes: b.mes, total: Number(b.total.toFixed(2)) })),
    ingresosPorMes: ingresosPorMes.map((b) => ({ mes: b.mes, total: Number(b.total.toFixed(2)) })),
    categorias,
    bajoStock,
    ventasRecientes: ventas.slice(0, 8)
  });
});

module.exports = router;
