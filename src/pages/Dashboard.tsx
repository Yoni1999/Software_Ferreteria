import { useEffect, useState } from "react";
import { listarProductos, type Producto } from "../lib/db";

export default function Dashboard() {
  const [items, setItems] = useState<Producto[]>([]);

  useEffect(() => {
    (async () => setItems(await listarProductos()))();
  }, []);

  const totalProductos = items.length;
  const stockTotal = items.reduce((acc, p) => acc + (p.stock ?? 0), 0);
  const valorInventario = items.reduce((acc, p) => acc + (p.precio ?? 0) * (p.stock ?? 0), 0);

  return (
    <div className="grid" style={{ display:"grid", gap:16, gridTemplateColumns:"repeat(auto-fit, minmax(260px, 1fr))" }}>
      <div className="card"><h3>Total productos</h3><div style={{ fontSize:26, fontWeight:700 }}>{totalProductos}</div></div>
      <div className="card"><h3>Stock total</h3><div style={{ fontSize:26, fontWeight:700 }}>{stockTotal}</div></div>
      <div className="card"><h3>Valor inventario</h3><div style={{ fontSize:26, fontWeight:700 }}>${valorInventario.toLocaleString()}</div></div>
    </div>
  );
}
