import { useEffect, useState } from "react";
import { crearProducto, listarProductos, migrate, type Producto } from "../lib/db";

export default function ProductsList() {
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState<number | "">("");
  const [sku, setSku] = useState("");
  const [stock, setStock] = useState<number | "">("");
  const [productos, setProductos] = useState<Producto[]>([]);

  useEffect(() => {
    (async () => {
      await migrate();
      setProductos(await listarProductos());
    })();
  }, []);

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const p = Number(precio);
    const s = stock === "" ? 0 : Number(stock);
    if (!nombre || isNaN(p)) return;
    await crearProducto({ nombre, precio: p, sku: sku || undefined, stock: s });
    setNombre(""); setPrecio(""); setSku(""); setStock("");
    setProductos(await listarProductos());
  }

  return (
    <div>
      <div className="card">
        <h2>Agregar producto</h2>
        <form onSubmit={onAdd} style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          <input className="input" placeholder="SKU (opcional)" value={sku} onChange={e=>setSku(e.target.value)} />
          <input className="input" placeholder="Nombre" value={nombre} onChange={e=>setNombre(e.target.value)} required />
          <input className="input" placeholder="Precio" type="number" value={precio} onChange={e=>setPrecio(e.target.value===""?"":Number(e.target.value))} required />
          <input className="input" placeholder="Stock (opcional)" type="number" value={stock} onChange={e=>setStock(e.target.value===""?"":Number(e.target.value))} />
          <button className="btn" type="submit">Agregar</button>
        </form>
      </div>

      <div className="card" style={{ marginTop:16 }}>
        <h2>Lista de productos</h2>
        <table className="table">
          <thead><tr><th>ID</th><th>SKU</th><th>Nombre</th><th>Precio</th><th>Stock</th></tr></thead>
          <tbody>
            {productos.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td><td>{p.sku ?? "—"}</td><td>{p.nombre}</td><td>${p.precio}</td><td>{p.stock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
