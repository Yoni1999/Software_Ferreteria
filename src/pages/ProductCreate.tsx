import { useState } from "react";
import { crearProducto } from "../lib/db";

export default function ProductCreate() {
  const [sku, setSku] = useState("");
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState<number | "">("");
  const [stock, setStock] = useState<number | "">("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const p = Number(precio); const s = stock===""?0:Number(stock);
    if (!nombre || isNaN(p)) return;
    await crearProducto({ nombre, precio: p, sku: sku || undefined, stock: s });
    setSku(""); setNombre(""); setPrecio(""); setStock("");
    alert("Producto creado");
  }

  return (
    <div className="card" style={{ maxWidth:720 }}>
      <h2>Crear producto</h2>
      <form onSubmit={onSubmit} style={{ display:"grid", gap:12, gridTemplateColumns:"1fr 1fr" }}>
        <input className="input" placeholder="SKU (opcional)" value={sku} onChange={e=>setSku(e.target.value)} />
        <input className="input" placeholder="Nombre" value={nombre} onChange={e=>setNombre(e.target.value)} required />
        <input className="input" placeholder="Precio" type="number" value={precio} onChange={e=>setPrecio(e.target.value===""?"":Number(e.target.value))} required />
        <input className="input" placeholder="Stock (opcional)" type="number" value={stock} onChange={e=>setStock(e.target.value===""?"":Number(e.target.value))} />
        <div style={{ gridColumn:"1 / -1" }}><button className="btn" type="submit">Guardar</button></div>
      </form>
    </div>
  );
}
